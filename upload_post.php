<?php
require_once '../config/db.php';
header("Content-Type: application/json");//response from this script will be in JSON format.

$title = $_POST['title'] ?? '';
$content = $_POST['content'] ?? '';   // inputs
$category_id = $_POST['category_id'] ?? null;
$image_name = null;

if (isset($_FILES['image']) && $_FILES['image']['error'] == 0) {    // checks uploaded without errors
    $target_dir = "../uploads/";
    $image_name = time() . '_' . basename($_FILES["image"]["name"]);
    $target_file = $target_dir . $image_name;
    move_uploaded_file($_FILES["image"]["tmp_name"], $target_file);
}

$stmt = $db->prepare("INSERT INTO posts (title, content, category_id, image) VALUES (?, ?, ?, ?)");
$success = $stmt->execute([$title, $content, $category_id, $image_name]);

echo json_encode(['success' => $success]);
?>
