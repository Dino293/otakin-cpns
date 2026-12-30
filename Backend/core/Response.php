<?php
class Response {
    public static function send($statusCode, $success, $message, $data = null) {
        http_response_code($statusCode);
        echo json_encode([
            "success" => $success,
            "message" => $message,
            "data"    => $data
        ]);
        exit();
    }
}
