<?php
require 'includes/db_connect.php';

// -----------------------------
// Handle old ID redirect
// -----------------------------
if (isset($_GET['id']) && !isset($_GET['slug'])) {
    $id = (int)$_GET['id'];
    $stmt = $pdo->prepare("SELECT slug FROM products WHERE id = :id LIMIT 1");
    $stmt->execute(['id' => $id]);
    $row = $stmt->fetch();

    if ($row && !empty($row['slug'])) {
        header("Location: /product/" . $row['slug'], true, 301);
        exit;
    } else {
        echo "<div class='container py-5 text-center'>
                <h1>404 - Product Not Found</h1>
                <a href='/' class='btn btn-primary'>Go Home</a>
              </div>";
        include 'includes/footer.php';
        exit;
    }
}

// -----------------------------
// Get product by slug
// -----------------------------
$slug = $_GET['slug'] ?? null;

if (!$slug) {
    echo "<div class='container py-5 text-center'>
            <h1>Error</h1>
            <p>No product specified.</p>
            <a href='/' class='btn btn-primary'>Go Home</a>
          </div>";
    include 'includes/footer.php';
    exit;
}

$stmt = $pdo->prepare("SELECT * FROM products WHERE slug = :slug LIMIT 1");
$stmt->execute(['slug' => $slug]);
$product = $stmt->fetch();

if (!$product) {
    echo "<div class='container py-5 text-center'>
            <h1>404 - Product Not Found</h1>
            <a href='/' class='btn btn-primary'>Go Home</a>
          </div>";
    include 'includes/footer.php';
    exit;
}

// -----------------------------
// Page meta
// -----------------------------
$page_title = $product['name'] . " | MyShop";
$page_desc  = substr(strip_tags($product['description']), 0, 160);
$base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
$base_url .= $_SERVER['HTTP_HOST'] . "/";
$page_image = $base_url . "assets/img/" . $product['image'];
$canonical  = $base_url . "product/" . $product['slug'];

// Schema
$schema_script = '
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "' . addslashes($product['name']) . '",
  "image": "' . $page_image . '",
  "description": "' . addslashes($page_desc) . '",
  "offers": {
    "@type": "Offer",
    "url": "' . $canonical . '",
    "priceCurrency": "XAF",
    "price": "' . $product['price'] . '",
    "availability": "https://schema.org/InStock"
  }
}
</script>
';

include 'includes/header.php';
echo $schema_script;
?>

<!-- Canonical -->
<link rel="canonical" href="<?php echo $canonical; ?>">

<div class="container py-5">
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="/">Home</a></li>
            <li class="breadcrumb-item active"><?php echo htmlspecialchars($product['name']); ?></li>
        </ol>
    </nav>

    <div class="row align-items-start">
        <!-- LEFT: PRODUCT IMAGE -->
        <div class="col-md-6 mb-4">
            <img src="<?php echo $page_image; ?>"
                 class="img-fluid rounded shadow-sm"
                 alt="<?php echo htmlspecialchars($product['name']); ?>"
                 onerror="this.src='https://via.placeholder.com/600x400?text=Image+Not+Found';">
        </div>

        <!-- RIGHT: PRODUCT DETAILS -->
        <div class="col-md-6">
            <h1 class="display-5 fw-bold"><?php echo htmlspecialchars($product['name']); ?></h1>
            <h2 class="text-dark mb-3">
                <?php echo number_format($product['price'], 0, ',', ' '); ?> XAF
            </h2>

            <!-- FULL DESCRIPTION -->
            <div class="mb-4">
                <h5 class="fw-bold">Product Description</h5>
                <p class="text-muted">
                    <?php 
                    if (!empty($product['description'])) {
                        echo nl2br(htmlspecialchars($product['description']));
                    } else {
                        echo "Description not available.";
                    }
                    ?>
                </p>
            </div>

            <!-- ADD TO CART -->
            <div class="d-grid gap-2 col-md-8 mt-3">
                <a href="cart.php?action=add&id=<?php echo $product['id']; ?>"
                   class="btn btn-dark btn-lg">
                    Add to Cart
                </a>

                <a href="/" class="btn btn-outline-secondary">
                    Continue Shopping
                </a>
            </div>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>