<?php
require_once __DIR__ . '/../core/Cors.php';
require_once __DIR__ . '/../core/Response.php';
require_once __DIR__ . '/../config/Database.php';

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST.");
}

$input = json_decode(file_get_contents("php://input"), true) ?? [];
$userId   = (int)($input['user_id'] ?? 0);
$paket    = trim($input['paket'] ?? 'Latihan CPNS');
$category = trim($input['category'] ?? 'CAMPURAN');
$level    = trim($input['level'] ?? 'netral');
$skor     = (int)($input['skor'] ?? 0);
$maks     = (int)($input['maks'] ?? 0);
$accuracy = (int)($input['accuracy'] ?? 0);
$lulus    = !empty($input['lulus']) ? 1 : 0;

if ($userId <= 0) {
    Response::send(400, false, "user_id tidak valid.");
}

try {
    $db = (new Database())->getConnection();
    $stmt = $db->prepare("
        INSERT INTO exam_sessions (user_id, paket, category, level, score, max_score, accuracy, is_passed)
        VALUES (:uid, :paket, :cat, :lvl, :skor, :maks, :acc, :lulus)
    ");
    $stmt->execute([
        ':uid'   => $userId,
        ':paket' => substr($paket, 0, 120),
        ':cat'   => substr($category, 0, 40),
        ':lvl'   => substr($level, 0, 30),
        ':skor'  => $skor,
        ':maks'  => $maks,
        ':acc'   => $accuracy,
        ':lulus' => $lulus
    ]);
    Response::send(201, true, "Sesi ujian tersimpan.");
} catch (Exception $e) {
    Response::send(200, false, "Lewati log sesi: " . $e->getMessage());
}
