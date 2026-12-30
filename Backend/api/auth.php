<?php
require_once "../core/Cors.php";
require_once "../core/Response.php";
require_once "../config/Database.php";
require_once "../models/AuthModel.php";

Cors::allow();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::send(405, false, "Gunakan metode POST untuk login.");
}

// Ambil data JSON yang dikirim dari React / tes
$input = json_decode(file_get_contents("php://input"), true);
$email       = strtolower(trim($input["email"] ?? ""));
$fullName    = trim($input["full_name"] ?? "Peserta CPNS");
$inviteCode  = trim($input["invite_code"] ?? "");
$simulasiNik = trim($input["simulasi_nik"] ?? "");

if (empty($email)) {
    Response::send(400, false, "Email wajib diisi.");
}

$db = new Database();
$conn = $db->getConnection();
$auth = new AuthModel($conn);

// Cek buku tamu
$check = $auth->checkAllowlist($email, $inviteCode);
if (!$check["ok"]) {
    Response::send(403, false, $check["message"]);
}

// Lolos! Ambil atau buat akun user
$user = $auth->loginOrRegister($email, $fullName, $check["role"], $simulasiNik);
Response::send(200, true, "Login berhasil! Selamat belajar.", $user);
