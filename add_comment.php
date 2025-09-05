<?php
// Set headers for CORS 
header("Access-Control-Allow-Origin: http://localhost:3000"); // Your React app runs on port 3000
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Function to send a JSON error response and exit
function send_json_response($success, $message, $http_code, $data = null) {
    http_response_code($http_code);
    $response = ["success" => $success, "message" => $message];
    if ($data) {
        $response['comment'] = $data;
    }
    echo json_encode($response);
    exit();
}

require_once '../config/db.php';

if (!$db) {
    send_json_response(false, "Database connection failed.", 500);
}

// Get the POST data. Since the frontend is sending URLSearchParams,
$data = [];
if (!empty($_POST)) {
    $data = $_POST;
} else {
    $raw_post_data = file_get_contents('php://input');
    if ($raw_post_data) {
        parse_str($raw_post_data, $data);
    }
}

// Validation
$post_id = $data['post_id'] ?? null; //If $data['post_id'] exists and is not null -> assign it to $post_id.
$author = $data['author'] ?? null;
$content = $data['content'] ?? null;

if (empty($post_id) || empty($author) || empty($content)) {
    send_json_response(false, "Post ID, author, and content are required.", 400);
}

try {
    $query = "INSERT INTO comments (post_id, author, content) VALUES (:post_id, :author, :content)";
    $stmt = $db->prepare($query);

    $stmt->bindParam(':post_id', $post_id);
    $stmt->bindParam(':author', trim($author));
    $stmt->bindParam(':content', trim($content));

    if ($stmt->execute()) {
        $last_id = $db->lastInsertId();
        $stmt = $db->prepare("SELECT * FROM comments WHERE id = :id");
        $stmt->bindParam(':id', $last_id);
        $stmt->execute();
        $new_comment = $stmt->fetch(PDO::FETCH_ASSOC);

        send_json_response(true, "Comment added successfully.", 201, $new_comment);
    } else {
        send_json_response(false, "Unable to add comment.", 503);
    }

} catch (PDOException $e) {
    send_json_response(false, "A database error occurred: " . $e->getMessage(), 500);
}
?>