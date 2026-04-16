<?php
require_once 'api/config/db.php';

echo "Finding Anisha's driver entry...\n";
$anisha = fetchSingle($conn, "SELECT id, name, phone FROM drivers WHERE name LIKE '%Anisha%' ORDER BY last_login DESC LIMIT 1");

if ($anisha) {
    $driverId = $anisha['id'];
    echo "Found Anisha (ID: $driverId, Phone: " . $anisha['phone'] . ")\n";
    
    // Check for completed rides
    $ride = fetchSingle($conn, "SELECT id FROM rides WHERE driver_id = ? AND status = 'completed' LIMIT 1", "i", $driverId);
    
    if (!$ride) {
        echo "No rides found for ID $driverId. Searching for any completed ride to assign...\n";
        $anyRide = fetchSingle($conn, "SELECT id FROM rides WHERE status = 'completed' AND (driver_id IS NULL OR driver_id = 0) LIMIT 1");
        if ($anyRide) {
            $rid = $anyRide['id'];
            echo "Assigning ride ID $rid to Anisha (ID $driverId)...\n";
            $conn->query("UPDATE rides SET driver_id = $driverId WHERE id = $rid");
            $rideId = $rid;
        } else {
            echo "Error: No completed rides available in system to test with.\n";
            exit;
        }
    } else {
        $rideId = $ride['id'];
    }
    
    echo "Updating ride ID $rideId with a 4.5 rating for Anisha...\n";
    $conn->query("UPDATE rides SET driver_rating = 4.5 WHERE id = $rideId");
    
    // Final dynamic check
    $stats = fetchSingle($conn, "
        SELECT (SELECT IFNULL(ROUND(AVG(driver_rating), 1), 0.0) FROM rides WHERE driver_id = $driverId AND driver_rating IS NOT NULL) as rating
    ");
    
    echo "Dynamic Calculation result: " . $stats['rating'] . " ★\n";
    echo "\n>>> PLEASE REFRESH THE PROFILE SCREEN IN THE APP <<<\n";
} else {
    echo "No driver named 'Anisha' found in database.\n";
}
?>
