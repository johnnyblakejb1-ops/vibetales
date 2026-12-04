<?php
require 'includes/db_connect.php';

/* =========================================================
   ACT4 — CATEGORY PAGE (Fixed Edition)
   Fixes: 404 routing, $p['id'] → $row['id'], clean URL → query param
   ========================================================= */

/* ---- 1. READ SLUG FROM QUERY PARAMS ---- */
 $slug     = $_GET['slug'] ?? '';
 $subslug  = $_GET['subslug'] ?? null;

if (empty($slug)) {
    header('Location: ' . (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https://' : 'http://') . $_SERVER['HTTP_HOST'] . '/');
    exit;
}

/* ---- 2. FETCH MAIN CATEGORY ---- */
 $stmt = $pdo->prepare("SELECT * FROM categories WHERE slug = ? LIMIT 1");
 $stmt->execute([$slug]);
 $category = $stmt->fetch();

if (!$category) {
    /* ---- Graceful 404 ---- */
    http_response_code(404);
    ?>
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Category Not Found | ACT4</title>
        <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700&family=Syne:wght@700;800&display=swap" rel="stylesheet">
        <style>
            *{margin:0;padding:0;box-sizing:border-box}
            body{font-family:'Manrope',system-ui,sans-serif;background:#050509;color:#d8d8e8;display:flex;align-items:center;justify-content:center;min-height:100vh;text-align:center;padding:2rem}
            .err-wrap{max-width:500px}
            .err-code{font-family:'Syne',sans-serif;font-size:8rem;font-weight:800;background:linear-gradient(135deg,#a78bfa,#22d3ee);-webkit-background-clip:text;background-clip:text;color:transparent;line-height:1}
            .err-msg{font-size:1.1rem;color:#8888a8;margin:1.5rem 0 2.5rem;line-height:1.8}
            .err-btn{display:inline-flex;align-items:center;gap:.6rem;padding:.9rem 2.4rem;background:linear-gradient(135deg,#a78bfa,#60a5fa);color:#fff;border:none;font-family:'Manrope',sans-serif;font-size:.78rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border-radius:2px;cursor:pointer;text-decoration:none;transition:box-shadow .4s}
            .err-btn:hover{box-shadow:0 8px 35px rgba(167,139,250,.4)}
        </style>
    </head>
    <body>
        <div class="err-wrap">
            <div class="err-code">404</div>
            <p class="err-msg">This category doesn't exist or has been removed.<br>Browse our collections below.</p>
            <a href="/" class="err-btn"><i class="fas fa-arrow-left" style="font-size:.65rem"></i> Back to Shop</a>
        </div>
    </body>
    </html>
    <?php
    exit;
}

/* ---- 3. CHECK IF PARENT OR SUBCATEGORY ---- */
 $is_parent = ($category['parent_id'] === NULL);

 $subcategories  = [];
 $active_sub     = null;
 $filter_cat_ids = [$category['id']];

if ($is_parent) {
    $sub_stmt = $pdo->prepare("SELECT * FROM categories WHERE parent_id = ? ORDER BY name ASC");
    $sub_stmt->execute([$category['id']]);
    $subcategories = $sub_stmt->fetchAll();

    foreach ($subcategories as $sub) {
        $filter_cat_ids[] = $sub['id'];
    }

    if ($subslug) {
        foreach ($subcategories as $sub) {
            if ($sub['slug'] === $subslug) {
                $active_sub = $sub;
                $filter_cat_ids = [$sub['id']];
                break;
            }
        }
    }
} else {
    /* This is a subcategory — get parent for breadcrumb */
    $parent_stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
    $parent_stmt->execute([$category['parent_id']]);
    $parent_cat = $parent_stmt->fetch();
}

 $page_title = $category['name'] . ' | ACT4';
 $page_desc  = $category['description'] ?? 'Shop ' . $category['name'] . ' at ACT4.';

/* Helper for base URL */
 $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $base_url = $protocol . $_SERVER['HTTP_HOST'] . "/";
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= htmlspecialchars($page_title) ?></title>
<meta name="description" content="<?= htmlspecialchars($page_desc) ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Manrope:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;
  --white:#f0f0f8;--text:#d8d8e8;--text-muted:#8888a8;
  --holo-pink:#f9a8d4;--holo-violet:#a78bfa;--holo-blue:#60a5fa;--holo-cyan:#22d3ee;
  --holo-glow:rgba(167,139,250,0.4);--holo-deep:rgba(96,165,250,0.1);
  --border:rgba(167,139,250,0.08);--border-light:rgba(167,139,250,0.15);
  --glass:rgba(255,255,255,0.03);
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);--header-h:72px;
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:var(--void);color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}
::selection{background:var(--holo-violet);color:#fff}

/* HEADER */
#mainHeader{position:fixed;top:0;left:0;right:0;z-index:100;background:rgba(5,5,9,.92);backdrop-filter:blur(40px);border-bottom:1px solid var(--border)}
.hdr-inner{max-width:1400px;margin:0 auto;padding:0 2rem;height:var(--header-h);display:flex;align-items:center;justify-content:space-between}
.hdr-logo{font-family:var(--font-d);font-size:2.2rem;font-weight:800;color:var(--white);display:flex;align-items:center;gap:10px;text-shadow:0 0 30px var(--holo-glow);transition:all .5s var(--ee)}
.hdr-logo span{color:var(--holo-violet);-webkit-text-stroke:1px var(--holo-cyan)}
.hdr-logo:hover{transform:scale(1.05)}
.hdr-right{display:flex;align-items:center;gap:.5rem}
.hdr-icon{position:relative;color:var(--text-muted);font-size:.95rem;transition:all .4s;display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:none;background:none}
.hdr-icon:hover{color:var(--holo-cyan)}
.hdr-cart-badge{position:absolute;top:1px;right:0;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;font-size:.5rem;font-weight:800;min-width:18px;height:18px;border-radius:50%;display:none;align-items:center;justify-content:center;line-height:1;padding:0 4px;box-shadow:0 0 16px var(--holo-glow)}
.hdr-cart-badge.visible{display:flex}
.hdr-burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;z-index:101;background:none;border:none}
.hdr-burger span{width:24px;height:2px;background:var(--white);transition:all .5s var(--ee);display:block}
.hdr-nav{display:flex;gap:2rem;align-items:center}
.hdr-nav a{font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);transition:color .4s}
.hdr-nav a:hover{color:var(--white)}

/* CATEGORY HERO */
.cat-hero{padding:calc(var(--header-h) + 4rem) 0 3rem;background:var(--surface);border-bottom:1px solid var(--border);position:relative;overflow:hidden}
.cat-hero::before{content:'';position:absolute;top:-40%;right:-10%;width:500px;height:500px;background:radial-gradient(circle,var(--holo-glow) 0%,transparent 65%);opacity:.2;pointer-events:none}
.container{max-width:1400px;margin:auto;padding:0 2rem}
.breadcrumb{display:flex;flex-wrap:wrap;gap:.4rem;margin-bottom:1.5rem;font-size:.72rem;color:var(--text-muted)}
.breadcrumb a{color:var(--text-muted);transition:color .3s}.breadcrumb a:hover{color:var(--holo-violet)}
.breadcrumb .sep{color:var(--border-light);margin:0 .2rem}
.breadcrumb .current{color:var(--holo-cyan)}
.cat-hero h1{font-family:var(--font-h);font-size:clamp(2rem,5vw,3.5rem);font-weight:500;color:var(--white);line-height:1.1;margin-bottom:.8rem}
.cat-hero .desc{font-size:.9rem;color:var(--text-muted);line-height:1.8;max-width:600px}

/* SUBCATEGORY FILTERS */
.sub-filters{display:flex;flex-wrap:wrap;gap:.6rem;margin-top:1.5rem}
.sub-btn{padding:.6rem 1.6rem;font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border:1px solid var(--border-light);background:var(--glass);color:var(--text-muted);border-radius:2px;transition:all .4s var(--ee);cursor:pointer}
.sub-btn:hover,.sub-btn.active{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border-color:transparent;box-shadow:0 4px 20px var(--holo-glow)}

/* PRODUCT GRID */
.products-section{padding:3.5rem 0 6rem}
.products-section h2{font-family:var(--font-h);font-size:1.4rem;color:var(--white);margin-bottom:2rem;font-weight:500}
.prod-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.prod-card{position:relative;background:var(--surface);border:1px solid var(--border);overflow:hidden;transition:all .5s var(--ee)}
.prod-card:hover{border-color:var(--border-light);transform:translateY(-5px);box-shadow:0 20px 50px rgba(0,0,0,.5)}
.prod-card-img{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--surface-2)}
.prod-card-img img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);filter:brightness(.9);transition:transform 1s var(--ee),filter .7s ease}
.prod-card:hover .prod-card-img img{transform:scale(1.08);filter:brightness(1)}
.prod-badge{position:absolute;top:10px;left:10px;padding:.3rem .7rem;font-size:.6rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;z-index:5}
.prod-badge.new{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;box-shadow:0 4px 18px var(--holo-glow)}
.prod-badge.sale{background:linear-gradient(135deg,var(--holo-pink),var(--holo-violet));color:#fff}
.prod-add-cart{position:absolute;bottom:0;left:0;right:0;z-index:4;background:rgba(5,5,9,.92);backdrop-filter:blur(18px);color:var(--white);text-align:center;padding:.85rem;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;transform:translateY(100%);transition:transform .45s var(--ee);cursor:pointer;border-top:1px solid rgba(240,240,248,.05)}
.prod-card:hover .prod-add-cart{transform:translateY(0)}
.prod-add-cart:hover{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));box-shadow:0 4px 20px var(--holo-glow)}
.prod-info{padding:.7rem .7rem .6rem}
.prod-cat-label{font-size:.6rem;color:var(--text-muted);letter-spacing:.14em;text-transform:uppercase;margin-bottom:.2rem}
.prod-name{font-size:.86rem;font-weight:600;color:var(--text);margin-bottom:.35rem;line-height:1.35;transition:color .3s}
.prod-card:hover .prod-name{color:var(--white)}
.prod-price{font-size:.92rem;font-weight:700;color:var(--white)}
.prod-price .old{font-size:.76rem;color:var(--text-muted);text-decoration:line-through;font-weight:400;margin-left:.5rem}

.empty-state{text-align:center;padding:5rem 2rem;color:var(--text-muted)}
.empty-state i{font-size:3rem;color:var(--border-light);margin-bottom:1.5rem}
.empty-state h3{font-family:var(--font-h);font-size:1.4rem;color:var(--white);margin-bottom:.5rem}
.empty-state p{margin-bottom:2rem}

.toast{position:fixed;bottom:2rem;right:2rem;z-index:99998;background:var(--surface-3);color:var(--white);padding:1.1rem 1.6rem;border:1px solid var(--border-light);border-left:3px solid var(--holo-violet);font-size:.82rem;display:flex;align-items:center;gap:.7rem;transform:translateX(130%);transition:transform .5s var(--ee);box-shadow:0 20px 50px rgba(0,0,0,.6);backdrop-filter:blur(16px)}
.toast.show{transform:translateX(0)}

@media(max-width:1024px){.prod-grid{grid-template-columns:repeat(3,1fr)}.hdr-nav{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){.prod-grid{grid-template-columns:repeat(2,1fr);gap:12px}.cat-hero{padding:calc(var(--header-h) + 2.5rem) 0 2rem}}
@media(max-width:480px){.prod-grid{grid-template-columns:1fr}.prod-add-cart{transform:none}}
</style>
</head>
<body>

<nav id="mainHeader">
  <div class="hdr-inner">
    <a href="<?= $base_url ?>" class="hdr-logo">ACT<span>4</span></a>
    <div class="hdr-nav">
      <a href="<?= $base_url ?>">Home</a>
      <a href="<?= $base_url ?>contact.php">Contact</a>
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon"><i class="far fa-heart"></i></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon"><i class="fas fa-shopping-bag"></i><span class="hdr-cart-badge <?php
        $cart_count = 0;
        if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) $cart_count = array_sum($_SESSION['cart']);
        echo $cart_count > 0 ? 'visible' : '';
      ?>"><?= $cart_count ?></span></a>
      <button class="hdr-burger" id="hdrBurger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<!-- CATEGORY HERO -->
<div class="cat-hero">
  <div class="container">
    <nav class="breadcrumb">
      <a href="<?= $base_url ?>">Home</a>
      <span class="sep"><i class="fas fa-chevron-right" style="font-size:.45rem"></i></span>

      <?php if (!$is_parent && isset($parent_cat)): ?>
        <a href="<?= $base_url ?>category.php?slug=<?= urlencode($parent_cat['slug']) ?>"><?= htmlspecialchars($parent_cat['name']) ?></a>
        <span class="sep"><i class="fas fa-chevron-right" style="font-size:.45rem"></i></span>
      <?php endif; ?>

      <span class="current"><?= htmlspecialchars($category['name']) ?></span>
    </nav>

    <h1><?= htmlspecialchars($category['name']) ?></h1>
    <?php if (!empty($category['description'])): ?>
      <p class="desc"><?= htmlspecialchars($category['description']) ?></p>
    <?php endif; ?>

    <?php if ($is_parent && !empty($subcategories)): ?>
    <div class="sub-filters">
      <a href="<?= $base_url ?>category.php?slug=<?= urlencode($category['slug']) ?>" class="sub-btn <?= $active_sub === null ? 'active' : '' ?>">All</a>
      <?php foreach ($subcategories as $sub): ?>
        <a href="<?= $base_url ?>category.php?slug=<?= urlencode($category['slug']) ?>&subslug=<?= urlencode($sub['slug']) ?>" class="sub-btn <?= $active_sub && $active_sub['id'] == $sub['id'] ? 'active' : '' ?>">
          <?= htmlspecialchars($sub['name']) ?>
        </a>
      <?php endforeach; ?>
    </div>
    <?php endif; ?>
  </div>
</div>

<!-- PRODUCTS -->
<div class="products-section">
  <div class="container">
    <?php
    $ids_string = implode(',', array_map('intval', $filter_cat_ids));
    $prod_stmt = $pdo->query(
        "SELECT p.*, c.slug AS cat_slug, c.name AS cat_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.category_id IN ($ids_string)
         ORDER BY p.created_at DESC"
    );
    ?>

    <?php if ($prod_stmt && $prod_stmt->rowCount() > 0): ?>
    <div class="prod-grid">
      <?php while ($row = $prod_stmt->fetch()):
          $has_sale = (!empty($row['sale_price']) && (float)$row['sale_price'] < (float)$row['price']);
          $display_price = $has_sale ? number_format((float)$row['sale_price'], 0) : number_format((float)$row['price'], 0);
          $old_price_html = $has_sale ? '<span class="old">' . number_format((float)$row['price'], 0) . '</span>' : '';
          $badge_html = '';
          if ($has_sale) $badge_html = '<span class="prod-badge sale">Sale</span>';
          elseif (!empty($row['created_at']) && (time() - strtotime($row['created_at'])) < 604800) $badge_html = '<span class="prod-badge new">New</span>';
          $prod_slug = !empty($row['slug']) ? $row['slug'] : $row['id'];
          $img_src = !empty($row['image']) ? $base_url . 'assets/img/' . $row['image'] : 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80';
          $cat_name = !empty($row['cat_name']) ? htmlspecialchars($row['cat_name']) : '';
      ?>
      <article class="prod-card">
        <div class="prod-card-img">
          <?= $badge_html ?>
          <img src="<?= htmlspecialchars($img_src) ?>" alt="<?= htmlspecialchars($row['name']) ?>" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80'">
          <div class="prod-add-cart" onclick="addToCart('<?= addslashes(htmlspecialchars($row['name'])) ?>')">
            <i class="fas fa-shopping-bag" style="margin-right:.5rem"></i> Add to Bag
          </div>
        </div>
        <div class="prod-info">
          <?php if ($cat_name): ?><div class="prod-cat-label"><?= $cat_name ?></div><?php endif; ?>
          <div class="prod-name"><?= htmlspecialchars($row['name']) ?></div>
          <div class="prod-price"><?= $display_price ?> XAF <?= $old_price_html ?></div>
        </div>
      </article>
      <?php endwhile; ?>
    </div>

    <?php else: ?>
    <div class="empty-state">
      <i class="fas fa-box-open"></i>
      <h3>No Products Yet</h3>
      <p>We're updating our inventory for this category. Check back soon!</p>
      <a href="<?= $base_url ?>" class="sub-btn active" style="display:inline-flex;gap:.5rem;align-items:center"><i class="fas fa-arrow-left" style="font-size:.6rem"></i> Back to Shop</a>
    </div>
    <?php endif; ?>
  </div>
</div>

<div class="toast" id="toast" role="status"><i class="fas fa-check-circle" style="color:var(--holo-violet)"></i><span id="toastMsg"></span></div>

<script>
var cartCount = 0;
function addToCart(name) {
    cartCount++;
    var b = document.querySelector('.hdr-cart-badge');
    if (b) {
        var c = parseInt(b.textContent) || 0;
        b.textContent = c + 1;
        b.classList.add('visible');
    }
    showToast(name + ' added to bag');
}
function showToast(m) {
    var t = document.getElementById('toast');
    document.getElementById('toastMsg').textContent = m;
    t.classList.add('show');
    setTimeout(function(){ t.classList.remove('show') }, 2800);
}
/* Mobile burger (basic) */
document.getElementById('hdrBurger').addEventListener('click', function(){
    this.classList.toggle('active');
});
</script>
<?php include 'includes/footer.php'; ?>