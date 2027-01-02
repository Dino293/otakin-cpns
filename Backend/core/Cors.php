<?php
class Cors {
    public static function allow() {
        $allowedOrigins = [
            "https://otakincpns.my.id",
            "https://www.otakincpns.my.id",
            "http://localhost:5173",
            "http://localhost:4173",
            "http://127.0.0.1:5173",
        ];

        $origin =$_SERVER['HTTP_ORIGIN'] ?? '';
        if ($origin !== '' && in_array($origin,$allowedOrigins, true)) {
            header("Access-Control-Allow-Origin: " . $origin);
            header("Vary: Origin");
        } elseif ($origin === '') {
            // Akses langsung same-origin / server lokal tanpa header Origin
            header("Access-Control-Allow-Origin: https://otakincpns.my.id");
        }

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
