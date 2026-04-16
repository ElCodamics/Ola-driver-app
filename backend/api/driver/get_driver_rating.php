<?php
require_once '../config/cors.php';
require_once '../config/db.php';

// Verifying auth is good practice even for stats to ensure it's not abused
// but the requirement just asked for driver_id in get/post.
// I'll use driver_id as a required parameter.

$driver_id = isset($_GET['driver_id']) ? intval($_GET['driver_id']) : 0;

if ($driver_id <= 0) {
    echo json_encode(["success" => false, "message" => "Valid Driver ID required"]);
    exit;
}

// SQL Query from requirements (plus rated_by filter for accuracy)
$query = "
    SELECT 
        IFNULL(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating,
        COUNT(r.rating) AS total_ratings
    FROM ratings r
    JOIN rides rd ON r.ride_id = rd.id
    WHERE rd.driver_id = ? AND r.rated_by = 'passenger'
";

$stats = fetchSingle($conn, $query, "i", $driver_id);

echo json_encode([
    "success" => true,
    "avg_rating" => (float)$stats['avg_rating'],
    "total_ratings" => (int)$stats['total_ratings']
]);
?>
