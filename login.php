<?php
session_start();
require_once '../config/db.php'; 

$data = json_decode(file_get_contents("php://input"), true);
$username = $data['username'] ?? '';
$password = $data['password'] ?? '';

// to check validation
if (empty($username) || empty($password)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Username and password are required.']);
    exit();
}

// Prepare and execute query
$stmt = $db->prepare("SELECT * FROM admins WHERE username = ?");  //to prevent sql injection
$stmt->execute([$username]); //to fetch and run query from DB
$admin = $stmt->fetch(PDO::FETCH_ASSOC);  //to selct only particular row

if ($admin && $password === $admin['password']) {
    $_SESSION['admin_id'] = $admin['id'];
    echo json_encode(['success' => true]);
} else {
    http_response_code(401); 
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
}
?>
