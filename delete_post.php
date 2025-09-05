<?php
require_once '../config/db.php';
header("Content-Type: application/json");

$id = $_POST['id'] ?? null;

if (!$id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Post ID is required.']);
    exit();
}

try {

    $stmt = $db->prepare("SELECT image FROM posts WHERE id = ?");
    $stmt->execute([$id]);
    $image = $stmt->fetchColumn();

    $stmt = $db->prepare("DELETE FROM posts WHERE id = ?");
    $stmt->execute([$id]);

    // If the delete was successful (rowCount > 0), delete the associated image file
    if ($stmt->rowCount() > 0) {
        if ($image && file_exists("../uploads/" . $image)) {
            unlink("../uploads/" . $image);
        }
        echo json_encode(['success' => true, 'message' => 'Post deleted successfully.']);
    } else {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Post not found or already deleted.']);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'A database error occurred.']);
}
?>
