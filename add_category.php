<?php
// CORS headers, allows frontend to make request to backend
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

function send_json_response($success, $message, $http_code) {
    http_response_code($http_code);
    echo json_encode(["success" => $success, "message" => $message]);
    exit();
}

$data = [];
// Try to read from $_POST first 
if (!empty($_POST)) {
    $data = $_POST;
} else {
    // As a fallback, read the raw input stream and parse it.
    $raw_post_data = file_get_contents('php://input');
    if ($raw_post_data) {
        parse_str($raw_post_data, $data);
    }
}

require_once '../config/db.php'; 
if (!$db) {
    send_json_response(false, "Database connection failed.", 500);
}

// validation
if (!isset($data['name']) || empty(trim($data['name']))) {
    send_json_response(false, "Category name is required.", 400);
}

$category_name = trim($data['name']);

try {
    $query = "INSERT INTO categories (name) VALUES (:name)";
    $stmt = $db->prepare($query);
    $stmt->bindParam(':name', $category_name);

    if ($stmt->execute()) {
        send_json_response(true, "Category was created.", 201);
    } else {
        send_json_response(false, "Unable to create category. It may already exist.", 503);
    }
} catch (PDOException $exception) {
    send_json_response(false, "A database error occurred: " . $exception->getMessage(), 500);
}
?>
