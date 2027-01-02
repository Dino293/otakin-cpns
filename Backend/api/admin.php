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

function tableExists(PDO $conn, string $tableName): bool {
    $stmt = $conn->prepare("SHOW TABLES LIKE :tbl");
    $stmt->execute([":tbl" => $tableName]);
    return (bool)$stmt->fetchColumn();
}

// ========================
// RINGKASAN & DASHBOARD
// ========================
if ($method === 'GET' && $action === 'summary') {
    $users = $conn->query("SELECT COUNT(*) FROM users")->fetchColumn();
    $questions = $conn->query("SELECT COUNT(*) FROM questions")->fetchColumn();
    $topics = $conn->query("SELECT COUNT(*) FROM topics")->fetchColumn();
    $allowed = $conn->query("SELECT id, email, role, invite_code, is_active, note FROM allowed_emails ORDER BY id DESC")->fetchAll(PDO::FETCH_ASSOC);

    $totalSessions = 0;
    if (tableExists($conn, 'exam_sessions')) {
        $totalSessions = (int)$conn->query("SELECT COUNT(*) FROM exam_sessions")->fetchColumn();
    }

    Response::send(200, true, "Ringkasan admin berhasil diambil.", [
        "total_users"     => (int)$users,
        "total_questions" => (int)$questions,
        "total_topics"    => (int)$topics,
        "total_sessions"  => $totalSessions,
        "allowed_emails"  => $allowed
    ]);
}

// ========================
// KELOLA PESERTA (USERS)
// ========================
if ($method === 'GET' && $action === 'users') {
    $cols = array_column($conn->query("SHOW COLUMNS FROM users")->fetchAll(PDO::FETCH_ASSOC), 'Field');
    $extra = "";
    if (in_array('avatar_bg', $cols, true)) $extra .= ", avatar_bg";
    if (in_array('is_active', $cols, true)) $extra .= ", is_active";

    $rows = $conn->query(
        "SELECT id, email, full_name, role, total_xp, streak_days, hearts, last_study_date{$extra}
         FROM users ORDER BY total_xp DESC, id DESC"
    )->fetchAll(PDO::FETCH_ASSOC);
    Response::send(200, true, "Daftar peserta berhasil diambil.", $rows);
}

if ($method === 'PUT' && $action === 'toggle_user_active') {
    $id = (int)($input["id"] ?? 0);
    $isActive = isset($input["is_active"]) ? (int)(bool)$input["is_active"] : 1;
    if ($id <= 0) Response::send(400, false, "id peserta wajib diisi.");
    $stmt = $conn->prepare("UPDATE users SET is_active = :is_active WHERE id = :id");
    $stmt->execute([":id" => $id, ":is_active" => $isActive]);
    Response::send(200, true, "Status aktif peserta berhasil diperbarui.", ["id" => $id, "is_active" => $isActive]);
}

if ($method === 'PUT' && $action === 'reset_user_xp') {
    $id = (int)($input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "id peserta wajib diisi.");
    $stmt = $conn->prepare("UPDATE users SET total_xp = 0, streak_days = 0, hearts = 5 WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "XP & streak peserta berhasil direset.", ["id" => $id]);
}

if ($method === 'DELETE' && $action === 'delete_user') {
    $id = (int)($_GET["id"] ?? $input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "Parameter id wajib diisi.");
    $stmt = $conn->prepare("DELETE FROM users WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "Peserta berhasil dihapus.", ["deleted_id" => $id]);
}

// ========================
// MONITOR SESI PENGERJAAN (v3)
// ========================
if ($method === 'GET' && $action === 'exam_sessions') {
    if (!tableExists($conn, 'exam_sessions')) {
        Response::send(200, true, "Tabel exam_sessions belum tersedia.", []);
    }
    $rows =$conn->query(
        "SELECT s.*, u.full_name, u.nik
         FROM exam_sessions s
         LEFT JOIN users u ON u.id = s.user_id
         ORDER BY s.id DESC
         LIMIT 100"
    )->fetchAll(PDO::FETCH_ASSOC);
    Response::send(200, true, "Data sesi pengerjaan berhasil diambil.", $rows);
}

// ========================
// PENGATURAN SISTEM (v3)
// ========================
if ($method === 'GET' &&$action === 'settings') {
    if (!tableExists($conn, 'app_settings')) {
        Response::send(200, true, "Tabel app_settings belum tersedia.", []);
    }
    $rows =$conn->query("SELECT * FROM app_settings ORDER BY setting_key ASC")->fetchAll(PDO::FETCH_ASSOC);
    Response::send(200, true, "Pengaturan sistem berhasil diambil.", $rows);
}

if ($method === 'PUT' &&$action === 'update_setting') {
    if (!tableExists($conn, 'app_settings')) {
        Response::send(400, false, "Tabel app_settings belum dimigrasi.");
    }
    $key = trim($input["setting_key"] ?? "");
    $val = (string)($input["setting_value"] ?? "");
    if ($key === "") Response::send(400, false, "setting_key wajib diisi.");

    $stmt =$conn->prepare(
        "INSERT INTO app_settings (setting_key, setting_value)
         VALUES (:k, :v)
         ON DUPLICATE KEY UPDATE setting_value = :v2"
    );
    $stmt->execute([":k" => $key, ":v" => $val, ":v2" => $val]);
    Response::send(200, true, "Pengaturan sistem berhasil disimpan.", ["setting_key" => $key, "setting_value" => $val]);
}

// ========================
// KELOLA TOPIK / DUNIA
// ========================
if ($method === 'GET' &&$action === 'topics') {
    $rows =$conn->query("SELECT id, category, title, description, map_order, is_active FROM topics ORDER BY map_order ASC, id ASC")->fetchAll(PDO::FETCH_ASSOC);
    Response::send(200, true, "Daftar topik berhasil diambil.", $rows);
}

if ($method === 'POST' && $action === 'add_topic') {$allowedCat = ['TIU', 'TWK', 'TKP', 'SAINS', 'PSIKOLOGI'];
    $category = strtoupper(trim($input["category"] ?? "TIU"));
    if (!in_array($category, $allowedCat, true))$category = "TIU";
    $title = trim($input["title"] ?? "");
    $description = trim($input["description"] ?? "");
    $mapOrder = (int)($input["map_order"] ?? 10);

    if (empty($title)) Response::send(400, false, "Judul topik wajib diisi.");

    $stmt =$conn->prepare(
        "INSERT INTO topics (category, title, description, map_order, is_active)
         VALUES (:category, :title, :description, :map_order, 1)"
    );
    $stmt->execute([
        ":category"    => $category,
        ":title"       => $title,
        ":description" => $description,
        ":map_order"   => $mapOrder
    ]);
    Response::send(201, true, "Topik baru berhasil ditambahkan.", ["id" => (int)$conn->lastInsertId()]);
}

if ($method === 'PUT' &&$action === 'update_topic') {
    $id = (int)($input["id"] ?? 0);
    $allowedCat = ['TIU', 'TWK', 'TKP', 'SAINS', 'PSIKOLOGI'];
    $category = strtoupper(trim($input["category"] ?? "TIU"));
    if (!in_array($category, $allowedCat, true))$category = "TIU";
    $title = trim($input["title"] ?? "");
    $description = trim($input["description"] ?? "");
    $mapOrder = (int)($input["map_order"] ?? 1);
    $isActive = isset($input["is_active"]) ? (int)(bool)$input["is_active"] : 1;

    if ($id <= 0 || empty($title)) Response::send(400, false, "id dan title wajib diisi.");

    $stmt =$conn->prepare(
        "UPDATE topics
         SET category = :category, title = :title, description = :description,
             map_order = :map_order, is_active = :is_active
         WHERE id = :id"
    );
    $stmt->execute([
        ":id"          => $id,
        ":category"    => $category,
        ":title"       => $title,
        ":description" => $description,
        ":map_order"   => $mapOrder,
        ":is_active"   => $isActive
    ]);
    Response::send(200, true, "Topik berhasil diperbarui.", ["id" => $id]);
}

if ($method === 'DELETE' && $action === 'delete_topic') {$id = (int)($_GET["id"] ?? $input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "Parameter id wajib diisi.");
    $stmt =$conn->prepare("DELETE FROM topics WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "Topik berhasil dihapus.", ["deleted_id" => $id]);
}

// ========================
// KELOLA TAMU (ALLOWLIST)
// ========================
if ($method === 'POST' &&$action === 'add_email') {
    $email = strtolower(trim($input["email"] ?? ""));
    $role  = ($input["role"] ?? "peserta") === "admin" ? "admin" : "peserta";
    $code  = trim($input["invite_code"] ?? "OTAKIN-2026");
    $note  = trim($input["note"] ?? "");

    if (empty($email)) Response::send(400, false, "Email wajib diisi.");

    $stmt =$conn->prepare(
        "INSERT IGNORE INTO allowed_emails (email, role, invite_code, note)
         VALUES (:email, :role, :code, :note)"
    );
    $stmt->execute([":email" => $email, ":role" => $role, ":code" => $code, ":note" => $note]);
    Response::send(201, true, "Email undangan berhasil ditambahkan.");
}

if ($method === 'PUT' &&$action === 'toggle_email') {
    $id = (int)($input["id"] ?? 0);
    $isActive = isset($input["is_active"]) ? (int)(bool)$input["is_active"] : 1;
    if ($id <= 0) Response::send(400, false, "id email wajib diisi.");
    $stmt =$conn->prepare("UPDATE allowed_emails SET is_active = :is_active WHERE id = :id");
    $stmt->execute([":id" => $id, ":is_active" => $isActive]);
    Response::send(200, true, "Status email undangan diperbarui.", ["id" => $id]);
}

if ($method === 'DELETE' && $action === 'delete_email') {$id = (int)($_GET["id"] ?? $input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "Parameter id wajib diisi.");
    $stmt =$conn->prepare("DELETE FROM allowed_emails WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "Email undangan berhasil dihapus.", ["deleted_id" => $id]);
}

// ========================
// KELOLA BANK SOAL
// ========================
if ($method === 'GET' &&$action === 'questions') {
    $rows =$conn->query(
        "SELECT id, topic_id, difficulty, question_text, options_json, correct_option, explanation, source, status
         FROM questions ORDER BY id DESC"
    )->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r["options"] = json_decode($r["options_json"], true);
        unset($r["options_json"]);
    }
    Response::send(200, true, "Semua soal berhasil diambil.", $rows);
}

if ($method === 'POST' &&$action === 'add_question') {
    if (empty($input["topic_id"]) || empty($input["question_text"]) || empty($input["options"])) {
        Response::send(400, false, "Data soal belum lengkap.");
    }
    $newId = $qModel->createQuestion($input);
    Response::send(201, true, "Soal baru berhasil disimpan.", ["id" => $newId]);
}

if ($method === 'PUT' &&$action === 'update_question') {
    $id = (int)($input["id"] ?? 0);
    if ($id <= 0 || empty($input["question_text"]) || empty($input["options"])) {
        Response::send(400, false, "id, question_text, dan options wajib diisi.");
    }
    $stmt =$conn->prepare(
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

if ($method === 'DELETE' && $action === 'delete_question') {$id = (int)($_GET["id"] ?? $input["id"] ?? 0);
    if ($id <= 0) Response::send(400, false, "Parameter id wajib diisi.");

    $stmt =$conn->prepare("DELETE FROM questions WHERE id = :id");
    $stmt->execute([":id" => $id]);
    Response::send(200, true, "Soal berhasil dihapus.", ["deleted_id" => $id]);
}

Response::send(405, false, "Aksi atau metode tidak dikenali.");
