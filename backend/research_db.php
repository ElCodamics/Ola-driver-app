<?php
require_once 'api/config/db.php';

$res = $conn->query("SHOW TABLES LIKE 'ratings'");
if ($res->num_rows > 0) {
    echo "TABLE: ratings FOUND\n";
    $res2 = $conn->query("DESCRIBE ratings");
    while ($row = $res2->fetch_assoc()) {
        echo $row['Field'] . " | " . $row['Type'] . "\n";
    }
} else {
    echo "TABLE: ratings NOT FOUND\n";
}
?>
