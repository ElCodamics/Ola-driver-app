<?php
require_once 'api/config/db.php';

echo "Starting Database Migration and Data Sync...\n";

// 1. Rename online_time to total_online_time if it exists
$res = $conn->query("SHOW COLUMNS FROM drivers LIKE 'online_time'");
if ($res->num_rows > 0) {
    echo "Renaming 'online_time' to 'total_online_time'...\n";
    $conn->query("ALTER TABLE drivers CHANGE online_time total_online_time INT(11) DEFAULT 0");
} else {
    // If total_online_time doesn't exist either, create it
    $res2 = $conn->query("SHOW COLUMNS FROM drivers LIKE 'total_online_time'");
    if ($res2->num_rows == 0) {
        echo "Creating 'total_online_time' column...\n";
        $conn->query("ALTER TABLE drivers ADD total_online_time INT(11) DEFAULT 0 AFTER status");
    }
}

// 2. Add total_trips and total_earnings if missing
$res = $conn->query("SHOW COLUMNS FROM drivers LIKE 'total_trips'");
if ($res->num_rows == 0) {
    echo "Adding 'total_trips' column...\n";
    $conn->query("ALTER TABLE drivers ADD total_trips INT(11) DEFAULT 0 AFTER total_online_time");
}

$res = $conn->query("SHOW COLUMNS FROM drivers LIKE 'total_earnings'");
if ($res->num_rows == 0) {
    echo "Adding 'total_earnings' column...\n";
    $conn->query("ALTER TABLE drivers ADD total_earnings DECIMAL(10,2) DEFAULT 0.00 AFTER total_trips");
}

echo "Database structure updated.\n";

// 3. Sync stats from rides table
echo "Syncing statistics from 'rides' table...\n";
$driversRes = $conn->query("SELECT id FROM drivers");
while ($driver = $driversRes->fetch_assoc()) {
    $driverId = $driver['id'];
    
    // Calculate totals
    $stats = fetchSingle($conn, "
        SELECT COUNT(*) as trips, SUM(fare) as earnings 
        FROM rides 
        WHERE driver_id = ? AND status = 'completed'
    ", "i", $driverId);
    
    $trips = (int)$stats['trips'];
    $earnings = (float)$stats['earnings'];
    
    echo "Driver ID $driverId: Trips = $trips, Earnings = ₹$earnings\n";
    
    $conn->query("UPDATE drivers SET total_trips = $trips, total_earnings = $earnings WHERE id = $driverId");
}

echo "Sync completed successfully.\n";
?>
