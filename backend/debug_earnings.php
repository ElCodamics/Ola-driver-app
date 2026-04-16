<?php
require_once 'api/config/db.php';

echo "Rides table structure:\n";
$res = $conn->query("DESCRIBE rides");
while($row = $res->fetch_assoc()) {
    print_r($row);
}

echo "\nLatest rides for a driver (if any):\n";
$res = $conn->query("SELECT id, driver_id, fare, status, completed_at FROM rides WHERE status = 'completed' LIMIT 5");
while($row = $res->fetch_assoc()) {
    print_r($row);
}

echo "\nSum of fares grouped by driver:\n";
$res = $conn->query("SELECT driver_id, SUM(fare) as total FROM rides WHERE status = 'completed' GROUP BY driver_id");
while($row = $res->fetch_assoc()) {
    print_r($row);
}
?>
