<?php
class Cors {
    public static function allow() {
        // Izinkan akses dari aplikasi React (sementara terbuka di laptop lokal)
        header("Access-Control-Allow-Origin: *");
        header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization");
        header("Content-Type: application/json; charset=UTF-8");

        // Kalau browser cuma "nanya izin dulu" (OPTIONS), langsung jawab OK
        if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
            http_response_code(200);
            exit();
        }
    }
}
