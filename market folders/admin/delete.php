<?php
require '../includes/db_connect.php';

// Check if ID is in URL
if (isset($_GET['id'])) {
    $id = $_GET['id'];

    // Optional: You could delete the image file here too
    // $sql_img = "SELECT image FROM products WHERE id = ?";
    // $stmt_img = $pdo->prepare($sql_img);
    // $stmt_img->execute([$id]);
    // $img = $stmt_img->fetchColumn();
    // unlink("../assets/img/" . $img); 

    // Delete the product row
    $sql = "DELETE FROM products WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$id]);
}

// Redirect back to dashboard
header("Location: index.php");
exit;