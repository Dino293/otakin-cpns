<?php
require_once __DIR__ . '/../core/Cors.php';
require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../config/Database.php';

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST untuk autentikasi.");
}

$input  = json_decode(file_get_contents("php://input"), true);
$action = trim($input['action'] ?? 'login');

$allowedBgs = ['emerald', 'indigo', 'sunset', 'cyber', 'gold', 'ocean', 'crimson', 'sakura'];

try {
    $db = (new Database())->getConnection();

    // Cek ketersediaan kolom v3 (avatar_bg & is_active) dari migration_v3.sql
    $colsStmt = $db->query("SHOW COLUMNS FROM users");
    $userCols = array_column($colsStmt->fetchAll(PDO::FETCH_ASSOC), 'Field');
    $hasAvatarBg = in_array('avatar_bg', $userCols, true);
    $hasIsActive = in_array('is_active', $userCols, true);

    $selectFields = "id, nik, email, full_name, avatar_url, role, total_xp, streak_days, hearts";
    if ($hasAvatarBg) $selectFields .= ", avatar_bg";
    if ($hasIsActive) $selectFields .= ", is_active";

    // 1. DAFTAR AKUN BARU (REGISTER UMUM)
    if ($action === 'register') {
        $fullName = trim($input['full_name'] ?? '');
        $nik      = preg_replace('/\D/', '', $input['nik'] ?? '');
        $password = $input['password'] ?? '';
        $email    = trim($input['email'] ?? '');
        $email    = $email !== '' ? strtolower($email) : null;

        if ($fullName === '' || $nik === '' || $password === '') {
            Response::send(400, false, "Nama, NIK, dan Password wajib diisi.");
        }
        if (strlen($nik) !== 16) {
            Response::send(400, false, "NIK harus tepat 16 angka.");
        }
        if (strlen($password) < 6) {
            Response::send(400, false, "Password minimal 6 karakter.");
        }

        // Cek NIK unik
        $cek = $db->prepare("SELECT id FROM users WHERE nik = :nik LIMIT 1");
        $cek->execute([':nik' => $nik]);
        if ($cek->fetch()) {
            Response::send(409, false, "NIK ini sudah terdaftar. Silakan langsung Login.");
        }

        // Cek Email jika diisi
        if ($email !== null) {
            $cekEmail = $db->prepare("SELECT id FROM users WHERE email = :email LIMIT 1");
            $cekEmail->execute([':email' => $email]);
            if ($cekEmail->fetch()) {
                Response::send(409, false, "Email Google ini sudah dipakai akun lain.");
            }
        }

        $avatarUrl = 'https://api.dicebear.com/9.x/bottts-neutral/svg?seed=' . urlencode($fullName . $nik);
        $passHash  = password_hash($password, PASSWORD_DEFAULT);

        if ($hasAvatarBg) {
            $stmt = $db->prepare("
                INSERT INTO users (nik, password_hash, email, full_name, avatar_url, avatar_bg, role)
                VALUES (:nik, :pass, :email, :name, :avatar, 'emerald', 'peserta')
            ");
        } else {
            $stmt = $db->prepare("
                INSERT INTO users (nik, password_hash, email, full_name, avatar_url, role)
                VALUES (:nik, :pass, :email, :name, :avatar, 'peserta')
            ");
        }
        $stmt->execute([
            ':nik'    => $nik,
            ':pass'   => $passHash,
            ':email'  => $email,
            ':name'   => $fullName,
            ':avatar' => $avatarUrl
        ]);

        $userId = $db->lastInsertId();
        $userStmt = $db->prepare("SELECT {$selectFields} FROM users WHERE id = :id");
        $userStmt->execute([':id' => $userId]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        if (!$hasAvatarBg) $user['avatar_bg'] = 'emerald';

        Response::send(201, true, "Pendaftaran berhasil! Selamat belajar.", $user);
    }

    // 2. MASUK (LOGIN PAKAI NIK & PASSWORD)
    if ($action === 'login') {
        $nik      = preg_replace('/\D/', '', $input['nik'] ?? '');
        $password = $input['password'] ?? '';

        if ($nik === '' || $password === '') {
            Response::send(400, false, "NIK dan Password wajib diisi sebelum masuk.");
        }

        $stmt = $db->prepare("
            SELECT {$selectFields}, password_hash
            FROM users WHERE nik = :nik LIMIT 1
        ");
        $stmt->execute([':nik' => $nik]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user['password_hash'])) {
            Response::send(401, false, "NIK atau Password salah. Cek lagi ya.");
        }

        if ($hasIsActive && isset($user['is_active']) && (int)$user['is_active'] === 0) {
            Response::send(403, false, "Akun Anda sedang dinonaktifkan oleh Admin.");
        }

        unset($user['password_hash']);
        if (!$hasAvatarBg) $user['avatar_bg'] = 'emerald';

        Response::send(200, true, "Login berhasil! Selamat belajar.", $user);
    }

    // 3. UPDATE PROFIL (NAMA, EMAIL GOOGLE, AVATAR, BACKGROUND, PASSWORD)
    if ($action === 'update_profile') {
        $userId   = (int)($input['user_id'] ?? 0);
        $fullName = trim($input['full_name'] ?? '');
        $email    = trim($input['email'] ?? '');
        $email    = $email !== '' ? strtolower($email) : null;
        $avatar   = trim($input['avatar_url'] ?? '');
        $avatarBg = trim($input['avatar_bg'] ?? 'emerald');
        $newPass  = $input['new_password'] ?? '';

        if (!in_array($avatarBg, $allowedBgs, true)) {
            $avatarBg = 'emerald';
        }

        if ($userId <= 0 || $fullName === '') {
            Response::send(400, false, "Data user atau nama tidak valid.");
        }

        $setSql = "full_name = :name, email = :email, avatar_url = :avatar";
        $params = [
            ':name'   => $fullName,
            ':email'  => $email,
            ':avatar' => $avatar,
            ':id'     => $userId
        ];

        if ($hasAvatarBg) {
            $setSql .= ", avatar_bg = :avatar_bg";
            $params[':avatar_bg'] = $avatarBg;
        }

        if ($newPass !== '') {
            if (strlen($newPass) < 6) {
                Response::send(400, false, "Password baru minimal 6 karakter.");
            }
            $setSql .= ", password_hash = :pass";
            $params[':pass'] = password_hash($newPass, PASSWORD_DEFAULT);
        }

        $stmt = $db->prepare("UPDATE users SET {$setSql} WHERE id = :id");
        $stmt->execute($params);

        $userStmt = $db->prepare("SELECT {$selectFields} FROM users WHERE id = :id");
        $userStmt->execute([':id' => $userId]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);
        if (!$hasAvatarBg) $user['avatar_bg'] = $avatarBg;

        Response::send(200, true, "Profil berhasil diperbarui!", $user);
    }

    Response::send(400, false, "Aksi tidak dikenal.");

} catch (Exception $e) {
    Response::send(500, false, "Server error: " . $e->getMessage());
}
