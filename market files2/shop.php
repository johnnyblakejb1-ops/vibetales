<?php
require 'includes/db_connect.php';
 $page_title = "Shop All Fashion";
 $page_desc  = "Browse our complete collection of premium fashion and wear.";

include 'includes/header.php';

/* =========================
   PAGINATION & FILTER
========================= */
 $page = isset($_GET['page']) ? max(1, (int)$_GET['page']) : 1;
 $per_page = 12;
 $offset = ($page - 1) * $per_page;

/* Base query — fashion/wear products only */
 $where = "WHERE c.slug LIKE '%fashion%' 
          OR c.name LIKE '%fashion%' 
          OR c.name LIKE '%wear%' 
          OR c.name LIKE '%clothing%'";

/* Count total */
 $count_sql = "SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id $where";
 $total = $pdo->query($count_sql)->fetchColumn();
if ($total == 0) {
    $where = "";
    $count_sql = "SELECT COUNT(*) FROM products p";
    $total = $pdo->query($count_sql)->fetchColumn();
}
 $total_pages = ceil($total / $per_page);

/* Sort */
 $sort = isset($_GET['sort']) ? $_GET['sort'] : 'newest';
 $order_map = [
    'newest'  => 'p.id DESC',
    'oldest'  => 'p.id ASC',
    'price-asc'  => 'p.price ASC',
    'price-desc' => 'p.price DESC',
    'name'    => 'p.name ASC',
];
 $order_clause = isset($order_map[$sort]) ? $order_map[$sort] : $order_map['newest'];

/* Fetch products */
 $product_sql = "SELECT p.* 
                FROM products p 
                LEFT JOIN categories c ON p.category_id = c.id 
                $where
                ORDER BY $order_clause 
                LIMIT $per_page OFFSET $offset";
 $product_stmt = $pdo->query($product_sql);
?>

<!-- Additional Styles -->
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">

<style>
:root{--gold:#c8a97e;--bg:#0a0a0a;--card:#131313;--border:#1e1e1e;--text:#f5f0eb;--muted:#8a8580}
body{font-family:'Poppins',sans-serif;background:var(--bg);color:var(--text);margin:0;overflow-x:hidden}
a{color:var(--text);text-decoration:none;transition:color .3s}
a:hover{color:var(--gold)}
.navbar,.navbar-light,.navbar-expand-lg{background:#0a0a0a!important;border-bottom:1px solid #1e1e1e!important}
.navbar-brand,.nav-link{color:#f5f0eb!important}
.nav-link:hover,.nav-link.active{color:#c8a97e!important}

/* Page Header */
.shop-header{background:linear-gradient(180deg,#0f0f0f 0%,var(--bg) 100%);padding:5rem 0 2rem;text-align:center;border-bottom:1px solid #1a1a1a}
.shop-header h1{font-family:'Playfair Display',serif;font-size:clamp(2rem,5vw,3.2rem);font-weight:900;margin-bottom:.5rem}
.shop-header p{color:var(--muted);font-size:.95rem}
.shop-tag{display:inline-block;padding:.3rem 1.2rem;border:1px solid rgba(200,169,126,.3);color:var(--gold);font-size:.68rem;font-weight:600;letter-spacing:4px;text-transform:uppercase;border-radius:999px;margin-bottom:1rem}

/* Toolbar */
.toolbar{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;padding:1.5rem 0;border-bottom:1px solid #1a1a1a}
.result-count{color:var(--muted);font-size:.85rem}
.sort-select{background:#131313;border:1px solid #252525;color:var(--text);padding:.5rem 1rem;border-radius:8px;font-size:.82rem;font-family:'Poppins',sans-serif;cursor:pointer;outline:none;transition:border-color .3s}
.sort-select:focus{border-color:var(--gold)}

/* Product Grid */
.product-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1.5rem;padding:2rem 0}
@media(max-width:992px){.product-grid{grid-template-columns:repeat(3,1fr)}}
@media(max-width:768px){.product-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:480px){.product-grid{grid-template-columns:repeat(2,1fr);gap:.8rem}}

.prod-card{background:var(--card);border:1px solid var(--border);border-radius:10px;overflow:hidden;transition:all .4s}
.prod-card:hover{transform:translateY(-6px);border-color:#2a2a2a;box-shadow:0 20px 50px rgba(0,0,0,.4)}
.prod-img-wrap{position:relative;overflow:hidden;aspect-ratio:3/4;background:#0e0e0e}
.prod-img-wrap img{width:100%;height:100%;object-fit:cover;transition:transform .7s}
.prod-card:hover .prod-img-wrap img{transform:scale(1.08)}
.prod-img-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(10,10,10,.7) 0%,transparent 50%);opacity:0;transition:opacity .4s;display:flex;align-items:flex-end;justify-content:center;padding-bottom:1.2rem}
.prod-card:hover .prod-img-overlay{opacity:1}
.prod-quick-btn{padding:.55rem 1.6rem;background:rgba(200,169,126,.9);color:#0a0a0a;font-size:.72rem;font-weight:700;letter-spacing:2px;text-transform:uppercase;border-radius:999px;transform:translateY(10px);transition:all .4s}
.prod-card:hover .prod-quick-btn{transform:translateY(0)}
.prod-quick-btn:hover{background:var(--gold)}
.prod-info{padding:1rem 1rem 1.2rem}
.prod-name{font-size:.85rem;font-weight:600;color:#e8e0d8;margin-bottom:.4rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.prod-price{font-family:'Playfair Display',serif;font-size:1.05rem;font-weight:700;color:var(--gold)}

/* Empty State */
.empty-state{text-align:center;padding:5rem 1rem}
.empty-state i{font-size:3rem;color:#252525;margin-bottom:1rem}
.empty-state h3{font-family:'Playfair Display',serif;color:#3a3a3a;margin-bottom:.5rem}
.empty-state p{color:#555;font-size:.9rem}

/* Pagination */
.pagination-wrap{display:flex;justify-content:center;align-items:center;gap:.5rem;padding:2rem 0 4rem}
.page-btn{display:flex;align-items:center;justify-content:center;width:40px;height:40px;background:var(--card);border:1px solid var(--border);color:var(--muted);font-size:.85rem;font-weight:600;border-radius:8px;transition:all .3s;cursor:pointer}
.page-btn:hover{border-color:var(--gold);color:var(--gold)}
.page-btn.active{background:var(--gold);border-color:var(--gold);color:#0a0a0a}
.page-btn.disabled{opacity:.3;pointer-events:none}
.page-arrow{width:auto;padding:0 1rem;font-size:.75rem;letter-spacing:1px;text-transform:uppercase}

/* Reveal */
.reveal{opacity:0;transform:translateY(25px);transition:opacity .6s ease,transform .6s ease}
.reveal.visible{opacity:1;transform:translateY(0)}

/* Back to Top */
#backTop{position:fixed;bottom:2rem;right:2rem;width:44px;height:44px;background:var(--gold);color:#0a0a0a;border:none;border-radius:50%;font-size:1rem;cursor:pointer;opacity:0;transform:translateY(10px);transition:all .4s;z-index:999;box-shadow:0 4px 15px rgba(200,169,126,.3)}
#backTop.show{opacity:1;transform:translateY(0)}
#backTop:hover{background:#e2cdb0;transform:translateY(-3px)}
</style>

<!-- ===================== SHOP HEADER ===================== -->
<section class="shop-header">
    <div class="container">
        <span class="shop-tag">Full Collection</span>
        <h1>Shop All Fashion</h1>
        <p><?= number_format($total) ?> styles available — curated just for you</p>
    </div>
</section>

<div class="container">
    <!-- Toolbar -->
    <div class="toolbar">
        <p class="result-count">
            Showing <?= $offset + 1 ?>–<?= min($offset + $per_page, $total) ?> of <?= number_format($total) ?> products
        </p>
        <form method="GET" action="" style="display:flex;align-items:center;gap:.5rem">
            <label for="sort" style="color:var(--muted);font-size:.82rem;white-space:nowrap">Sort by:</label>
            <select name="sort" id="sort" class="sort-select" onchange="this.form.submit()">
                <option value="newest" <?= $sort==='newest'?'selected':'' ?>>Newest First</option>
                <option value="oldest" <?= $sort==='oldest'?'selected':'' ?>>Oldest First</option>
                <option value="price-asc" <?= $sort==='price-asc'?'selected':'' ?>>Price: Low → High</option>
                <option value="price-desc" <?= $sort==='price-desc'?'selected':'' ?>>Price: High → Low</option>
                <option value="name" <?= $sort==='name'?'selected':'' ?>>Name A–Z</option>
            </select>
        </form>
    </div>

    <!-- Product Grid -->
    <?php if($product_stmt->rowCount() > 0): ?>
    <div class="product-grid">
        <?php while($prod = $product_stmt->fetch()):
            $imgPath = !empty($prod['image'])
                ? $base_url."assets/img/".$prod['image']
                : "https://picsum.photos/seed/fash".rand(1,999)."/600/800";
        ?>
        <div class="prod-card reveal">
            <div class="prod-img-wrap">
                <img src="<?= $imgPath ?>" alt="<?= htmlspecialchars($prod['name']) ?>" loading="lazy">
                <div class="prod-img-overlay">
                    <a href="/product/<?= urlencode($prod['slug']) ?>" class="prod-quick-btn">View Details</a>
                </div>
            </div>
            <div class="prod-info">
                <p class="prod-name"><?= htmlspecialchars($prod['name']) ?></p>
                <p class="prod-price"><?= number_format($prod['price'],0) ?> XAF</p>
            </div>
        </div>
        <?php endwhile; ?>
    </div>

    <!-- Pagination -->
    <?php if($total_pages > 1): ?>
    <div class="pagination-wrap">
        <?php if($page > 1): ?>
        <a href="?page=<?= $page-1 ?>&sort=<?= $sort ?>" class="page-btn page-arrow">
            <i class="fas fa-chevron-left me-1"></i> Prev
        </a>
        <?php else: ?>
        <span class="page-btn page-arrow disabled"><i class="fas fa-chevron-left me-1"></i> Prev</span>
        <?php endif; ?>

        <?php
        /* Show smart page range */
        $start = max(1, $page - 2);
        $end = min($total_pages, $page + 2);
        if($start > 1){ echo '<span class="page-btn">1</span>'; if($start > 2) echo '<span style="color:#555;padding:0 .3rem">…</span>'; }
        for($i = $start; $i <= $end; $i++):
            $active = $i === $page ? 'active' : '';
        ?>
        <a href="?page=<?= $i ?>&sort=<?= $sort ?>" class="page-btn <?= $active ?>"><?= $i ?></a>
        <?php endfor; ?>
        <?php if($end < $total_pages){ if($end < $total_pages - 1) echo '<span style="color:#555;padding:0 .3rem">…</span>'; echo '<a href="?page='.$total_pages.'&sort='.$sort.'" class="page-btn">'.$total_pages.'</a>'; } ?>

        <?php if($page < $total_pages): ?>
        <a href="?page=<?= $page+1 ?>&sort=<?= $sort ?>" class="page-btn page-arrow">
            Next <i class="fas fa-chevron-right ms-1"></i>
        </a>
        <?php else: ?>
        <span class="page-btn page-arrow disabled">Next <i class="fas fa-chevron-right ms-1"></i></span>
        <?php endif; ?>
    </div>
    <?php endif; ?>

    <?php else: ?>
    <!-- Empty State -->
    <div class="empty-state">
        <i class="fas fa-shirt"></i>
        <h3>No Products Yet</h3>
        <p>We're curating our collection. Check back soon for new arrivals.</p>
        <a href="/" class="page-btn page-arrow" style="display:inline-flex;margin-top:1.5rem">
            <i class="fas fa-arrow-left me-2"></i> Back Home
        </a>
    </div>
    <?php endif; ?>
</div>

<!-- Back to Top -->
<button id="backTop"><i class="fas fa-chevron-up"></i></button>

<script>
/* Scroll Reveal */
(function(){
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver((entries) => {
        entries.forEach((e,i) => {
            if(e.isIntersecting){
                setTimeout(() => e.target.classList.add('visible'), i * 60);
                obs.unobserve(e.target);
            }
        });
    }, { threshold: 0.05 });
    els.forEach(el => obs.observe(el));
})();

/* Back to Top */
(function(){
    const btn = document.getElementById('backTop');
    window.addEventListener('scroll', () => btn.classList.toggle('show', window.scrollY > 400));
    btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
})();
</script>

<?php include 'includes/footer.php'; ?>