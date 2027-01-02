<?php
require_once __DIR__ . "/../core/Cors.php";
require_once __DIR__ . "/../core/Response.php";
require_once __DIR__ . "/../config/Database.php";
require_once __DIR__ . "/../models/QuestionModel.php";

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST.");
}

// 1. Baca API Key & Model dari file rahasia .env
$envPath = __DIR__ . "/../config/.env";
if (!file_exists($envPath)) {
    Response::send(500, false, "File Backend/config/.env belum dibuat.");
}
$env    = parse_ini_file($envPath);
$apiKey = trim($env["GEMINI_API_KEY"] ?? "");
$model  = trim($env["GEMINI_MODEL"] ?? "gemini-2.5-flash");

if (empty($apiKey) || $apiKey === "TEMPEL_API_KEY_KAMU_DI_SINI") {
    Response::send(400, false, "Isi GEMINI_API_KEY dulu di Backend/config/.env.");
}

// 2. Baca parameter dari Frontend / Admin
$input      = json_decode(file_get_contents("php://input"), true) ?? [];
$action     = trim($input["action"] ?? "admin_generate"); // "admin_generate" atau "daily"
$topicId    = (int)($input["topic_id"] ?? 2);
$topicTitle = trim($input["topic_title"] ?? "Campuran SKD CPNS (TWK, TIU, TKP)");
$difficulty = strtolower(trim($input["difficulty"] ?? "netral"));
$validDiff  = ["mudah", "netral", "sulit", "sangat_sulit"];
if (!in_array($difficulty, $validDiff, true)) {
    $difficulty = "netral";
}

$jumlah = (int)($input["count"] ?? ($action === "daily" ? 10 : 5));
$jumlah = max(1, min(15, $jumlah)); // Batasi 1–15 soal per klik agar cepat & hemat token

$db     = new Database();
$conn   = $db->getConnection();
$qModel = new QuestionModel($conn);

// 3. KHUSUS MODE DAILY: Cek apakah soal AI hari ini sudah ada di MySQL (hemat token!)
if ($action === "daily") {
    $cekStmt = $conn->prepare("
        SELECT id, topic_id, difficulty, question_text, options_json, correct_option, explanation
        FROM questions
        WHERE source = 'ai_llm' AND status = 'aktif' AND DATE(created_at) = CURDATE()
        ORDER BY RAND()
        LIMIT :lim
    ");
    $cekStmt->bindValue(':lim', $jumlah, PDO::PARAM_INT);
    $cekStmt->execute();
    $existing = $cekStmt->fetchAll(PDO::FETCH_ASSOC);

    if (count($existing) >= $jumlah) {
        $formatted = array_map(function ($row) {
            return [
                "id"             => (int)$row["id"],
                "topic_id"       => (int)$row["topic_id"],
                "difficulty"     => $row["difficulty"],
                "sub_category"   => "Soal Harian AI",
                "question_text"  => $row["question_text"],
                "options"        => json_decode($row["options_json"], true),
                "correct_option" => $row["correct_option"],
                "explanation"    => $row["explanation"],
            ];
        }, $existing);

        Response::send(200, true, "Soal Harian AI hari ini siap dikerjakan (dari cache MySQL).", [
            "from_cache" => true,
            "questions"  => $formatted,
        ]);
    }
}

// 4. Susun Prompt Gemini (Wajib 5 Pilihan A-E + Level Kesulitan)
$labelLevel = str_replace("_", " ", $difficulty);
$prompt = "Buat tepat $jumlah soal latihan CPNS berbahasa Indonesia untuk topik: \"$topicTitle\" dengan tingkat kesulitan: \"$labelLevel\".
Aturan ketat:
- Setiap soal WAJIB memiliki 5 pilihan jawaban (A, B, C, D, E).
- Soal harus bervariasi, logis, dan sesuai standar CAT BKN terbaru.
- Balas HANYA dalam format JSON array valid tanpa teks pembuka/penutup dan tanpa backtick markdown.
Format wajib:
[
  {
    \"question_text\": \"isi pertanyaan\",
    \"options\": {\"A\": \"...\", \"B\": \"...\", \"C\": \"...\", \"D\": \"...\", \"E\": \"...\"},
    \"correct_option\": \"A\",
    \"explanation\": \"pembahasan jelas dan ringkas\"
  }
]";

// 5. Kirim Permintaan ke Gemini API
$url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key=" . urlencode($apiKey);
$payload = [
    "contents" => [
        ["parts" => [["text" => $prompt]]]
    ],
    "generationConfig" => [
        "temperature"      => 0.7,
        "responseMimeType" => "application/json"
    ]
];

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => ["Content-Type: application/json"],
    CURLOPT_POSTFIELDS     => json_encode($payload),
    CURLOPT_TIMEOUT        => 45
]);
$raw      = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr  = curl_error($ch);
curl_close($ch);

if ($raw === false || $httpCode !== 200) {
    Response::send(502, false, "Gagal memanggil Gemini API (HTTP $httpCode). " . $curlErr);
}

$decoded = json_decode($raw, true);
$text    = $decoded["candidates"][0]["content"]["parts"][0]["text"] ?? "";
$text    = trim(preg_replace('/^```json|```$/m', '', $text));
$items   = json_decode($text, true);

if (!is_array($items) || count($items) === 0) {
    Response::send(500, false, "Format balasan AI tidak valid, silakan coba lagi.");
}

// 6. Simpan otomatis ke MySQL & siapkan data untuk langsung dipakai di React
$savedIds       = [];
$savedQuestions = [];

foreach ($items as $item) {
    if (empty($item["question_text"]) || empty($item["options"]) || !is_array($item["options"])) {
        continue;
    }

    $correct = strtoupper(substr(trim($item["correct_option"] ?? "A"), 0, 1));
    if (!in_array($correct, ["A", "B", "C", "D", "E"], true)) {
        $correct = "A";
    }

    $newId = $qModel->createQuestion([
        "topic_id"       => $topicId,
        "difficulty"     => $difficulty,
        "question_text"  => $item["question_text"],
        "options"        => $item["options"],
        "correct_option" => $correct,
        "explanation"    => $item["explanation"] ?? "Jawaban disesuaikan dengan konsep materi CPNS.",
        "source"         => "ai_llm",
        "status"         => "aktif"
    ]);

    $savedIds[] = $newId;
    $savedQuestions[] = [
        "id"             => (int)$newId,
        "topic_id"       => $topicId,
        "difficulty"     => $difficulty,
        "sub_category"   => $action === "daily" ? "Soal Harian AI" : $topicTitle,
        "question_text"  => $item["question_text"],
        "options"        => $item["options"],
        "correct_option" => $correct,
        "explanation"    => $item["explanation"] ?? "Jawaban disesuaikan dengan konsep materi CPNS.",
    ];
}

Response::send(201, true, "Berhasil membuat & menyimpan " . count($savedIds) . " soal AI ke MySQL!", [
    "from_cache"  => false,
    "saved_count" => count($savedIds),
    "ids"         => $savedIds,
    "questions"   => $savedQuestions,
]);
