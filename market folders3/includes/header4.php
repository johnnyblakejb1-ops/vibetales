<?php
// Start session
if (session_status() === PHP_SESSION_NONE) session_start();
include 'db_connect.php'; // Database connection

// --- BASE URL DETECTION ---
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || $_SERVER['SERVER_PORT'] == 443 ? "https://" : "http://";
$domainName = $_SERVER['HTTP_HOST'];
$base_url = $protocol . $domainName . "/";

// --- CART COUNT ---
$cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

// --- PAGE TITLE & DESCRIPTION ---
if (!isset($page_title)) $page_title = "ACT 4 Onlinesales";
if (!isset($page_desc)) $page_desc = "Premium products delivered fast & secure in Cameroon.";

// --- OG IMAGE (Default to logo) ---
if (!isset($og_image)) $og_image = $base_url . "assets/img/logo.png";
?>

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?php echo htmlspecialchars($page_title); ?></title>
<meta name="description" content="<?php echo htmlspecialchars($page_desc); ?>">

<!-- Open Graph for social sharing -->
<meta property="og:type" content="website">
<meta property="og:title" content="<?php echo htmlspecialchars($page_title); ?>">
<meta property="og:description" content="<?php echo htmlspecialchars($page_desc); ?>">
<meta property="og:url" content="<?php echo $base_url . ltrim($_SERVER['REQUEST_URI'], '/'); ?>">
<meta property="og:image" content="<?php echo $og_image; ?>">
<meta property="og:image:width" content="600">
<meta property="og:image:height" content="600">

<!-- Bootstrap & FontAwesome -->
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">

<!-- Custom CSS -->
<link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/custom.css">

</head>
<body>
<!-- NAVBAR -->
<nav class="navbar navbar-expand-lg navbar-light sticky-top bg-light shadow-sm">
    <div class="container d-flex align-items-center">
        <a class="navbar-brand" href="<?php echo $base_url; ?>">
            <img src="<?php echo $base_url; ?>assets/img/logo.png" alt="ACT 4 Logo" style="height:50px;">
            ACT 4<span style="color:#d63384">CM</span>
        </a>

        <!-- Mobile toggle -->
        <button class="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-3">
                <li class="nav-item"><a class="nav-link" href="<?php echo $base_url; ?>">Home</a></li>
                <li class="nav-item"><a class="nav-link" href="<?php echo $base_url; ?>#categories">Shop</a></li>
                <li class="nav-item"><a class="nav-link" href="<?php echo $base_url; ?>guide.php">Delivery Guide</a></li>
                <li class="nav-item"><a class="nav-link" href="<?php echo $base_url; ?>contact.php">Contact</a></li>
            </ul>

            <!-- Search -->
            <form action="<?php echo $base_url; ?>search.php" method="GET" class="d-flex me-3">
                <input type="search" name="query" class="form-control me-2" placeholder="Search products..." autocomplete="off">
                <button class="btn btn-outline-secondary"><i class="fas fa-search"></i></button>
            </form>

            <!-- Cart -->
            <a href="<?php echo $base_url; ?>cart.php" class="btn btn-primary rounded-pill px-4">
                <i class="fas fa-shopping-basket me-2"></i> Cart
                <span class="badge bg-white text-primary rounded-pill ms-1"><?php echo $cart_count; ?></span>
            </a>
        </div>
    </div>
</nav>

<!-- Main container starts -->
<div class="container mt-4">