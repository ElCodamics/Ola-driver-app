<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

// Fetch documents
$docs = fetchAll($conn, "SELECT id, doc_type, doc_url, status FROM driver_documents WHERE driver_id = ?", "i", $driver['id']);

// Fetch rating
$rating_query = "
    SELECT 
        IFNULL(ROUND(AVG(r.rating), 1), 0.0) AS avg_rating,
        COUNT(r.rating) AS total_ratings
    FROM ratings r
    JOIN rides rd ON r.ride_id = rd.id
    WHERE rd.driver_id = ? AND r.rated_by = 'passenger'
";
$rating_stats = fetchSingle($conn, $rating_query, "i", $driver['id']);

// Fetch profile photo from driver_documents (Best Practice / Single Source of Truth)
$photo_query = "SELECT doc_url FROM driver_documents WHERE driver_id = ? AND doc_type = 'profile_photo' ORDER BY id DESC LIMIT 1";
$photo_row = fetchSingle($conn, $photo_query, "i", $driver['id']);
$profile_photo_url = $photo_row ? $photo_row['doc_url'] : $driver['profile_photo'];

echo json_encode([
    "success" => true,
    "driver" => [
        "id" => $driver['id'],
        "name" => $driver['name'],
        "phone" => $driver['phone'],
        "vehicle_type" => $driver['vehicle_type'],
        "vehicle_number" => $driver['vehicle_number'],
        "profile_photo" => $profile_photo_url,
        "status" => $driver['status'],
        "total_trips" => (int)$driver['total_trips'],
        "total_online_time" => (int)$driver['total_online_time'],
        "total_earnings" => (float)$driver['total_earnings'],
        "rating" => (float)$rating_stats['avg_rating'],
        "total_ratings" => (int)$rating_stats['total_ratings']
    ],
    "documents" => $docs
]);
?>
