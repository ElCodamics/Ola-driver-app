<?php
require_once 'api/config/db.php';

echo "Dumping ALL completed rides to find Anisha's trips:\n";
$res = $conn->query("SELECT id, driver_id, status fare FROM rides WHERE status = 'completed'");
while($row = $res->fetch_assoc()) {
    echo "ID: " . $row['id'] . " | Driver: [" . $row['driver_id'] . "] | Status: " . $row['status'] . "\n";
}

// If they are null, let's look for a driver named Anisha and assign one ride to her to test
$anisha = fetchSingle($conn, "SELECT id FROM drivers WHERE name LIKE '%Anisha%' LIMIT 1");
if ($anisha) {
    $aid = $anisha['id'];
    echo "Anisha's ID is $aid. Checking if she has ANY rides...\n";
    $stats = fetchSingle($conn, "SELECT COUNT(*) as c FROM rides WHERE driver_id = $aid");
    if ($stats['c'] == 0) {
        echo "Updating one completed ride to belong to Anisha for testing...\n";
        $conn->query("UPDATE rides SET driver_id = $aid WHERE status = 'completed' AND (driver_id IS NULL OR driver_id = 0) LIMIT 1");
    }
}

// Now try the test_rating_sync again internally
include 'test_rating_sync.php';
?>
