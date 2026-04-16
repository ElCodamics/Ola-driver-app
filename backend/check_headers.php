<?php
// Debug script to check received headers
require_once 'api/config/cors.php';

$headers = apache_request_headers();
echo json_encode([
    "apache_headers" => $headers,
    "server_vars" => [
        "HTTP_AUTHORIZATION" => $_SERVER['HTTP_AUTHORIZATION'] ?? 'missing',
        "REQUEST_METHOD" => $_SERVER['REQUEST_METHOD']
    ]
]);
?>
