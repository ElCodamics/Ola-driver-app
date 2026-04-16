<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if (!isset($data->ride_id)) {
    echo json_encode(["success" => false, "message" => "Ride ID is required"]);
    exit;
}

$ride_id = intval($data->ride_id);
$rating_skipped = isset($data->rating_skipped) ? (bool)$data->rating_skipped : false;

if ($rating_skipped) {
    echo json_encode(["success" => true, "message" => "Rating skipped"]);
    exit;
}

if (!isset($data->rating)) {
    echo json_encode(["success" => false, "message" => "Rating is required"]);
    exit;
}

$rating = intval($data->rating);
$feedback = isset($data->feedback) ? $conn->real_escape_string(trim($data->feedback)) : '';
$rated_by = 'driver';

if ($rating < 1 || $rating > 5) {
    echo json_encode(["success" => false, "message" => "Rating must be between 1 and 5"]);
    exit;
}

// Ensure ratings table exists (safety net)
$conn->query("
    CREATE TABLE IF NOT EXISTS ratings (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        ride_id     INT NOT NULL,
        rating      TINYINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
        tags        TEXT,
        feedback    TEXT,
        rated_by    ENUM('passenger','driver') DEFAULT 'passenger',
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_ride_ratedby (ride_id, rated_by)
    )
");

$sql = "INSERT INTO ratings (ride_id, rating, tags, feedback, rated_by)
        VALUES (?, ?, '', ?, ?)
        ON DUPLICATE KEY UPDATE
            rating = VALUES(rating),
            feedback = VALUES(feedback)";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    echo json_encode(["success" => false, "message" => "Prepare failed: " . $conn->error]);
    exit;
}

$stmt->bind_param("iiss", $ride_id, $rating, $feedback, $rated_by);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Rating submitted successfully"]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to submit rating: " . $conn->error]);
}

$conn->close();
?>
