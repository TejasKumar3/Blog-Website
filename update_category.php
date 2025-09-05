<?php
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    exit(0);
}

function send_json_response($success, $message, $http_code) {
    http_response_code($http_code);
    echo json_encode(["success" => $success, "message" => $message]);
    exit();
}

require_once '../config/db.php';

if (!$db) {
    send_json_response(false, "Database connection failed.", 500);
}

// The frontend sends URLSearchParams, so data is in $_POST
$id = $_POST['id'] ?? null;
$name = isset($_POST['name']) ? trim($_POST['name']) : null;

// Validation
if (empty($id) || $name === null) {
    send_json_response(false, "Category ID and name are required.", 400);
}

if (empty($name)) {
    send_json_response(false, "Category name cannot be empty.", 400);
}

try {
    $query = "UPDATE categories SET name = :name WHERE id = :id";
    $stmt = $db->prepare($query);

    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':id', $id);

    if ($stmt->execute()) {
        send_json_response(true, "Category updated successfully.", 200);
    } else {
        send_json_response(false, "Failed to update category.", 500);
    }
} catch (PDOException $e) {
    send_json_response(false, "Database error: " . $e->getMessage(), 500);
}
?>