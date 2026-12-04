<?php
require 'includes/db_connect.php';

 $query = $_GET['q'] ?? '';

// SECURITY: Only allow letters, numbers, and spaces (prevent SQL injection hack attempt)
 $query = preg_replace('/[^a-zA-Z0-9\s]/', '', $query);

 $results = [];

if (strlen($query) > 2) { // Only search if user types at least 3 letters
    
    // 1. Search Categories
    $cat_sql = "SELECT 'category' as type, id, slug, name FROM categories WHERE name LIKE ? LIMIT 5";
    $cat_stmt = $pdo->prepare($cat_sql);
    $cat_stmt->execute(["%$query%"]);
    while ($row = $cat_stmt->fetch()) {
        $results[] = $row;
    }

    // 2. Search Products
    $prod_sql = "SELECT 'product' as type, id, slug, name, image FROM products WHERE name LIKE ? LIMIT 5";
    $prod_stmt = $pdo->prepare($prod_sql);
    $prod_stmt->execute(["%$query%"]);
    while ($row = $prod_stmt->fetch()) {
        $results[] = $row;
    }
}

// Return Data as JSON for JavaScript to read
header('Content-Type: application/json');
echo json_encode($results);
?>