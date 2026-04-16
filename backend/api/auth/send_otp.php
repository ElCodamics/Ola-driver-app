<?php
require_once '../config/cors.php';
require_once '../config/db.php';
require_once '../services/sms_service.php';

$data = json_decode(file_get_contents("php://input"));

if(!isset($data->phone)) {
    echo json_encode(["success" => false, "message" => "Phone number required"]);
    exit;
}

$phone = $conn->real_escape_string($data->phone);

// Generate 4-digit OTP
$otp = str_pad(rand(0, 9999), 4, '0', STR_PAD_LEFT);
$expiry = date('Y-m-d H:i:s', strtotime('+5 minutes'));

// Check if driver exists
$stmt = $conn->prepare("SELECT id FROM drivers WHERE phone = ?");
$stmt->bind_param("s", $phone);
$stmt->execute();
$result = $stmt->get_result();
$driver = $result->fetch_assoc();

if ($driver) {
    // Update existing driver
    $updateStmt = $conn->prepare("UPDATE drivers SET otp = ?, otp_expiry = ?, otp_attempts = 0 WHERE phone = ?");
    $updateStmt->bind_param("sss", $otp, $expiry, $phone);
    $updateStmt->execute();
} else {
    // Create new driver (default unverified)
    $insertStmt = $conn->prepare("INSERT INTO drivers (phone, otp, otp_expiry, otp_attempts, is_verified) VALUES (?, ?, ?, 0, 0)");
    $insertStmt->bind_param("sss", $phone, $otp, $expiry);
    $insertStmt->execute();
}

// Send OTP via SMS Service
$smsService = new SMSService();
if ($smsService->sendOTP($phone, $otp)) {
    echo json_encode([
        "success" => true,
        "message" => "OTP sent successfully"
    ]);
} else {
    echo json_encode([
        "success" => false,
        "message" => "Failed to send OTP"
    ]);
}
?>
