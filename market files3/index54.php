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
/* ================= BASE THEME ================= */
body { background-color: #fff1f4; color: #111; }

/* ================= HERO ================= */
.hero-section { background:#fff; padding:6rem 0; text-align:center; }

/* ================= ANIMATED BUTTON (UPGRADED) ================= */
.moving-text-btn {
    position: relative;
    display: inline-block;
    padding: 1.1rem 3.4rem;
    border-radius: 999px;
    background: linear-gradient(135deg, #fff6f8, #fde9ee);
    border: 2px solid #e3a9b4;
    box-shadow:
        0 10px 25px rgba(227,169,180,0.35),
        inset 0 0 0 1px rgba(255,255,255,0.6);
    font-size: clamp(1.05rem, 3vw, 1.6rem);
    font-weight: 700;
    cursor: pointer;
    text-decoration: none;
    overflow: hidden;
    white-space: nowrap;
}

/* fade edges */
.moving-text-btn::before,
.moving-text-btn::after {
    content:"";
    position:absolute;
    top:0;
    width:55px;
    height:100%;
    z-index:2;
    pointer-events:none;
}

.moving-text-btn::before {
    left:0;
    background:linear-gradient(to right, #fff6f8 40%, transparent);
}

.moving-text-btn::after {
    right:0;
    background:linear-gradient(to left, #fde9ee 40%, transparent);
}

.moving-track {
    display:inline-flex;
    width:max-content;
    animation:scrollLeft 16s linear infinite;
    color:#5a2a33;
}

.moving-text {
    padding-right:3.2rem;
    white-space:nowrap;
}

/* animations */
@keyframes scrollLeft {
    from { transform: translateX(-50%); }
    to   { transform: translateX(0); }
}

@keyframes scrollRight {
    from { transform: translateX(0); }
    to   { transform: translateX(-50%); }
}

/* ================= CARDS ================= */
.category-card, .product-card {
    border-radius:14px;
    background:#fff;
    border:1px solid #e0e0e0;
    transition:0.25s;
    text-decoration:none;
    color:inherit;
}

.category-card:hover,
.product-card:hover {
    transform:translateY(-4px);
    box-shadow:0 12px 30px rgba(0,0,0,0.08);
}

.btn-view {
    border:1px solid #000;
    background:#fff;
    color:#000;
    font-weight:600;
    padding:0.35rem 1.1rem;
    border-radius:999px;
}
.btn-view:hover { background:#000; color:#fff; }

.bg-light { background:#f6e9ed !important; }
</style>

<!-- ================= HERO ================= -->
<section class="hero-section">
    <div class="container hero-content">

        <a href="#categories" class="moving-text-btn">
            <div class="moving-track" id="movingTrack">
                <span class="moving-text">
                    Quality items At Affordable prices • Receive Anywhere in Cameroon • At The Comfort Of Your Home
                </span>
                <span class="moving-text">
                    Quality items At Affordable prices • Receive Anywhere in Cameroon 🇨🇲 • At The Comfort Of Your Home
                </span>
            </div>
        </a>

        <p class="hero-subtitle mx-auto">
            ACT4 most reliable delivery service for your national orders. Fast, Secure, and Affordable.
        </p>

       <p class="hero-subtitle mt-4">
            Quality products & Instant delivery. Zero stress.<br>
            Receive At Your Doorsteps.
        </p>

        <a href="#categories" class="btn btn-outline-dark btn-lg rounded-pill px-5 mt-3">
            Shop Now
        </a>
    </div>
</section>

<!-- ================= CATEGORIES ================= -->
<div class="container pb-5">
<section id="categories" class="pt-5 mb-5">
    <h2 class="text-center fw-bold mb-4">Shop by Category</h2>
    <div class="row g-4">
        <?php while ($cat = $cat_stmt->fetch()): ?>
        <div class="col-md-4 col-sm-6">
            <a href="category.php?slug=<?php echo $cat['slug']; ?>" class="category-card p-4 text-center h-100 d-flex flex-column">
                <h5 class="fw-bold mb-2"><?php echo htmlspecialchars($cat['name']); ?></h5>
                <p class="text-muted small flex-grow-1">
                    <?php echo htmlspecialchars(substr($cat['description'], 0, 90)); ?>…
                </p>
                <span class="mt-3 fw-semibold">Browse →</span>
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
            $imgPath = !empty($prod['image'])
                ? $base_url."assets/img/".$prod['image']
                : "https://via.placeholder.com/600x600?text=ACT4";
        ?>
        <div class="col-lg-3 col-md-4 col-sm-6">
            <div class="card product-card h-100">
                <img src="<?php echo $imgPath; ?>" class="card-img-top" loading="lazy">
                <div class="card-body d-flex flex-column">
                    <h6 class="fw-bold"><?php echo htmlspecialchars($prod['name']); ?></h6>
                    <p class="text-muted small flex-grow-1">
                        <?php echo htmlspecialchars(substr($prod['description'],0,60)); ?>…
                    </p>
                    <div class="d-flex justify-content-between align-items-center mt-auto">
                        <span class="fw-bold"><?php echo number_format($prod['price'],0); ?> XAF</span>
                        <a href="/product/<?php echo urlencode($prod['slug']); ?>" class="btn-view">
    View
</a>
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

<!-- ================= SCRIPT ================= -->
<script>
document.addEventListener("DOMContentLoaded", () => {
    const track = document.getElementById("movingTrack");
    const colors = ["#5a2a33", "#7a3e4a", "#9a4d5f", "#4a2f35"];
    let i = 0;
    let left = true;

    track.addEventListener("animationiteration", () => {
        i = (i + 1) % colors.length;
        track.style.color = colors[i];
        left = !left;
        track.style.animation = left
            ? "scrollLeft 16s linear infinite"
            : "scrollRight 16s linear infinite";
    });
});
</script>

<?php include 'includes/footer.php'; ?>