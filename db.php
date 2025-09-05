<?php
//  CORS HEADERS 
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
// it  Handles preflight requests for CORS
if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {  //used to access the page
    exit();
}

$host = 'localhost:3307';
$db_name = 'blog_db';
$username = 'root';
$password = ''; 


try {
    $db = new PDO("mysql:host=$host;dbname=$db_name;charset=utf8", $username, $password);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch(PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed.']);
    exit();
}

// This function will be used to handle different request methods
function get_input_data() {
    return json_decode(file_get_contents('php://input'), true);
}
?>
