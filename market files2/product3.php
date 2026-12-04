<?php
require 'includes/db_connect.php';

/* -----------------------------
   1. HANDLE OLD ID URL (301 REDIRECT)
------------------------------ */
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

/* -----------------------------
   2. HANDLE SLUG URL
------------------------------ */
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

/* -----------------------------
   3. FETCH PRODUCT BY SLUG
------------------------------ */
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

/* -----------------------------
   4. PAGE META
------------------------------ */
$page_title = $product['name'] . " | MyShop";
$page_desc  = substr(strip_tags($product['description']), 0, 160);
$page_image = "assets/img/" . $product['image'];
$canonical  = "https://cameroononlinesales.is-great.net/product/" . $product['slug'];

/* -----------------------------
   5. SCHEMA MARKUP
------------------------------ */
$schema_script = '
<script type="application/ld+json">
{
  "@context": "https://schema.org/",
  "@type": "Product",
  "name": "' . addslashes($product['name']) . '",
  "image": "' . $canonical . '",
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

<!-- CANONICAL TAG -->
<link rel="canonical" href="<?php echo $canonical; ?>">

<div class="container py-5">
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="/">Home</a></li>
            <li class="breadcrumb-item active"><?php echo htmlspecialchars($product['name']); ?></li>
        </ol>
    </nav>

    <div class="row align-items-center">
        <div class="col-md-6 mb-4">
            <img src="<?php echo $page_image; ?>"
                 class="img-fluid rounded shadow-sm"
                 alt="<?php echo htmlspecialchars($product['name']); ?>">
        </div>

        <div class="col-md-6">
            <h1 class="display-5 fw-bold"><?php echo htmlspecialchars($product['name']); ?></h1>
            <h2 class="text-primary mb-4">
                <?php echo number_format($product['price'], 0, ',', ' '); ?> XAF
            </h2>

            <p class="lead"><?php echo nl2br(htmlspecialchars($product['description'])); ?></p>

            <div class="d-grid gap-2 col-md-8 mt-4">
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