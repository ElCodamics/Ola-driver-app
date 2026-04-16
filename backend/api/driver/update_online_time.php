<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);
$data = json_decode(file_get_contents("php://input"));

if(!isset($data->online_seconds)) {
    echo json_encode(["success" => false, "message" => "online_seconds required"]);
    exit;
}

$online_seconds = intval($data->online_seconds);
$driver_id = intval($driver['id']);

// Update total_online_time in DB
// We set it to the value provided by the client (which handles the daily accumulation/sync)
// Or we could increment it. Based on AppContext.js logic:
// await api.post('/driver/update_online_time.php', { online_seconds: parseInt(currentSeconds, 10) });
// It sends the total current seconds for today/session.
// If we want lifetime persistence, we should probably INCREMENT it if the frontend sends "newly accumulated" seconds.
// But AppContext.js seems to send the current "onlineSeconds" state which is accumulated in the app.
// If the app resets every day (which it does in line 140), then the backend should probably store the cumulative total.

// Let's check AppContext.js again.
// setOnlineSeconds(prev => { const next = prev + 60; AsyncStorage.setItem('onlineSeconds', next.toString()); return next; });
// So onlineSeconds is the total for the DAY.
// To keep lifetime stats, we should probably have a 'total_online_time' in DB and the app sends how many NEW seconds were added?
// No, the app sends the total it has. 
// If the app is the source of truth for "today", and we want "lifetime" on DB:
// Strategy: The app sends the total accumulated since last sync? No, that's complex.
// How about: The app sends the CURRENT total online time it knows.
// If the app just logged in, it fetches 'total_online_time' from DB.
// Then it increments it locally.
// Then it sends the NEW total to the DB.

$updateStmt = $conn->prepare("UPDATE drivers SET total_online_time = ? WHERE id = ?");
$updateStmt->bind_param("ii", $online_seconds, $driver_id);

if($updateStmt->execute()) {
    echo json_encode(["success" => true, "message" => "Online time updated", "total_online_time" => $online_seconds]);
} else {
    echo json_encode(["success" => false, "message" => "Failed to update online time"]);
}
?>
