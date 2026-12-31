<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/QuestionModel.php";

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST.");
}

// 1. Baca API Key dari file rahasia .env
$envPath = __DIR__ . "/../config/.env";
if (!file_exists($envPath)) {
    Response::send(500, false, "File backend/config/.env belum dibuat.");
}
$env = parse_ini_file($envPath);
$apiKey = trim($env["GEMINI_API_KEY"] ?? "");
$model  = trim($env["GEMINI_MODEL"] ?? "gemini-3.6-flash");

if (empty($apiKey) || $apiKey === "TEMPEL_API_KEY_KAMU_DI_SINI") {
    Response::send(400, false, "Isi GEMINI_API_KEY dulu di backend/config/.env.");
}

// 2. Baca topik yang diminta Admin
$input = json_decode(file_get_contents("php://input"), true);
$topicId    = (int)($input["topic_id"] ?? 2);
$topicTitle = trim($input["topic_title"] ?? "TWK - Pilar Negara & PKN");
$jumlah     = 3; // Sekali klik bikin 3 soal sekaligus (hemat token)

$prompt = "Buat $jumlah soal latihan CPNS berbahasa Indonesia untuk topik: \"$topicTitle\".
Balas HANYA dalam format JSON array valid tanpa teks lain dan tanpa backtick markdown.
Setiap item wajib memiliki key persis seperti ini:
[
  {
    \"question_text\": \"pertanyaan\",
    \"options\": {\"A\": \"...\", \"B\": \"...\", \"C\": \"...\", \"D\": \"...\"},
    \"correct_option\": \"A\",
    \"explanation\": \"penjelasan singkat bahasa sederhana\"
  }
]";

// 3. Kirim permintaan ke Gemini API
$url = "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent?key=" . urlencode($apiKey);
$payload = [
    "contents" => [
        ["parts" => [["text" => $prompt]]]
    ],
    "generationConfig" => [
        "temperature" => 0.7,
        "responseMimeType" => "application/json"
    ]
];

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_HTTPHEADER     => ["Content-Type: application/json"],
    CURLOPT_POSTFIELDS     => json_encode($payload),
    CURLOPT_TIMEOUT        => 30
]);
$raw = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$curlErr = curl_error($ch);
curl_close($ch);

if ($raw === false || $httpCode !== 200) {
    Response::send(502, false, "Gagal memanggil Gemini API (HTTP $httpCode). " . $curlErr);
}

$decoded = json_decode($raw, true);
$text = $decoded["candidates"][0]["content"]["parts"][0]["text"] ?? "";
// Bersihkan jika ada sisa backtick markdown
$text = trim(preg_replace('/^```json|```$/m', '', $text));
$items = json_decode($text, true);

if (!is_array($items) || count($items) === 0) {
    Response::send(500, false, "Format balasan AI tidak valid, coba klik ulang.");
}

// 4. Simpan otomatis semua soal baru ke MySQL (biar hemat token)
$db = new Database();
$conn = $db->getConnection();
$qModel = new QuestionModel($conn);

$savedIds = [];
foreach ($items as $item) {
    if (empty($item["question_text"]) || empty($item["options"])) continue;
    $savedIds[] = $qModel->createQuestion([
        "topic_id"       => $topicId,
        "difficulty"     => 1,
        "question_text"  => $item["question_text"],
        "options"        => $item["options"],
        "correct_option" => $item["correct_option"] ?? "A",
        "explanation"    => $item["explanation"] ?? "Jawaban sudah disesuaikan dengan konsep materi.",
        "source"         => "ai_llm",
        "status"         => "aktif"
    ]);
}

Response::send(201, true, "Berhasil membuat & menyimpan " . count($savedIds) . " soal AI ke MySQL!", [
    "saved_count" => count($savedIds),
    "ids" => $savedIds
]);
