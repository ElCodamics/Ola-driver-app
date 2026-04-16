<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if(!isset($data->user_id) || !isset($data->pickup_lat) || !isset($data->vehicle_type)) {
    echo json_encode(["success" => false, "message" => "Missing required fields (user_id, pickup, vehicle_type)"]);
    exit;
}

$user_id = intval($data->user_id);
$pickup_lat = $data->pickup_lat;
$pickup_lng = $data->pickup_lng;
$pickup_address = $data->pickup_address ?? '';
$drop_lat = $data->drop_lat;
$drop_lng = $data->drop_lng;
$drop_address = $data->drop_address ?? '';
$fare = $data->fare ?? 0;
$distance = $data->distance ?? 0;
$vehicle_type = $data->vehicle_type; // Auto, Mini, Prime

// Validate vehicle type
if(!in_array($vehicle_type, ['Auto', 'Mini', 'Prime'])) {
    echo json_encode(["success" => false, "message" => "Invalid vehicle type"]);
    exit;
}

$stmt = $conn->prepare("INSERT INTO rides (user_id, pickup_lat, pickup_lng, pickup_address, drop_lat, drop_lng, drop_address, fare, distance, vehicle_type, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'requested')");
$stmt->bind_param("iddsddsdds", $user_id, $pickup_lat, $pickup_lng, $pickup_address, $drop_lat, $drop_lng, $drop_address, $fare, $distance, $vehicle_type);

if($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Ride request created", "ride_id" => $conn->insert_id]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to create ride"]);
}
?>
