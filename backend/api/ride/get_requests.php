<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

if($driver['status'] != 'online') {
    echo json_encode(["success" => false, "message" => "Driver is offline", "requests" => []]);
    exit;
}

// Fetch only rides that match the driver's vehicle type, are 'requested', and have NO driver assigned yet.
$requests = fetchAll($conn, "
    SELECT r.*, u.name as user_name 
    FROM rides r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.status = 'requested' 
    AND r.driver_id IS NULL 
    AND r.vehicle_type = ? 
    ORDER BY r.created_at DESC
", "s", $driver['vehicle_type']);

echo json_encode(["success" => true, "requests" => $requests]);
?>
