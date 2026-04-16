<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

// Fetch an active ride for this driver
$ride = fetchSingle($conn, "
    SELECT r.*, u.name as user_name, u.phone as user_phone 
    FROM rides r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.driver_id = ? AND r.status IN ('accepted', 'arrived', 'in_progress', 'completed') 
    ORDER BY r.created_at DESC
    LIMIT 1
", "i", $driver['id']);

if($ride) {
    echo json_encode(["success" => true, "ride" => $ride]);
} else {
    echo json_encode(["success" => false, "message" => "No active ride"]);
}
?>
