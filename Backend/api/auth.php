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

try {
    $db = (new Database())->getConnection();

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

        $stmt = $db->prepare("
            INSERT INTO users (nik, password_hash, email, full_name, avatar_url, role)
            VALUES (:nik, :pass, :email, :name, :avatar, 'peserta')
        ");
        $stmt->execute([
            ':nik'    => $nik,
            ':pass'   => $passHash,
            ':email'  => $email,
            ':name'   => $fullName,
            ':avatar' => $avatarUrl
        ]);

        $userId = $db->lastInsertId();
        $userStmt = $db->prepare("SELECT id, nik, email, full_name, avatar_url, role, total_xp, streak_days, hearts FROM users WHERE id = :id");
        $userStmt->execute([':id' => $userId]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);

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
            SELECT id, nik, password_hash, email, full_name, avatar_url, role, total_xp, streak_days, hearts
            FROM users WHERE nik = :nik LIMIT 1
        ");
        $stmt->execute([':nik' => $nik]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user['password_hash'])) {
            Response::send(401, false, "NIK atau Password salah. Cek lagi ya.");
        }

        unset($user['password_hash']);

        Response::send(200, true, "Login berhasil! Selamat belajar.", $user);
    }

    // 3. UPDATE PROFIL (NAMA, EMAIL GOOGLE, AVATAR, PASSWORD)
    if ($action === 'update_profile') {
        $userId   = (int)($input['user_id'] ?? 0);
        $fullName = trim($input['full_name'] ?? '');
        $email    = trim($input['email'] ?? '');
        $email    = $email !== '' ? strtolower($email) : null;
        $avatar   = trim($input['avatar_url'] ?? '');
        $newPass  = $input['new_password'] ?? '';

        if ($userId <= 0 || $fullName === '') {
            Response::send(400, false, "Data user atau nama tidak valid.");
        }

        if ($newPass !== '') {
            if (strlen($newPass) < 6) {
                Response::send(400, false, "Password baru minimal 6 karakter.");
            }
            $stmt = $db->prepare("
                UPDATE users SET full_name = :name, email = :email, avatar_url = :avatar, password_hash = :pass
                WHERE id = :id
            ");
            $stmt->execute([
                ':name'   => $fullName,
                ':email'  => $email,
                ':avatar' => $avatar,
                ':pass'   => password_hash($newPass, PASSWORD_DEFAULT),
                ':id'     => $userId
            ]);
        } else {
            $stmt = $db->prepare("
                UPDATE users SET full_name = :name, email = :email, avatar_url = :avatar
                WHERE id = :id
            ");
            $stmt->execute([
                ':name'   => $fullName,
                ':email'  => $email,
                ':avatar' => $avatar,
                ':id'     => $userId
            ]);
        }

        $userStmt = $db->prepare("SELECT id, nik, email, full_name, avatar_url, role, total_xp, streak_days, hearts FROM users WHERE id = :id");
        $userStmt->execute([':id' => $userId]);
        $user = $userStmt->fetch(PDO::FETCH_ASSOC);

        Response::send(200, true, "Profil berhasil diperbarui!", $user);
    }

    Response::send(400, false, "Aksi tidak dikenal.");

} catch (Exception $e) {
    Response::send(500, false, "Server error: " . $e->getMessage());
}
