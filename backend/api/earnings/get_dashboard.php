<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

$today = date('Y-m-d');

$todayStats = fetchSingle($conn, "
    SELECT COUNT(id) as total_rides, IFNULL(SUM(fare), 0) as total_earnings 
    FROM rides 
    WHERE driver_id = ? AND status = 'completed' AND DATE(completed_at) = ?
", "is", $driver['id'], $today);

echo json_encode([
    "success" => true,
    "dashboard" => [
        "today_earnings" => $todayStats['total_earnings'],
        "today_rides" => $todayStats['total_rides'],
        "driver_status" => $driver['status'],
        "total_online_time" => (int)$driver['total_online_time']
    ]
]);
?>
