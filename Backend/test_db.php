<?php
require_once "core/Cors.php";
require_once "core/Response.php";
require_once "config/Database.php";

Cors::allow();

$db = new Database();
$conn = $db->getConnection();

if ($conn) {
    Response::send(200, true, "Satpam CORS dan Amplop JSON siap dipakai!");
} else {
    Response::send(500, false, "Gagal tersambung ke database.");
}
