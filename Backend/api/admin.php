<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/QuestionModel.php";

Cors::allow();

// 1. Wajib cek Token Admin dari header Authorization: Bearer <token>
$envPath = __DIR__ . "/../config/.env";
$env = file_exists($envPath) ? parse_ini_file($envPath) : [];
$validToken = trim($env["ADMIN_TOKEN"] ?? "");

$headers = function_exists("getallheaders") ? getallheaders() : [];
$authHeader = $headers["Authorization"] ?? $headers["authorization"] ?? ($_SERVER["HTTP_AUTHORIZATION"] ?? "");
$clientToken = "";
if (preg_match('/Bearer\s+(.+)/i', $authHeader, $matches)) {
    $clientToken = trim($matches[1]);
}

if (empty($validToken) || !hash_equals($validToken, $clientToken)) {
    Response::send(401, false, "Akses ditolak! Token Admin tidak valid atau kosong.");
}

$db = new Database();
$conn = $db->getConnection();
$qModel = new QuestionModel($conn);

$method = $_SERVER['REQUEST_METHOD'];
$action = trim($_GET['action'] ?? '');
$input  = json_decode(file_get_contents("php://input"), true) ?? [];

// READ — Ringkasan & daftar tamu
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

// READ — Lihat semua soal
if ($method === 'GET' && $action === 'questions') {
    $rows = $conn->query(
        "SELECT id, topic_id, difficulty, question_text, options_json, correct_option, explanation, source, status
         FROM questions ORDER BY id DESC"
    )->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r["options"] = json_decode($r["options_json"], true);
        unset($r["options_json"]);
    }
    Response::send(200, true, "Semua soal berhasil diambil.", $rows);
}

// CREATE — Undang email baru
if ($method === 'POST' && $action === 'add_email') {
    $email = strtolower(trim($input["email"] ?? ""));
    $role  = ($input["role"] ?? "peserta") === "admin" ? "admin" : "peserta";
    $code  = trim($input["invite_code"] ?? "OTAKIN-2026");
    $note  = trim($input["note"] ?? "");

    if (empty($email)) Response::send(400, false, "Email wajib diisi.");

    $stmt = $conn->prepare(
        "INSERT IGNORE INTO allowed_emails (email, role, invite_code, note)
         VALUES (:email, :role, :code, :note)"
    );
    $stmt->execute([":email" => $email, ":role" => $role, ":code" => $code, ":note" => $note]);
    Response::send(201, true, "Email undangan berhasil ditambahkan.");
}

// CREATE — Tambah soal baru
if ($method === 'POST' && $action === 'add_question') {
    if (empty($input["topic_id"]) || empty($input["question_text"]) || empty($input["options"])) {
        Response::send(400, false, "Data soal belum lengkap.");
    }
    $newId = $qModel->createQuestion($input);
    Response::send(201, true, "Soal baru berhasil disimpan.", ["id" => $newId]);
}

// UPDATE — Edit soal yang sudah ada
if ($method === 'PUT' && $action === 'update_question') {
    $id = (int)($input["id"] ?? 0);
    if ($id <= 0 || empty($input["question_text"]) || empty($input["options"])) {
        Response::send(400, false, "id, question_text, dan options wajib diisi.");
    }
    $stmt = $conn->prepare(
        "UPDATE questions
         SET topic_id = :topic_id, question_text = :question_text,
             options_json = :options_json, correct_option = :correct_option,
             explanation = :explanation
         WHERE id = :id"
    );
    $stmt->execute([
        ":id"             => $id,
        ":topic_id"       => (int)($input["topic_id"] ?? 2),
        ":question_text"  => $input["question_text"],
        ":options_json"   => json_encode($input["options"], JSON_UNESCAPED_UNICODE),
        ":correct_option" => strtoupper($input["correct_option"] ?? "A"),
        ":explanation"    => $input["explanation"] ?? ""
    ]);
    Response::send(200, true, "Soal berhasil diperbarui.", ["id" => $id]);
}

// DELETE — Hapus soal
if ($method === 'DELETE' && $action === 'delete_question') {
    $id = (int)($_GET["id"] ?? $input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "Parameter id wajib diisi.");

    $stmt = $conn->prepare("DELETE FROM questions WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "Soal berhasil dihapus.", ["deleted_id" => $id]);
}

Response::send(405, false, "Aksi atau metode tidak dikenali.");
