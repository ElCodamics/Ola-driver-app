<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if(!isset($data->lat) || !isset($data->lng)) {
    echo json_encode(["success" => false, "message" => "Latitude and Longitude required"]);
    exit;
}

$lat = floatval($data->lat);
$lng = floatval($data->lng);

$stmt = $conn->prepare("UPDATE drivers SET current_lat = ?, current_lng = ? WHERE id = ?");
$stmt->bind_param("ddi", $lat, $lng, $driver['id']);

if($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Location updated"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update location"]);
}
?>
