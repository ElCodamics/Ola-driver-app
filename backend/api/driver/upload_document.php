<?php
require_once '../config/cors.php';
require_once '../config/db.php';

$driver = verifyAuth($conn);

if(!isset($_POST['doc_type']) || !isset($_FILES['document'])) {
    echo json_encode(["success" => false, "message" => "Document type and file required"]);
    exit;
}

$doc_type = $conn->real_escape_string($_POST['doc_type']);
$file = $_FILES['document'];

if($file['error'] !== UPLOAD_ERR_OK) {
    echo json_encode(["success" => false, "message" => "File upload error code: " . $file['error']]);
    exit;
}

$uploadDir = "../../uploads/";
if(!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

$ext = pathinfo($file['name'], PATHINFO_EXTENSION);
$filename = "driver_" . $driver['id'] . "_" . $doc_type . "_" . time() . "." . $ext;
$dest = $uploadDir . $filename;

if(move_uploaded_file($file['tmp_name'], $dest)) {
    // In db store relative path or URL
    $doc_url = "uploads/" . $filename;
    
    // Check if doc exists to update or insert
    $existing = fetchSingle($conn, "SELECT id FROM driver_documents WHERE driver_id = ? AND doc_type = ?", "is", $driver['id'], $doc_type);
    
    if($existing) {
        $stmt = $conn->prepare("UPDATE driver_documents SET doc_url = ?, status = 'pending' WHERE id = ?");
        $stmt->bind_param("si", $doc_url, $existing['id']);
    } else {
        $stmt = $conn->prepare("INSERT INTO driver_documents (driver_id, doc_type, doc_url) VALUES (?, ?, ?)");
        $stmt->bind_param("iss", $driver['id'], $doc_type, $doc_url);
    }
    
    if($stmt->execute()) {
        // If doc_type is profile_photo, also update drivers table
        if($doc_type === 'profile_photo') {
            $stmt_profile = $conn->prepare("UPDATE drivers SET profile_photo = ? WHERE id = ?");
            $stmt_profile->bind_param("si", $doc_url, $driver['id']);
            $stmt_profile->execute();
        }
        
        echo json_encode(["success" => true, "message" => "Document uploaded successfully", "url" => $doc_url]);
    } else {
        echo json_encode(["success" => false, "message" => "Database error"]);
    }
} else {
    echo json_encode(["success" => false, "message" => "Failed to save file"]);
}
?>
