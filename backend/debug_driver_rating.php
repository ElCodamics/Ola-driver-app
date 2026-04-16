<?php
require_once 'api/config/db.php';

echo "Checking rides for driver 11:\n";
$res = $conn->query("SELECT id, status, driver_rating FROM rides WHERE driver_id = 11");
while($row = $res->fetch_assoc()) {
    print_r($row);
}

echo "\nCalculating AVG(driver_rating) for driver 11:\n";
$stats = fetchSingle($conn, "SELECT AVG(driver_rating) as avg_rating FROM rides WHERE driver_id = 11 AND driver_rating IS NOT NULL");
print_r($stats);
?>
