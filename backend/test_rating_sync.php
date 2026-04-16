<?php
require_once 'api/config/db.php';

echo "Locating a completed ride for driver ID 11 (Anisha)...\n";

$ride = fetchSingle($conn, "SELECT id FROM rides WHERE driver_id = 11 AND status = 'completed' LIMIT 1");

if ($ride) {
    $rideId = $ride['id'];
    echo "Updating ride ID $rideId with a 5.0 rating...\n";
    
    $update = $conn->query("UPDATE rides SET driver_rating = 5.0 WHERE id = $rideId");
    
    if ($update) {
        echo "Rating updated successfully.\n";
        
        echo "Testing dynamic rating retrieval...\n";
        $driver = fetchSingle($conn, "
            SELECT (SELECT IFNULL(ROUND(AVG(driver_rating), 1), 0.0) FROM rides WHERE driver_id = 11 AND driver_rating IS NOT NULL) as rating
        ");
        
        echo "Calculated Rating from DB: " . $driver['rating'] . " ★\n";
    } else {
        echo "Failed to update rating in DB.\n";
    }
} else {
    echo "No completed rides found for driver ID 11 to test with.\n";
}
?>
