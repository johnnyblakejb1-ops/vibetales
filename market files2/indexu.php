<?php
require 'includes/db_connect.php';
$page_title = "Home";
$base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? "https" : "http")
          . "://" . $_SERVER['HTTP_HOST'] . "/";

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

<style>
/* ================= BLACK & WHITE THEME ================= */
body { background-color: #f5f5f5; color: #111; }

.hero-section { background: #fff; padding: 6rem 0; text-align: center; overflow: hidden; }
.hero-subtitle { color: #666; font-size: 1.1rem; margin-top:1rem; margin-bottom:2rem; }

.moving-text-btn {
    display:inline-block; padding:1rem 2.8rem; border:2px solid #000; border-radius:999px;
    background:#fff; font-size:clamp(1.1rem,3vw,1.8rem); font-weight:800; white-space:nowrap;
    animation: slideText 16s linear infinite alternate; cursor:pointer; text-decoration:none;
}
.moving-text-btn:hover { background:#000; color:#fff; }
.moving-text-btn span { display:inline-block; transition: color 0.6s ease; }
@keyframes slideText { 0% { transform: translateX(-12%); } 100% { transform: translateX(12%); } }

.category-card, .product-card { border-radius:14px; transition: all 0.25s ease; background:#fff; border:1px solid #e0e0e0; text-decoration:none; color:inherit; }
.category-card:hover, .product-card:hover { transform: translateY(-4px); box-shadow:0 12px 30px rgba(0,0,0,0.08); }

.product-card img, .category-card img { border-top-left-radius:14px; border-top-right-radius:14px; }

.btn-outline-dark { border-color:#000; color:#000; font-weight:600; }
.btn-outline-dark:hover { background:#000; color:#fff; }

.btn-view { border:1px solid #000; background:#fff; color:#000; font-weight:600; padding:0.35rem 1.1rem; border-radius:999px; transition:0.2s; }
.btn-view:hover { background:#000; color:#fff; }

.bg-light { background-color:#f1f1f1 !important; }
</style>

<!-- ================= HERO ================= -->
<section class="hero-section">
    <div class="container hero-content">
        <a href="#categories" class="moving-text-btn" id="animatedTextBtn">Quality items At Affordable prices. <br> Receive Anywhere in Cameroon. <br>At The Comfort Of Your Home.</a>
        <p class="hero-subtitle">Quality  products. Reliable $ Instand delivery. Zero stress.<br>Receive At Your Doorsteps.</p>
        <a href="#categories" class="btn btn-outline-dark btn-lg rounded-pill px-5 mt-3">Shop Now</a>
    </div>
</section>

<!-- ================= CATEGORIES ================= -->
<div class="container pb-5">
<section id="categories" class="pt-5 mb-5">
    <h2 class="text-center fw-bold mb-4">Shop by Category</h2>
    <div class="row g-4">
        <?php while ($cat = $cat_stmt->fetch()): ?>
        <div class="col-md-4 col-sm-6">
            <a href="category.php?slug=<?php echo $cat['slug']; ?>" class="category-card">
                <div class="p-4 text-center h-100 d-flex flex-column">
                    <h5 class="fw-bold mb-2"><?php echo htmlspecialchars($cat['name']); ?></h5>
                    <p class="text-muted small flex-grow-1"><?php echo htmlspecialchars(substr($cat['description'], 0, 90)); ?>…</p>
                    <span class="mt-3 fw-semibold">Browse →</span>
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
            $imgFile = trim($prod['image']);
            // FIXED: Show product images without using file_exists()
            $imgPath = !empty($imgFile)
                ? $base_url . "assets/img/" . $imgFile
                : "https://via.placeholder.com/600x600/000000/ffffff?text=ACT4";
        ?>
        <div class="col-lg-3 col-md-4 col-sm-6">
            <div class="card product-card h-100">
                <img src="<?php echo $imgPath; ?>" 
                     class="card-img-top" 
                     alt="<?php echo htmlspecialchars($prod['name']); ?>" 
                     loading="lazy">
                <div class="card-body d-flex flex-column">
                    <h6 class="fw-bold"><?php echo htmlspecialchars($prod['name']); ?></h6>
                    <p class="text-muted small flex-grow-1"><?php echo htmlspecialchars(substr($prod['description'],0,60)); ?>…</p>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="fw-bold"><?php echo number_format($prod['price'],0); ?> XAF</span>
                        <a href="product.php?id=<?php echo $prod['id']; ?>" class="btn-view">View</a>
                    </div>
                </div>
            </div>
        </div>
        <?php endwhile; ?>
    </div>
</section>

<!-- ================= SITE DESCRIPTION ================= -->
<section class="py-5 bg-light rounded-3 mb-5">
    <div class="row align-items-center">
        <div class="col-md-6 mb-4 mb-md-0">
            <img src="<?php echo $base_url; ?>assets/img/fast-delivery.jpg" class="img-fluid rounded shadow" alt="About Our Service">
        </div>
        <div class="col-md-6 ps-md-4">
            <h2 class="fw-bold mb-3">Why Shop With Us?</h2>
            <p class="lead text-muted">We bridge the gap between global markets and Cameroon.</p>
            <p>We specialize in sourcing high-quality products from trusted international retailers. Whether you need the latest electronics, fashion trends, or home appliances, we handle the logistics for you.</p>
            <ul class="list-unstyled mt-3">
                <li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i> <strong>Transparent Pricing:</strong> No hidden fees. You pay for the item + shipping.</li>
                <li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i> <strong>Secure Payments:</strong> Pay via MTN MoMo, Orange Money, or Bank Transfer.</li>
                <li class="mb-2"><i class="fas fa-check-circle text-success me-2"></i> <strong>Doorstep Delivery:</strong> We bring it right to your door.</li>
            </ul>
        </div>
    </div>
</section>

<!-- ================= CUSTOMER REVIEWS ================= -->
<section class="py-5">
    <div class="text-center mb-5">
        <h6 class="text-primary text-uppercase fw-bold ls-2">Testimonials</h6>
        <h2 class="fw-bold">What Our Customers Say</h2>
    </div>
    <div class="row g-4">
        <!-- Review 1 -->
        <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm p-4 text-center">
                <div class="mb-3 text-warning">
                    <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                </div>
                <p class="fst-italic text-muted">"I was skeptical at first, but my laptop arrived from the US in perfect condition. The tracking updates were very helpful."</p>
                <h5 class="fw-bold mt-auto">Ambe T.</h5>
                <small class="text-muted">Douala</small>
            </div>
        </div>
        <!-- Review 2 -->
        <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm p-4 text-center">
                <div class="mb-3 text-warning">
                    <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star-half-alt"></i>
                </div>
                <p class="fst-italic text-muted">"Excellent service. I ordered some baby clothes and they arrived earlier than expected. Will definitely shop again."</p>
                <h5 class="fw-bold mt-auto">Sarah M.</h5>
                <small class="text-muted">Buea</small>
            </div>
        </div>
        <!-- Review 3 -->
        <div class="col-md-4">
            <div class="card h-100 border-0 shadow-sm p-4 text-center">
                <div class="mb-3 text-warning">
                    <i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i><i class="fas fa-star"></i>
                </div>
                <p class="fst-italic text-muted">"The customer support is top-notch. They helped me find a specific spare part for my car that I couldn't find locally."</p>
                <h5 class="fw-bold mt-auto">Jean Paul</h5>
                <small class="text-muted">Yaoundé</small>
            </div>
        </div>
    </div>
</section>

<!-- ================= PAYMENT & DELIVERY BANNER ================= -->
<section class="payment-bar">
    <div class="container text-center">
        <h4 class="fw-bold mb-3">Trusted Payment Methods</h4>
        <p class="text-muted mb-4">We accept MTN MoMo, Orange Money, and Cash on Delivery nationwide.</p>
        <div class="payment-methods mb-4">
            <span class="badge bg-warning text-dark p-2">MTN MoMo</span>
            <span class="badge bg-orange text-white p-2" style="background-color: #ff7900;">Orange Money</span>
            <span class="badge bg-success text-white p-2">Cash on Delivery</span>
        </div>
        <a href="guide.php" class="btn btn-outline-dark btn-sm rounded-pill px-4">
            <i class="fas fa-truck me-2"></i> Read our Delivery Guide
        </a>
    </div>
</section>

</div>

<!-- ================= MOVING BUTTON SCRIPT ================= -->
<script>
document.addEventListener("DOMContentLoaded", () => {
    const btn = document.getElementById("animatedTextBtn");
    const text = btn.innerText;
    btn.innerHTML = "";
    [...text].forEach(char => {
        const span = document.createElement("span");
        span.textContent = char === " " ? "\u00A0" : char;
        btn.appendChild(span);
    });
    const colors = ["#000","#555","#111"];
    let step=0;
    setInterval(()=>{
        btn.querySelectorAll("span").forEach((s,i)=>{
            s.style.color=colors[(step+i)%colors.length];
        });
        step++;
    },500);
});
</script>

<?php include 'includes/footer.php'; ?>