<?php
class Database {
    private $host = "localhost";         // Alamat server (di laptop sendiri)
    private $db_name = "db_otakin_cpns"; // Nama database yang kita buat
    private $username = "root";          // Nama masuk bawaan Laragon
    private $password = "";              // Password bawaan Laragon (kosong)
    public $conn;

    public function getConnection() {
        $this->conn = null;
        try {
            $this->conn = new PDO(
                "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8mb4",
                $this->username,$this->password
            );
            // Biar kalau ada salah ketik query, error-nya langsung kelihatan jelas
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch (PDOException $e) {
            // Lempar exception agar ditangkap endpoint dan dibalas JSON bersih (tanpa merusak format JSON)
            throw new RuntimeException("Koneksi database gagal: " . $e->getMessage());
        }
        return $this->conn;
    }
}
