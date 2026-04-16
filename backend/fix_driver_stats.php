<?php
require_once 'api/config/db.php';

echo "Starting database update for driver statistics...\n";

// List of columns to add
$columns = [
    'total_trips' => "INT DEFAULT 0",
    'total_online_time' => "INT DEFAULT 0 COMMENT 'Online time in seconds'",
    'total_earnings' => "DECIMAL(10,2) DEFAULT 0.00",
    'last_login' => "TIMESTAMP NULL DEFAULT NULL"
];

foreach ($columns as $column => $definition) {
    $res = $conn->query("SHOW COLUMNS FROM drivers LIKE '$column'");
    if ($res && $res->num_rows == 0) {
        $query = "ALTER TABLE drivers ADD COLUMN $column $definition";
        if ($conn->query($query)) {
            echo "Added column: $column\n";
        } else {
            echo "Error adding column $column: " . $conn->error . "\n";
        }
    } else {
        echo "Column $column already exists.\n";
    }
}

// Ensure online_time is initialized to 0 if null (if any)
$conn->query("UPDATE drivers SET total_trips = 0 WHERE total_trips IS NULL");
$conn->query("UPDATE drivers SET total_online_time = 0 WHERE total_online_time IS NULL");
$conn->query("UPDATE drivers SET total_earnings = 0.00 WHERE total_earnings IS NULL");

echo "Database update complete!\n";
?>
