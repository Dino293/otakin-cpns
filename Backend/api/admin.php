<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/QuestionModel.php";

Cors::allow();

$db = new Database();
$conn = $db->getConnection();
$qModel = new QuestionModel($conn);

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// GET = Lihat daftar tamu undangan & jumlah data ringkas
if ($method === 'GET' && $action === 'summary') {
    $users = $conn->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $questions = $conn->query("SELECT COUNT(*) FROM questions")->fetchColumn();
    $allowed = $conn->query("SELECT id, email, role, invite_code, is_active, note FROM allowed_emails ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);

    Response::send(200, true, "Ringkasan admin berhasil diambil.", [
        "total_users"     => (int)$users,
        "total_questions" => (int)$questions,
        "allowed_emails"  => $allowed
    ]);
}

// POST = Tambah tamu undangan baru atau tambah soal
if ($method === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    if ($action === 'add_email') {
        $email = strtolower(trim($input["email"] ?? ""));
        $role  = ($input["role"] ?? "peserta") === "admin" ? "admin" : "peserta";
        $code  = trim($input["invite_code"] ?? "OTAKIN-2026");
        $note  = trim($input["note"] ?? "");

        if (empty($email)) {
            Response::send(400, false, "Email wajib diisi.");
        }

        $sql = "INSERT IGNORE INTO allowed_emails (email, role, invite_code, note)
                VALUES (:email, :role, :code, :note)";
        $stmt = $conn->prepare($sql);
        $stmt->execute([":email" => $email, ":role" => $role, ":code" => $code, ":note" => $note]);
        Response::send(201, true, "Email undangan berhasil ditambahkan.");
    }

    if ($action === 'add_question') {
        if (empty($input["topic_id"]) || empty($input["question_text"]) || empty($input["options"])) {
            Response::send(400, false, "Data soal belum lengkap.");
        }
        $newId = $qModel->createQuestion($input);
        Response::send(201, true, "Soal baru berhasil disimpan.", ["id" => $newId]);
    }
}

Response::send(405, false, "Aksi tidak dikenali.");
