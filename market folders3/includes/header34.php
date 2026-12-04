<?php
// Session is started in db_connect.php
include 'db_connect.php'; // <--- FIX: This line was missing. It connects to the database.

// --- START AUTOMATIC URL DETECTION ---
 $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $domainName = $_SERVER['HTTP_HOST'];
 $base_url = $protocol . $domainName . "/";
// ------------------------------------

// Calculate cart count for navbar
 $cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

// Set a default title if one isn't set on page
if (!isset($page_title)) {
    $page_title = 'MyShop';
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?php echo htmlspecialchars($page_title); ?></title>

    <!-- Bootstrap -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">

    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">

    <!-- Custom CSS -->
    <link rel="stylesheet" href="<?php echo $base_url; ?>assets/css/custom.css">

   <!-- Open Graph Meta Tags for WhatsApp/Telegram/Facebook -->
<meta property="og:type" content="website">

<!-- Dynamic Title (Uses $page_title defined in your pages) -->
<meta property="og:title" content="<?php echo htmlspecialchars($page_title ?? 'MyShop'); ?>">

<!-- Dynamic Description (Uses $page_desc defined in your pages) -->
<meta property="og:description" content="<?php echo htmlspecialchars($page_desc ?? 'Premium products. Reliable delivery. Zero stress.'); ?>">

<!-- Dynamic URL -->
<meta property="og:url" content="<?php echo "https://" . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI']; ?>">

<!-- Logic for Image: Use Product Image if set, otherwise use Default Logo -->
<?php 
// 1. Define the Base URL
 $base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? "https" : "http") . "://" . $_SERVER['HTTP_HOST'] . "/";

// 2. Check if a specific OG image is set (for product pages)
if (isset($og_image)) {
    $share_image = $og_image;
} else {
    // 3. Default to your main logo for Home and Category pages
    $share_image = $base_url . "assets/img/logo.jpg"; 
}
?>
<meta property="og:image" content="<?php echo $share_image; ?>">
<meta property="og:image:width" content="600">
<meta property="og:image:height" content="600">
</head>
<body>

<nav class="navbar navbar-expand-lg navbar-light sticky-top">
    <div class="container d-flex align-items-center">
    
        <!-- Navbar Brand -->
        <!-- FIX: Replaced text with your logo image -->
         <a class="navbar-brand d-none d-lg-block" href="/index.php">Act 4<span style="color:#d63384">CM</span></a>
    <!-- Mobile Brand -->
    <a class="navbar-brand d-lg-none" href="/index.php">Act 4<span style="color:#d63384">CM</span></a>

        <!-- PROFILE SECTION -->
        <div class="navbar-profile">
            <a href="/about-me.php">
                <img src="<?php echo $base_url; ?>assets/img/owner.jpg" 
                     style="width: 70px; height: 70px; border-radius: 50%; object-fit: cover; border: 2px solid #333; vertical-align: middle;" 
                     alt="Owner Profile">
            </a>
            <a href="/about-me.php" class="about-link d-none d-md-block">About Me</a>
        </div>

        <!-- Mobile Toggle Button -->
        <button class="navbar-toggler ms-auto" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span class="navbar-toggler-icon"></span>
        </button>
    
        <!-- Navbar Links -->
        <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav me-auto mb-2 mb-lg-0 ms-3">
                <li class="nav-item"><a class="nav-link" href="/index.php">Home</a></li>
                <li class="nav-item"><a class="nav-link" href="/index.php#categories">Shop</a></li>
                <li class="nav-item"><a class="nav-link" href="/guide.php">Delivery Guide</a></li>
                <li class="nav-item"><a class="nav-link" href="/contact.php">Contact</a></li>
            </ul>
      
            <!-- SEARCH WRAPPER -->
            <form action="/search.php" method="GET" class="d-flex me-auto mb-2 mb-lg-0 search-wrapper">
                <div class="input-group">
                    <input class="form-control" type="search" name="query" placeholder="Search products..." aria-label="Search" id="search-input" autocomplete="off">
                    <button class="btn btn-outline-secondary" type="submit"><i class="fas fa-search"></i></button>
                </div>
                <div id="search-results"></div>
            </form>

            <!-- CART LINK -->
            <div class="d-flex align-items-center ms-2">
                <a href="/cart.php" class="btn btn-primary rounded-pill px-4">
                    <i class="fas fa-shopping-basket me-2"></i> Cart <span class="badge bg-white text-primary ms-1 rounded-pill"><?php echo $cart_count; ?></span>
                </a>
            </div>
        </div>
    </div>
</nav>

<!-- Main Container -->
<div>