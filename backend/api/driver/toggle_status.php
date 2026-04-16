<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if(!isset($data->status)) {
    echo json_encode(["success" => false, "message" => "Status required (online/offline)"]);
    exit;
}

$status = $data->status == 'online' ? 'online' : 'offline';

// Prevent offline if riding
if($status == 'offline' && $driver['status'] == 'riding') {
    echo json_encode(["success" => false, "message" => "Cannot go offline while on a ride"]);
    exit;
}

$stmt = $conn->prepare("UPDATE drivers SET status = ? WHERE id = ?");
$stmt->bind_param("si", $status, $driver['id']);

if($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Status updated to " . $status, "status" => $status]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update status"]);
}
?>
