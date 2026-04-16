<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

// Safely remove the ENUM restriction to allow any vehicle type (like 'Car', 'SUV', etc.)
$conn->query("ALTER TABLE drivers MODIFY COLUMN vehicle_type VARCHAR(50) DEFAULT 'mini'");

$name = isset($data->name) ? $conn->real_escape_string($data->name) : $driver['name'];
$vType = isset($data->vehicle_type) ? $conn->real_escape_string($data->vehicle_type) : $driver['vehicle_type'];
$vNum = isset($data->vehicle_number) ? $conn->real_escape_string($data->vehicle_number) : $driver['vehicle_number'];

$stmt = $conn->prepare("UPDATE drivers SET name = ?, vehicle_type = ?, vehicle_number = ? WHERE id = ?");
$stmt->bind_param("sssi", $name, $vType, $vNum, $driver['id']);

if($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Profile updated successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update profile"]);
}
?>
