<?php
require_once 'api/config/db.php';

echo "All Rides Table Content:\n";
$res = $conn->query("SELECT id, driver_id, status, driver_rating, fare FROM rides");
while($row = $res->fetch_assoc()) {
    print_r($row);
}
?>
