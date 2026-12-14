<?php
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

// Permitir el frontend de desarrollo solamente desde localhost o 127.0.0.1.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    if (!preg_match('~^https?://(?:localhost|127\.0\.0\.1)(?::[0-9]{1,5})?$~D', $origin)) {
        http_response_code(403);
        echo json_encode(['error' => 'Origen no permitido.']);
        exit;
    }
    header('Access-Control-Allow-Origin: ' . $origin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}
