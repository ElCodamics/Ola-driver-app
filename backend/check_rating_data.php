<?php
require_once 'api/config/db.php';

echo "Checking for existing ratings...\n";
$res = $conn->query("
    SELECT r.*, rd.driver_id 
    FROM ratings r 
    JOIN rides rd ON r.ride_id = rd.id 
    WHERE r.rated_by = 'passenger'
");
if ($res->num_rows > 0) {
    while ($row = $res->fetch_assoc()) {
        print_r($row);
    }
} else {
    echo "No ratings from passengers found.\n";
}
?>
