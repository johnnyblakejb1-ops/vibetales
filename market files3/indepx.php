<?php
require 'includes/db_connect.php';
 $page_title = "Home";
include 'includes/header.php';

/* =========================
   FETCH DATA
========================= */

// Main categories
 $cat_sql = "SELECT * FROM categories WHERE parent_id IS NULL ORDER BY name ASC";
 $cat_stmt = $pdo->query($cat_sql);

// Latest products
 $product_sql = "SELECT p.*, c.slug AS cat_slug 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                ORDER BY p.id DESC 
                LIMIT 8";
 $product_stmt = $pdo->query($product_sql);
?>

<!-- ================= HERO ================= -->
<section class="hero-section text-center">
    <div class="container hero-content">
        <!-- ADDED: Inline style to force Dark color -->
        <h1 class="hero-title" style="color: #212529 !important;">
            Buy Anything.<br>
            Receive Anywhere in Cameroon.
        </h1>
        
        <!-- ADDED: Inline style to force Muted Grey color -->
        <p class="hero-subtitle" style="color: #6c757d !important;">
            Premium products. Reliable delivery. Zero stress.
        </p>
        
        <!-- ADDED: Inline style to force Black button background -->
        <a href="#categories" class="btn btn-lg rounded-pill px-5" style="background-color: #212529; color: #fff; border: none;">
            Shop Now
        </a>
    </div>
</section>

<div class="container pb-5">

<!-- ================= CATEGORIES ================= -->
<section id="categories" class="pt-5 mb-5">
    <h2 class="text-center fw-bold mb-4">Shop by Category</h2>

    <div class="row g-4">
        <?php while ($cat = $cat_stmt->fetch()): ?>
        <div class="col-md-4 col-sm-6">
            <a href="category.php?slug=<?php echo $cat['slug']; ?>" class="category-card text-decoration-none">
                <div class="p-4 text-center h-100 d-flex flex-column border rounded bg-white shadow-sm">
                    <h5 class="fw-bold mb-2 text-dark">
                        <?php echo htmlspecialchars($cat['name']); ?>
                    </h5>
                    <p class="text-muted small flex-grow-1">
                        <?php echo htmlspecialchars(substr($cat['description'], 0, 90)); ?>…
                    </p>
                    <span class="mt-3 fw-semibold text-dark">
                        Browse →
                    </span>
                </div>
            </a>
        </div>
        <?php endwhile; ?>
    </div>
</section>

<!-- ================= PRODUCTS ================= -->
<section id="products" class="pt-5 mb-5">
    <h2 class="text-center fw-bold mb-4">Latest Products</h2>

    <div class="row g-4">
        <?php while ($prod = $product_stmt->fetch()): 

            // Safe image handling
            $imgFile = trim($prod['image']);
            $imgPath = (!empty($imgFile) && file_exists(__DIR__."/assets/img/".$imgFile))
                ? $base_url."assets/img/".$imgFile
                : "https://via.placeholder.com/600x600/000000/ffffff?text=ACT4";

        ?>
        <div class="col-lg-3 col-md-4 col-sm-6">
            <div class="card product-card h-100">

                <img src="<?php echo $imgPath; ?>"
                     class="card-img-top"
                     alt="<?php echo htmlspecialchars($prod['name']); ?>"
                     loading="lazy">

                <div class="card-body d-flex flex-column">
                    <h6 class="fw-bold text-dark">
                        <?php echo htmlspecialchars($prod['name']); ?>
                    </h6>

                    <p class="text-muted small flex-grow-1">
                        <?php echo htmlspecialchars(substr($prod['description'], 0, 60)); ?>…
                    </p>

                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="fw-bold text-dark">
                            <?php echo number_format($prod['price'], 0); ?> XAF
                        </span>
                        <a href="product.php?id=<?php echo $prod['id']; ?>"
                           class="btn btn-sm btn-dark rounded-pill px-3">
                            View
                        </a>
                    </div>
                </div>

            </div>
        </div>
        <?php endwhile; ?>
    </div>
</section>

<!-- ================= INFO ================= -->
<section class="py-5 bg-light rounded-4 mb-5">
    <div class="row align-items-center">
        <div class="col-md-6">
            <img src="https://via.placeholder.com/700x450/000000/ffffff?text=Fast+Delivery"
                 class="img-fluid rounded shadow">
        </div>
        <div class="col-md-6 ps-md-4">
            <h2 class="fw-bold">Why ACT4?</h2>
            <p class="text-muted">
                We bring quality products to your doorstep — anywhere in Cameroon.
            </p>
            <ul class="list-unstyled">
                <li>✔ Transparent pricing</li>
                <li>✔ Secure payments</li>
                <li>✔ Doorstep delivery</li>
            </ul>
        </div>
    </div>
</section>

</div>

<?php include 'includes/footer.php'; ?>