<?php
// C:/xampp/htdocs/backend-blog/api/categories.php
require_once '../config/db.php';
$stmt = $db->query("SELECT * FROM categories ");
$categories = $stmt->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($categories);
?>
