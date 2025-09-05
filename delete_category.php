<?php
header("Access-Control-Allow-Origin: http://localhost:3000");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {  // checks if the incoming request is one of these pre-flight OPTIONS requests.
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

// validation
if (empty($id)) {
    send_json_response(false, "Category ID is required.", 400);
}

try {
    $query = "DELETE FROM categories WHERE id = :id";
    $stmt = $db->prepare($query); //prepares the SQL query
    $stmt->bindParam(':id', $id);

    if ($stmt->execute() && $stmt->rowCount() > 0) {
        send_json_response(true, "Category deleted successfully.", 200);
    } else {
        send_json_response(false, "Category not found or could not be deleted.", 404);
    }
} catch (PDOException $e) {
    send_json_response(false, "Database error: Could not delete category. It might be in use by some posts.", 500);
}
?>