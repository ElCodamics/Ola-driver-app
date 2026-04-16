<?php
require_once '../config/cors.php';
require_once '../config/db.php';

// Check if ID is provided
if (!isset($_GET['id'])) {
    echo json_encode([
        "success" => false,
        "message" => "Driver ID is required"
    ]);
    exit;
}

$driver_id = (int)$_GET['id'];

// Fetch driver details
$driver = fetchSingle($conn, "
    SELECT d.*, 
           (SELECT COUNT(*) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_trips,
           (SELECT IFNULL(SUM(fare), 0.00) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_earnings 
    FROM drivers d 
    WHERE d.id = ? 
    LIMIT 1
", "i", $driver_id);

if (!$driver) {
    echo json_encode([
        "success" => false, 
        "message" => "Driver not found"
    ]);
    exit;
}

// Fetch documents (optional, but good for profile completion)
$docs = fetchAll($conn, "SELECT id, doc_type, doc_url, status FROM driver_documents WHERE driver_id = ?", "i", $driver_id);

echo json_encode([
    "success" => true,
    "driver" => [
        "id" => $driver['id'],
        "name" => $driver['name'],
        "phone" => $driver['phone'],
        "email" => $driver['email'],
        "vehicle_type" => $driver['vehicle_type'],
        "vehicle_number" => $driver['vehicle_number'],
        "status" => $driver['status'],
        "total_trips" => (int)$driver['total_trips'],
        "total_online_time" => (int)$driver['total_online_time'],
        "total_earnings" => (float)$driver['total_earnings']
    ],
    "documents" => $docs
]);
?>
