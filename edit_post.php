<?php
// Set headers for CORS and JSON content type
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

// The frontend sends multipart/form-data, so we use $_POST and $_FILES
if (empty($_POST['post_id']) || empty($_POST['title']) || empty($_POST['content'])) {
    send_json_response(false, "Post ID, title, and content are required.", 400);
}

$post_id = $_POST['post_id'];
$title = trim($_POST['title']);
$content = trim($_POST['content']);
$category_id = !empty($_POST['category_id']) ? $_POST['category_id'] : null;
$image_path = null;

// Handle optional file upload
if (isset($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
    $upload_dir = '../uploads/';
    if (!is_dir($upload_dir)) {
        mkdir($upload_dir, 0755, true);
    }

    $image_name = basename($_FILES['image']['name']);
    $image_ext = strtolower(pathinfo($image_name, PATHINFO_EXTENSION));
    $unique_name = uniqid() . '.' . $image_ext;
    $target_file = $upload_dir . $unique_name;

    $allowed_types = ['jpg', 'jpeg', 'png', 'gif'];
    if (!in_array($image_ext, $allowed_types)) {
        send_json_response(false, "Sorry, only JPG, JPEG, PNG & GIF files are allowed.", 400);
    }

    // Before uploading new image, get old image path to delete it after successful update
    try {
        $stmt_old = $db->prepare("SELECT image FROM posts WHERE id = :id");
        $stmt_old->bindParam(':id', $post_id);
        $stmt_old->execute();
        $old_image = $stmt_old->fetchColumn();
    } catch (PDOException $e) { /* Ignore */ }

    if (move_uploaded_file($_FILES['image']['tmp_name'], $target_file)) {
        $image_path = $unique_name; // Save only the filename to the DB
        // Delete old image if it exists
        if (!empty($old_image) && file_exists($upload_dir . $old_image)) {
            unlink($upload_dir . $old_image);
        }
    } else {
        send_json_response(false, "Sorry, there was an error uploading your file.", 500);
    }
}

$sql_parts = ["title = :title", "content = :content", "category_id = :category_id"];
$params = [':title' => $title, ':content' => $content, ':category_id' => $category_id];

if ($image_path !== null) {
    $sql_parts[] = "image = :image";
    $params[':image'] = $image_path;
}

$query = "UPDATE posts SET " . implode(', ', $sql_parts) . " WHERE id = :post_id";
$params[':post_id'] = $post_id;

try {
    $stmt = $db->prepare($query);
    if ($stmt->execute($params)) {
        if ($stmt->rowCount() > 0) {
            send_json_response(true, "Post updated successfully.", 200);
        } else {
            // This can happen if the user clicks "Update" without making any changes.
            send_json_response(true, "No changes were made to the post.", 200);
        }
    } else {
        send_json_response(false, "Failed to execute update statement.", 500);
    }
} catch (PDOException $e) {
    send_json_response(false, "Database error during update: " . $e->getMessage(), 500);
}
?>