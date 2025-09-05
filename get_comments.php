<?php
require_once '../config/db.php';
header("Content-Type: application/json"); //response will be in JSON format.

$post_id = $_GET['post_id'] ?? null;

if (!$post_id) {
    http_response_code(400);
    echo json_encode([]);
    exit();
}

$stmt = $db->prepare("SELECT * FROM comments WHERE post_id = ? ORDER BY created_at DESC");
$stmt->execute([$post_id]);
$comments = $stmt->fetchAll(PDO::FETCH_ASSOC);

echo json_encode($comments);
?>
