<?php
require_once 'api/config/db.php';

echo "Checking ratings for all drivers...\n";
$res = $conn->query("SELECT driver_id, AVG(driver_rating) as avg_rating, COUNT(driver_rating) as count FROM rides WHERE driver_rating IS NOT NULL GROUP BY driver_id");
while($row = $res->fetch_assoc()) {
    print_r($row);
}
?>
