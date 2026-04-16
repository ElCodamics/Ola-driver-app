<?php
require_once 'api/config/db.php';

echo "Checking for 'ratings' table...\n";
$res = $conn->query("SHOW TABLES LIKE 'ratings'");
if ($res->num_rows > 0) {
    echo "Found 'ratings' table. Schema:\n";
    $res2 = $conn->query("DESCRIBE ratings");
    while ($row = $res2->fetch_assoc()) {
        print_r($row);
    }
} else {
    echo "Table 'ratings' does not exist. Creating it based on requirements...\n";
    $sql = "CREATE TABLE ratings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        ride_id INT NOT NULL,
        user_id INT NOT NULL,
        rating FLOAT NOT NULL,
        comment TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX (ride_id)
    )";
    if ($conn->query($sql)) {
        echo "Table 'ratings' created successfully.\n";
    } else {
        echo "Error creating table: " . $conn->error . "\n";
    }
}

// Also check rides table just in case
echo "\nChecking 'rides' table schema:\n";
$res3 = $conn->query("DESCRIBE rides");
while ($row = $res3->fetch_assoc()) {
    print_r($row);
}
?>
