<?php
require_once '../config/db.php';

$result = $conn->query("SHOW COLUMNS FROM rides LIKE 'vehicle_type'");
if ($result->num_rows > 0) {
    echo "Column vehicle_type EXISTS in rides table.";
} else {
    echo "Column vehicle_type DOES NOT EXIST in rides table.";
}

$conn->close();
?>
