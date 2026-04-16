<?php
$host = "localhost";
$username = "root";       // Change this as per your local mysql config
$password = "";           // Change this as per your local mysql config
$database = "ola_clone_db";

$conn = new mysqli($host, $username, $password, $database);

if ($conn->connect_error) {
    die(json_encode([
        "success" => false, 
        "message" => "Database Connection Failed: " . $conn->connect_error
    ]));
}

// Function to safely execute scalar queries or fetch single row
function fetchSingle($conn, $query, $types = "", ...$params) {
    $stmt = $conn->prepare($query);
    if(!$stmt) return null;
    if($types) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->fetch_assoc();
}

function fetchAll($conn, $query, $types = "", ...$params) {
    $stmt = $conn->prepare($query);
    if(!$stmt) return [];
    if($types) $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();
    $data = [];
    while($row = $result->fetch_assoc()){
        $data[] = $row;
    }
    return $data;
}

function verifyAuth($conn) {
    $headers = apache_request_headers();
    $token = null;
    
    if (isset($headers['Authorization'])) {
        $token = str_replace('Bearer ', '', $headers['Authorization']);
    } elseif (isset($headers['authorization'])) {
        $token = str_replace('Bearer ', '', $headers['authorization']);
    } elseif (isset($_SERVER['HTTP_AUTHORIZATION'])) {
        $token = str_replace('Bearer ', '', $_SERVER['HTTP_AUTHORIZATION']);
    }
    
    if(!$token){
        echo json_encode(["success" => false, "message" => "Unauthorized"]);
        exit;
    }
    
    $driver = fetchSingle($conn, "
        SELECT d.*, 
               (SELECT COUNT(*) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_trips,
               (SELECT IFNULL(SUM(fare), 0.00) FROM rides WHERE driver_id = d.id AND status = 'completed') as total_earnings 
        FROM drivers d 
        WHERE d.auth_token = ? 
        LIMIT 1
    ", "s", $token);
    
    if(!$driver){
        echo json_encode(["success" => false, "message" => "Invalid Token"]);
        exit;
    }
    
    return $driver;
}
?>
