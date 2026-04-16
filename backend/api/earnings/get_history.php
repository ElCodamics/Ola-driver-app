<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

$history = fetchAll($conn, "
    SELECT r.id, r.fare, r.distance, r.pickup_address, r.drop_address, r.completed_at, u.name as user_name
    FROM rides r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.driver_id = ? AND r.status = 'completed'
    ORDER BY r.completed_at DESC
", "i", $driver['id']);

echo json_encode(["success" => true, "history" => $history]);
?>
