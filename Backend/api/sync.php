<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/SyncModel.php";

Cors::allow();

$db = new Database();
$conn = $db->getConnection();
$sync = new SyncModel($conn);

$method = $_SERVER['REQUEST_METHOD'];

// GET = Ambil papan peringkat (Leaderboard)
if ($method === 'GET' && ($_GET['action'] ?? '') === 'leaderboard') {
    $rows = $sync->getLeaderboard(10);
    Response::send(200, true, "Ranking mingguan berhasil diambil.", $rows);
}

// POST = Kirim antrean jawaban otomatis dari browser
if ($method === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);
    $userId   = (int)($input["user_id"] ?? 0);
    $attempts = $input["attempts"] ?? [];

    if ($userId <= 0 || !is_array($attempts) || count($attempts) === 0) {
        Response::send(400, false, "user_id dan attempts wajib diisi.");
    }

    $result = $sync->syncAttempts($userId, $attempts);
    Response::send(200, true, "Sinkronisasi otomatis berhasil!", $result);
}

Response::send(405, false, "Metode tidak diizinkan.");
