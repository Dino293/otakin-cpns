<?php
require_once __DIR__ . '/../core/Cors.php';
require_once __DIR__ . '/../core/Response.php';

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST.");
}

$input = json_decode(file_get_contents("php://input"), true) ?? [];
$question    = trim($input['question_text'] ?? '');
$correctOpt  = trim($input['correct_option'] ?? '');
$correctText = trim($input['correct_text'] ?? '');
$explanation = trim($input['explanation'] ?? '');
$category    = trim($input['category'] ?? 'CPNS');

if ($question === '') {
    Response::send(400, false, "Teks soal wajib diisi.");
}

$envPath = __DIR__ . '/../config/.env';
$env = file_exists($envPath) ? parse_ini_file($envPath) : [];
$apiKey = trim($env['GEMINI_API_KEY'] ?? '');
$model  = trim($env['GEMINI_MODEL'] ?? 'gemini-2.5-flash');

if ($apiKey === '') {
    Response::send(200, true, "Fallback trik lokal.", [
        "trick" => "Fokus pada kata kunci utama di soal, eliminasi opsi yang paling tidak relevan, lalu cocokkan dengan kunci ({$correctOpt}). " . ($explanation ? "Inti pembahasan: {$explanation}" : "")
    ]);
}

$prompt = "Kamu adalah tentor ahli CPNS Indonesia. Berikan 'Trik Cepat 10 Detik' yang super ringkas, praktis, dan mudah diingat (maksimal 3 poin singkat, bahasa Indonesia santai tapi jelas) agar peserta bisa menjawab soal {$category} berikut dengan cepat saat ujian CAT BKN.\n\n"
    . "Soal: {$question}\n"
    . "Jawaban Benar: {$correctOpt}. {$correctText}\n"
    . ($explanation !== '' ? "Pembahasan Dasar: {$explanation}\n" : "")
    . "\nFormat jawaban langsung ke trik cepatnya tanpa basa-basi pembuka.";

$url = "https://generativelanguage.googleapis.com/v1beta/models/" . urlencode($model) . ":generateContent?key=" . urlencode($apiKey);

$payload = [
    "contents" => [
        ["parts" => [["text" => $prompt]]]
    ],
    "generationConfig" => [
        "temperature" => 0.4,
        "maxOutputTokens" => 350
    ]
];

$ch = curl_init($url);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST => true,
    CURLOPT_HTTPHEADER => ["Content-Type: application/json"],
    CURLOPT_POSTFIELDS => json_encode($payload),
    CURLOPT_TIMEOUT => 20
]);

$raw = curl_exec($ch);
$httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($raw && $httpCode >= 200 && $httpCode < 300) {
    $data = json_decode($raw, true);
    $text = trim($data['candidates'][0]['content']['parts'][0]['text'] ?? '');
    if ($text !== '') {
        Response::send(200, true, "Trik cepat AI berhasil dibuat.", ["trick" => $text]);
    }
}

// Fallback aman jika kuota API habis / koneksi lambat
Response::send(200, true, "Menggunakan trik ringkas lokal.", [
    "trick" => "1) Baca kalimat tanya paling akhir dulu.\n2) Eliminasi 2 opsi yang paling jauh dari konteks soal.\n3) Kunci jawaban adalah {$correctOpt} ({$correctText}). " . ($explanation ? "Ringkasan: {$explanation}" : "")
]);
