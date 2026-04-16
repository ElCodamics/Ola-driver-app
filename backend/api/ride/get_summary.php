<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

if(!isset($_GET['ride_id'])){
    echo json_encode(["success" => false, "message" => "Ride ID required. Example: ?ride_id=1"]);
    exit;
}

$ride_id = intval($_GET['ride_id']);

$ride = fetchSingle($conn, "
    SELECT r.id, r.fare, r.distance, r.pickup_address, r.drop_address, u.name as user_name
    FROM rides r 
    JOIN users u ON r.user_id = u.id 
    WHERE r.id = ? AND r.driver_id = ? AND r.status = 'completed'
", "ii", $ride_id, $driver['id']);

if($ride) {
    echo json_encode(["success" => true, "summary" => $ride]);
} else {
    echo json_encode(["success" => false, "message" => "Summary not found or ride not completed"]);
}
?>
