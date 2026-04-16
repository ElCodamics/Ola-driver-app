<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$data = json_decode(file_get_contents("php://input"));

if(!isset($data->phone) || !isset($data->otp)) {
    echo json_encode(["success" => false, "message" => "Phone and OTP required"]);
    exit;
}

$phone = $conn->real_escape_string($data->phone);
$inputOtp = $data->otp;

// Fetch driver
$stmt = $conn->prepare("SELECT * FROM drivers WHERE phone = ?");
$stmt->bind_param("s", $phone);
$stmt->execute();
$result = $stmt->get_result();
$driver = $result->fetch_assoc();

if (!$driver) {
    echo json_encode(["success" => false, "message" => "Driver not found"]);
    exit;
}

// Security: Check attempts
if ($driver['otp_attempts'] >= 3) {
    echo json_encode(["success" => false, "message" => "Too many failed attempts. Please request a new OTP."]);
    exit;
}

// Check OTP match
if ($driver['otp'] !== $inputOtp) {
    $updateStmt = $conn->prepare("UPDATE drivers SET otp_attempts = otp_attempts + 1 WHERE phone = ?");
    $updateStmt->bind_param("s", $phone);
    $updateStmt->execute();
    
    echo json_encode(["success" => false, "message" => "Invalid OTP"]);
    exit;
}

// Check expiry
$expiry = strtotime($driver['otp_expiry']);
if (time() > $expiry) {
    echo json_encode(["success" => false, "message" => "OTP expired"]);
    exit;
}

// Success!
$token = bin2hex(random_bytes(32));
$clearStmt = $conn->prepare("UPDATE drivers SET otp = NULL, otp_expiry = NULL, otp_attempts = 0, auth_token = ?, last_login = NOW() WHERE phone = ?");
$clearStmt->bind_param("ss", $token, $phone);
$clearStmt->execute();

// Fetch latest driver data for response
$driverQuery = $conn->prepare("
    SELECT d.*, 
           (SELECT COUNT(*) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_trips,
           (SELECT IFNULL(SUM(fare), 0.00) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_earnings 
    FROM drivers d 
    WHERE d.phone = ? 
    LIMIT 1
");
$driverQuery->bind_param("s", $phone);
$driverQuery->execute();
$driver = $driverQuery->get_result()->fetch_assoc();

echo json_encode([
    "success" => true,
    "message" => "Login successful",
    "token" => $token,
    "driver" => [
        "id" => $driver['id'],
        "phone" => $driver['phone'],
        "name" => $driver['name'],
        "vehicle_type" => $driver['vehicle_type'],
        "vehicle_number" => $driver['vehicle_number'],
        "status" => $driver['status'] ?? 'offline',
        "total_trips" => (int)$driver['total_trips'],
        "total_earnings" => (float)$driver['total_earnings'],
        "is_verified" => (int)$driver['is_verified']
    ]
]);
?>
