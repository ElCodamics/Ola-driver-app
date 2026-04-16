<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if(!isset($data->ride_id) || !isset($data->status)) {
    echo json_encode(["success" => false, "message" => "Ride ID and Target Status required"]);
    exit;
}

$ride_id = intval($data->ride_id);
$status = $data->status; // arrived, in_progress, completed, cancelled

$ride = fetchSingle($conn, "SELECT * FROM rides WHERE id = ? AND driver_id = ?", "ii", $ride_id, $driver['id']);
if(!$ride) {
    echo json_encode(["success" => false, "message" => "Invalid ride"]);
    exit;
}

$otp = isset($data->otp) ? $data->otp : null;

// Validation for starting the ride
if($status == 'in_progress') {
    if($ride['otp'] && $ride['otp'] != $otp) {
        echo json_encode(["success" => false, "message" => "Invalid OTP"]);
        exit;
    }
}

$query = "UPDATE rides SET status = ?";
$params = [$status];
$types = "s";

if($status == 'completed' && $ride['status'] != 'completed') {
    $query .= ", completed_at = CURRENT_TIMESTAMP";
    
    // Update Driver Stats: Increment trips and earnings
    $fare = (float)$ride['fare'];
    $driver_id = (int)$driver['id'];
    $conn->query("UPDATE drivers SET 
        total_trips = total_trips + 1, 
        total_earnings = total_earnings + $fare,
        status = 'online' 
        WHERE id = $driver_id");
} else if ($status == 'cancelled' && $ride['status'] != 'cancelled') {
    $conn->query("UPDATE drivers SET status = 'online' WHERE id = " . $driver['id']);
}

$query .= " WHERE id = ?";
$types .= "i";
$params[] = $ride_id;

$stmt = $conn->prepare($query);
$stmt->bind_param($types, ...$params);

if($stmt->execute()) {
    // 🔥 Notify Node server of status change
    $node_host = "http://localhost:3000";
    $ctx = stream_context_create(['http' => ['timeout' => 2]]);
    
    if ($status === 'completed') {
        @file_get_contents("$node_host/ride-completed?ride_id=$ride_id", false, $ctx);
    } else if ($status === 'ongoing') {
        @file_get_contents("$node_host/ride-started?ride_id=$ride_id", false, $ctx);
    }

    echo json_encode(["success" => true, "message" => "Ride status updated to " . $status]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update status"]);
}
?>
