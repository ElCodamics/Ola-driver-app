<?php
require_once '../config/db.php';

$sql = "ALTER TABLE rides ADD COLUMN vehicle_type ENUM('Auto','Mini','Prime') DEFAULT 'Mini'";

if ($conn->query($sql) === TRUE) {
    echo "Table rides updated successfully with vehicle_type column.";
} else {
    echo "Error updating table: " . $conn->error;
}

$conn->close();
?>
