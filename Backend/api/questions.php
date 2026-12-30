<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/QuestionModel.php";

Cors::allow();

$db = new Database();
$conn = $db->getConnection();
$model = new QuestionModel($conn);

$method = $_SERVER['REQUEST_METHOD'];

// GET = Ambil data (Daftar Topik atau Soal)
if ($method === 'GET') {
    $action = $_GET['action'] ?? '';
    if ($action === 'topics') {
        $topics = $model->getTopics();
        Response::send(200, true, "Daftar topik berhasil diambil.", $topics);
    }

    $topicId = (int)($_GET['topic_id'] ?? 0);
    if ($topicId <= 0) {
        Response::send(400, false, "Parameter topic_id wajib diisi.");
    }

    $questions = $model->getQuestionsByTopic($topicId, 5);
    Response::send(200, true, "Soal berhasil diambil.", $questions);
}

// POST = Tambah soal baru
if ($method === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);
    if (empty($input["topic_id"]) || empty($input["question_text"]) || empty($input["options"])) {
        Response::send(400, false, "Data soal belum lengkap.");
    }

    $newId = $model->createQuestion($input);
    Response::send(201, true, "Soal baru berhasil disimpan.", ["id" => $newId]);
}

Response::send(405, false, "Metode tidak diizinkan.");
