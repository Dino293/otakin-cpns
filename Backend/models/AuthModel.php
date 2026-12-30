<?php
class AuthModel {
    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    // 1. Cek apakah email & kode undangan boleh masuk
    public function checkAllowlist($email, $inviteCode) {
        $sql = "SELECT email, role, invite_code, is_active
                FROM allowed_emails
                WHERE email = :email AND is_active = 1
                LIMIT 1";
        $stmt = $this->conn->prepare($sql);
        $stmt->execute([":email" => $email]);
        $allowed = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$allowed) {
            return ["ok" => false, "message" => "Maaf, email ini belum masuk daftar undangan."];
        }

        // Kalau di database ada kode undangan, wajib cocok
        if (!empty($allowed["invite_code"]) && $allowed["invite_code"] !== $inviteCode) {
            return ["ok" => false, "message" => "Kode undangan salah."];
        }

        return ["ok" => true, "role" => $allowed["role"]];
    }

    // 2. Ambil data user, atau buat baru jika pertama kali login
    public function loginOrRegister($email, $fullName, $role, $simulasiNik = null) {
        $nikHash = null;
        if (!empty($simulasiNik) && preg_match('/^\d{16}$/', $simulasiNik)) {
            // Simpan hasil acak (hash), BUKAN angka NIK asli
            $nikHash = password_hash($simulasiNik, PASSWORD_DEFAULT);
        }

        $sql = "SELECT id, email, full_name, role, total_xp, streak_days, hearts
                FROM users
                WHERE email = :email
                LIMIT 1";
        $stmt = $this->conn->prepare($sql);
        $stmt->execute([":email" => $email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user) {
            return $user;
        }

        // Jika belum pernah masuk, daftarkan otomatis ke tabel users
        $insert = "INSERT INTO users (email, full_name, role, simulasi_nik_hash)
                   VALUES (:email, :full_name, :role, :nik_hash)";
        $stmtIns = $this->conn->prepare($insert);
        $stmtIns->execute([
            ":email"     => $email,
            ":full_name" => $fullName,
            ":role"      => $role,
            ":nik_hash"  => $nikHash
        ]);

        $newId = $this->conn->lastInsertId();
        return [
            "id"          => (int)$newId,
            "email"       => $email,
            "full_name"   => $fullName,
            "role"        => $role,
            "total_xp"    => 0,
            "streak_days" => 0,
            "hearts"      => 5
        ];
    }
}
