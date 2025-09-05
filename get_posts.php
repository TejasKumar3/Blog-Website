<?php
require_once '../config/db.php';
header("Content-Type: application/json");

if (isset($_GET['id'])) {
    // Fetch a single post
    $id = $_GET['id'];
    $stmt = $db->prepare("SELECT p.*, c.name as category_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?");
    $stmt->execute([$id]);
    $post = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode($post);
} else {
    // Fetch all posts
    $stmt = $db->query("SELECT p.*, c.name as category_name FROM posts p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC");
    $posts = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($posts);
}
?>
