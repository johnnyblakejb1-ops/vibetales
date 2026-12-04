<?php
// api/get_cart_count.php
session_start();
require '../includes/db_connect.php';

 $count = isset($_SESSION['cart']) && is_array($_SESSION['cart']) ? array_sum($_SESSION['cart']) : 0;

// Return JSON
header('Content-Type: application/json');
echo json_encode(['count' => $count]);
?>