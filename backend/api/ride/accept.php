<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if(!isset($data->ride_id)) {
    echo json_encode(["success" => false, "message" => "Ride ID required"]);
    exit;
}

$ride_id = intval($data->ride_id);

$ride = fetchSingle($conn, "SELECT status, driver_id FROM rides WHERE id = ?", "i", $ride_id);
if(!$ride || $ride['status'] != 'requested' || $ride['driver_id'] !== NULL) {
    echo json_encode(["success" => false, "message" => "Ride is no longer available"]);
    exit;
}

$conn->begin_transaction();
try {
    $stmt1 = $conn->prepare("UPDATE rides SET driver_id = ?, status = 'accepted' WHERE id = ? AND status = 'requested' AND driver_id IS NULL AND vehicle_type = ?");
    $stmt1->bind_param("iis", $driver['id'], $ride_id, $driver['vehicle_type']);
    $stmt1->execute();
    
    if($stmt1->affected_rows === 0) {
        throw new Exception("Conflict: Ride accepted by someone else");
    }
    
    $stmt2 = $conn->prepare("UPDATE drivers SET status = 'riding' WHERE id = ?");
    $stmt2->bind_param("i", $driver['id']);
    $stmt2->execute();
    
    $conn->commit();

    // 🔥 Notify Node server of the assignment so cancellation logic works
    $node_url = "http://localhost:3000/accept-ride?ride_id=$ride_id&driver_id=" . $driver['id'];
    $ctx = stream_context_create(['http' => ['timeout' => 2]]);
    @file_get_contents($node_url, false, $ctx);

    echo json_encode(["success" => true, "message" => "Ride accepted successfully"]);
} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(["success" => false, "message" => $e->getMessage()]);
}
?>
