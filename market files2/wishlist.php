<?php
/* ================================================================
   WISHLIST.PHP — ACT4 Theme
   ================================================================ */
ob_start();
session_start();
require 'includes/db_connect.php';

 $base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443 ? "https://" : "http://") . $_SERVER['HTTP_HOST'] . "/";

// ---- Handle Actions ----
 $action = $_GET['action'] ?? '';
 $id     = $_GET['id'] ?? '';

 $referer = $_SERVER['HTTP_REFERER'] ?? $base_url;

// ---- AJAX Requests (no page reload) ----
if (!empty($_SERVER['HTTP_X_REQUESTED_WITH']) && strtolower($_SERVER['HTTP_X_REQUESTED_WITH']) === 'xmlhttprequest') {
    header('Content-Type: application/json');
    $id = (int)($_POST['id'] ?? $_GET['id'] ?? 0);

    if ($action == 'add') {
        if (!isset($_SESSION['wishlist'])) $_SESSION['wishlist'] = array();
        $_SESSION['wishlist'][$id] = 1;
        echo json_encode(array('success' => true, 'action' => 'added', 'count' => count($_SESSION['wishlist'])));
    } elseif ($action == 'remove') {
        if (isset($_SESSION['wishlist'][$id])) unset($_SESSION['wishlist'][$id]);
        echo json_encode(array('success' => true, 'action' => 'removed', 'count' => count($_SESSION['wishlist'] ?? array())));
    } else {
        echo json_encode(array('success' => false, 'message' => 'Invalid action'));
    }
    exit;
}

if ($action && $id) {
    $id = (int)$id;

    // ADD to wishlist
    if ($action == 'add') {
        if (!isset($_SESSION['wishlist'])) $_SESSION['wishlist'] = array();
        $_SESSION['wishlist'][$id] = 1;
        header("Location: " . $referer);
        exit;
    }

    // REMOVE from wishlist
    if ($action == 'remove') {
        if (isset($_SESSION['wishlist'][$id])) {
            unset($_SESSION['wishlist'][$id]);
        }
        // If on wishlist page, stay here. If from another page, go back.
        $stay = strpos($referer, 'wishlist.php') !== false;
        header("Location: " . ($stay ? $base_url . 'wishlist.php' : $referer));
        exit;
    }

    // MOVE TO CART
    if ($action == 'to_cart') {
        // Add to cart
        if (!isset($_SESSION['cart'])) $_SESSION['cart'] = array();
        $_SESSION['cart'][$id] = ($_SESSION['cart'][$id] ?? 0) + 1;
        // Remove from wishlist
        if (isset($_SESSION['wishlist'][$id])) {
            unset($_SESSION['wishlist'][$id]);
        }
        header("Location: " . $base_url . "cart.php");
        exit;
    }
}

// ---- Counts ----
 $cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}
 $wishlist_count = 0;
if (isset($_SESSION['wishlist']) && is_array($_SESSION['wishlist'])) {
    $wishlist_count = count($_SESSION['wishlist']);
}

// ---- Fetch Wishlist Products ----
 $wishlist_products = array();
if (!empty($_SESSION['wishlist'])) {
    $ids = implode(',', array_fill(0, count($_SESSION['wishlist']), '?'));
    $stmt = $pdo->prepare("SELECT p.*, c.name AS cat_name, c.slug AS cat_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id IN ($ids)");
    $stmt->execute(array_keys($_SESSION['wishlist']));
    $wishlist_products = $stmt->fetchAll(PDO::FETCH_ASSOC);
}

// Fallback images
 $prod_images = array(
    array('src'=>'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&h=940&fit=crop&q=80','pos'=>'center top'),
    array('src'=>'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700&h=940&fit=crop&q=80','pos'=>'center top'),
    array('src'=>'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&h=940&fit=crop&q=80','pos'=>'center 35%'),
    array('src'=>'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&h=940&fit=crop&q=80','pos'=>'center top'),
);

function get_wish_img($prod, $base, $i) {
    global $prod_images;
    if (!empty($prod['image'])) return array('src' => $base.'assets/img/'.$prod['image'], 'pos' => 'center center');
    return $prod_images[$i % count($prod_images)];
}

 $page_title = "Wishlist — ACT4";
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= htmlspecialchars($page_title) ?></title>
<meta name="description" content="Your saved items at ACT4 — Cameroon's premier fashion destination.">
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
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);--header-h:72px;
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:var(--void);color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}
::selection{background:var(--holo-violet);color:#fff}

#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.25}
body::before{content:'';position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:.015;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-repeat:repeat;background-size:150px}

/* HEADER */
#mainHeader{position:fixed;top:0;left:0;right:0;z-index:100;background:rgba(5,5,9,.92);backdrop-filter:blur(40px);border-bottom:1px solid var(--border)}
.hdr-inner{max-width:1400px;margin:0 auto;padding:0 2rem;height:var(--header-h);display:flex;align-items:center;justify-content:space-between}
.hdr-logo{font-family:var(--font-d);font-size:2.2rem;font-weight:800;color:var(--white);display:flex;align-items:center;gap:10px;text-shadow:0 0 30px var(--holo-glow);transition:all .5s var(--ee)}
.hdr-logo span{color:var(--holo-violet);-webkit-text-stroke:1px var(--holo-cyan)}
.hdr-logo:hover{transform:scale(1.05)}
.hdr-right{display:flex;align-items:center;gap:.5rem}
.hdr-icon{position:relative;color:var(--text-muted);font-size:.95rem;transition:all .4s;display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:none;background:none}
.hdr-icon:hover{color:var(--holo-cyan)}
.hdr-icon.active-heart{color:var(--holo-pink)!important}
.hdr-cart-badge{position:absolute;top:1px;right:0;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;font-size:.5rem;font-weight:800;min-width:18px;height:18px;border-radius:50%;display:none;align-items:center;justify-content:center;line-height:1;padding:0 4px;box-shadow:0 0 16px var(--holo-glow)}
.hdr-cart-badge.visible{display:flex}
.hdr-nav{display:flex;gap:2rem;align-items:center}
.hdr-nav a{font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);transition:color .4s;position:relative}
.hdr-nav a::after{content:'';position:absolute;bottom:-2px;left:0;width:0;height:1px;background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));transition:width .4s var(--ee)}
.hdr-nav a:hover{color:var(--white)}.hdr-nav a:hover::after{width:100%}
.hdr-burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;z-index:101;background:none;border:none}
.hdr-burger span{width:24px;height:2px;background:var(--white);transition:all .5s var(--ee);display:block}

/* PAGE HERO */
.page-hero{position:relative;padding:calc(var(--header-h) + 3.5rem) 0 2.5rem;overflow:hidden}
.page-hero::before{content:'';position:absolute;top:-40%;left:50%;transform:translateX(-50%);width:600px;height:600px;background:radial-gradient(circle,rgba(249,168,212,0.1) 0%,transparent 60%);pointer-events:none}
.page-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-light),transparent)}
.container{max-width:1400px;margin:auto;padding:0 2rem;position:relative;z-index:1}
.page-content{text-align:center;max-width:600px;margin:0 auto}
.page-tag{font-size:.65rem;letter-spacing:.4em;text-transform:uppercase;color:var(--holo-pink);font-weight:700;margin-bottom:1rem}
.page-title{font-family:var(--font-h);font-size:clamp(2rem,4.5vw,3.2rem);font-weight:500;color:var(--white);line-height:1.1}
.page-title span{color:var(--holo-pink);font-style:italic}

/* MAIN */
.wish-main{padding:2rem 0 5rem}

/* GRID */
.wish-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.wish-card{position:relative;background:var(--surface);border:1px solid var(--border);overflow:hidden;transition:all .5s var(--ee)}
.wish-card:hover{border-color:var(--border-light);transform:translateY(-4px);box-shadow:0 20px 50px rgba(0,0,0,.4)}
.wish-card-img{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--surface-2)}
.wish-card-img img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);filter:brightness(.9);transition:transform .8s var(--ee)}
.wish-card:hover .wish-card-img img{transform:scale(1.06);filter:brightness(1)}
.wish-remove{position:absolute;top:10px;right:10px;width:34px;height:34px;background:rgba(5,5,9,.85);backdrop-filter:blur(12px);border:1px solid var(--border-light);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--holo-pink);font-size:.75rem;cursor:pointer;transition:all .3s;z-index:5;opacity:0;transform:scale(.8)}
.wish-card:hover .wish-remove{opacity:1;transform:scale(1)}
.wish-remove:hover{background:var(--holo-pink);color:#fff;border-color:var(--holo-pink);transform:scale(1.15)!important}
.wish-info{padding:.8rem .7rem .7rem}
.wish-cat{font-size:.58rem;color:var(--text-muted);letter-spacing:.14em;text-transform:uppercase;margin-bottom:.2rem}
.wish-name{font-size:.84rem;font-weight:600;color:var(--text);line-height:1.35;margin-bottom:.3rem;transition:color .3s}
.wish-card:hover .wish-name{color:var(--white)}
.wish-name a{color:inherit}.wish-name a:hover{color:var(--holo-violet)}
.wish-price{font-size:.9rem;font-weight:700;color:var(--white)}
.wish-stock{font-size:.62rem;margin-top:.25rem;display:flex;align-items:center;gap:.3rem}
.wish-stock.in{color:var(--holo-cyan)}
.wish-stock.out{color:var(--holo-pink)}
.wish-stock i{font-size:.5rem}
.wish-actions{padding:0 .7rem .8rem;display:flex;gap:.5rem}
.wish-btn{flex:1;padding:.7rem .5rem;font-family:var(--font-b);font-size:.68rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;text-align:center;cursor:pointer;transition:all .3s var(--ee);display:flex;align-items:center;justify-content:center;gap:.4rem;border:none}
.wish-btn i{font-size:.6rem}
.wish-btn-bag{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border-radius:4px}
.wish-btn-bag:hover{box-shadow:0 8px 25px var(--holo-glow);transform:translateY(-2px)}
.wish-btn-bag:disabled{opacity:.4;cursor:not-allowed;transform:none!important;box-shadow:none!important}
.wish-btn-view{background:var(--surface-2);color:var(--text);border:1px solid var(--border);border-radius:4px}
.wish-btn-view:hover{border-color:var(--holo-cyan);color:var(--holo-cyan)}

/* EMPTY STATE */
.empty-state{text-align:center;padding:5rem 2rem}
.empty-icon{width:120px;height:120px;margin:0 auto 2rem;border-radius:50%;background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:3rem;color:var(--border-light)}
.empty-title{font-family:var(--font-h);font-size:1.5rem;color:var(--white);margin-bottom:.5rem}
.empty-desc{font-size:.9rem;color:var(--text-muted);margin-bottom:2rem;max-width:400px;margin-left:auto;margin-right:auto;line-height:1.7}
.empty-btn{display:inline-flex;align-items:center;gap:.6rem;padding:1rem 2.5rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:all .4s var(--ee)}
.empty-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--holo-glow)}

/* CLEAR ROW */
.wish-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem}
.wish-count{font-size:.8rem;color:var(--text-muted)}
.wish-count strong{color:var(--white);font-weight:700}
.clear-wish{font-size:.68rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);background:none;border:1px solid var(--border);padding:.5rem 1rem;cursor:pointer;transition:all .3s;display:flex;align-items:center;gap:.4rem}
.clear-wish:hover{border-color:rgba(249,168,212,0.3);color:var(--holo-pink)}

/* FOOTER */
.site-footer{background:var(--void);color:var(--text-muted);padding:2.5rem 0 1.5rem;border-top:1px solid var(--border);position:relative;z-index:1}
.footer-inner{max-width:1400px;margin:auto;padding:0 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-inner p{font-size:.72rem}

@media(max-width:1024px){.wish-grid{grid-template-columns:repeat(3,1fr)}.hdr-nav{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){.wish-grid{grid-template-columns:repeat(2,1fr);gap:12px}.page-hero{padding:calc(var(--header-h) + 2.5rem) 0 2rem}}
@media(max-width:480px){.wish-grid{grid-template-columns:1fr}.container{padding:0 1rem}.wish-remove{opacity:1;transform:scale(1)}}
</style>
</head>
<body>

<canvas id="ambientCanvas"></canvas>

<!-- HEADER -->
<nav id="mainHeader">
  <div class="hdr-inner">
    <a href="<?= $base_url ?>" class="hdr-logo">ACT<span>4</span></a>
    <div class="hdr-nav">
      <a href="<?= $base_url ?>">Home</a>
      <a href="<?= $base_url ?>#categories">Shop</a>
      <a href="<?= $base_url ?>contact.php">Contact</a>
      <a href="<?= $base_url ?>#faq">FAQ</a>
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon active-heart"><i class="fas fa-heart"></i><span class="hdr-cart-badge <?= $wishlist_count > 0 ? 'visible' : '' ?>"><?= $wishlist_count ?></span></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon"><i class="fas fa-shopping-bag"></i><span class="hdr-cart-badge <?= $cart_count > 0 ? 'visible' : '' ?>"><?= $cart_count ?></span></a>
      <button class="hdr-burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<!-- PAGE HERO -->
<section class="page-hero">
  <div class="container">
    <div class="page-content">
      <p class="page-tag"><i class="fas fa-heart" style="margin-right:.5rem"></i> Saved Items</p>
      <h1 class="page-title">Your <span>Wishlist</span></h1>
    </div>
  </div>
</section>

<!-- MAIN -->
<section class="wish-main">
  <div class="container">

    <?php if (empty($wishlist_products)): ?>

    <div class="empty-state">
      <div class="empty-icon"><i class="far fa-heart"></i></div>
      <h2 class="empty-title">Your Wishlist is Empty</h2>
      <p class="empty-desc">Click the heart icon on any product to save it here for later. Your picks will be waiting when you're ready.</p>
      <a href="<?= $base_url ?>" class="empty-btn"><i class="fas fa-arrow-left" style="font-size:.65rem"></i> Browse Products</a>
    </div>

    <?php else: ?>

    <div class="wish-top">
      <div class="wish-count"><strong><?= $wishlist_count ?></strong> item<?= $wishlist_count !== 1 ? 's' : '' ?> saved</div>
      <a href="<?= $base_url ?>wishlist.php?action=clearall" class="clear-wish" onclick="return confirm('Clear all saved items?')"><i class="fas fa-trash-alt" style="font-size:.55rem"></i> Clear All</a>
    </div>

    <div class="wish-grid">
      <?php
      $wi = 0;
      foreach ($wishlist_products as $prod):
          $wi++;
          $img = get_wish_img($prod, $base_url, $wi - 1);
          $in_stock = empty($prod['stock']) || $prod['stock'] > 0;
          $slug = $prod['slug'] ?? $prod['prod_slug'] ?? '';
      ?>
      <div class="wish-card">
        <div class="wish-card-img">
          <a href="<?= $base_url ?>product.php?slug=<?= urlencode($slug) ?>">
            <img src="<?= htmlspecialchars($img['src']) ?>" alt="<?= htmlspecialchars($prod['name']) ?>" loading="lazy" style="object-position:<?= $img['pos'] ?>" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80'">
          </a>
          <a href="<?= $base_url ?>wishlist.php?action=remove&id=<?= (int)$prod['id'] ?>" class="wish-remove" title="Remove"><i class="fas fa-times"></i></a>
        </div>
        <div class="wish-info">
          <div class="wish-cat"><?= htmlspecialchars($prod['cat_name'] ?? 'Fashion') ?></div>
          <div class="wish-name"><a href="<?= $base_url ?>product.php?slug=<?= urlencode($slug) ?>"><?= htmlspecialchars($prod['name']) ?></a></div>
          <div class="wish-price"><?= number_format((float)$prod['price'], 0) ?> FCFA</div>
          <div class="wish-stock <?= $in_stock ? 'in' : 'out' ?>">
            <i class="fas fa-<?= $in_stock ? 'check-circle' : 'times-circle' ?>"></i>
            <?= $in_stock ? 'In Stock' : 'Out of Stock' ?>
          </div>
        </div>
        <div class="wish-actions">
          <a href="<?= $base_url ?>wishlist.php?action=to_cart&id=<?= (int)$prod['id'] ?>" class="wish-btn wish-btn-bag" <?= !$in_stock ? 'disabled' : '' ?>><i class="fas fa-shopping-bag"></i> Move to Bag</a>
          <a href="<?= $base_url ?>product.php?slug=<?= urlencode($slug) ?>" class="wish-btn wish-btn-view"><i class="far fa-eye"></i> View</a>
        </div>
      </div>
      <?php endforeach; ?>
    </div>

    <?php endif; ?>
  </div>
</section>

<!-- FOOTER -->
<footer class="site-footer">
  <div class="footer-inner">
    <p>&copy; <?= date('Y') ?> ACT4. Cameroon's Fashion Destination.</p>
    <div style="display:flex;gap:.8rem">
      <a href="#" style="color:var(--text-muted);transition:color .3s" onmouseover="this.style.color='var(--holo-violet)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fab fa-whatsapp"></i></a>
      <a href="#" style="color:var(--text-muted);transition:color .3s" onmouseover="this.style.color='var(--holo-violet)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fab fa-instagram"></i></a>
      <a href="#" style="color:var(--text-muted);transition:color .3s" onmouseover="this.style.color='var(--holo-violet)'" onmouseout="this.style.color='var(--text-muted)'"><i class="fab fa-facebook-f"></i></a>
    </div>
  </div>
</footer>

<script>
/* ---- Ambient Particles ---- */
(function(){
  var c=document.getElementById('ambientCanvas'),x=c.getContext('2d'),W,H;
  function resize(){W=c.width=innerWidth;H=c.height=innerHeight}
  resize();addEventListener('resize',resize);
  var dots=[],n=innerWidth>768?35:15;
  for(var i=0;i<n;i++){
    var cols=['167,139,250','34,211,238','249,168,212','96,165,250'];
    dots.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.2+.2,vy:-(Math.random()*.12+.03),vx:(Math.random()-.5)*.06,o:Math.random()*.3+.05,c:cols[Math.floor(Math.random()*cols.length)]})
  }
  (function draw(){
    x.clearRect(0,0,W,H);
    dots.forEach(function(d){
      d.y+=d.vy;d.x+=d.vx;
      if(d.y<-20){d.y=H+20;d.x=Math.random()*W}
      x.beginPath();x.arc(d.x,d.y,d.r,0,Math.PI*2);
      x.fillStyle='rgba('+d.c+','+d.o+')';
      x.shadowBlur=4;x.shadowColor='rgba('+d.c+',0.2)';
      x.fill();x.shadowBlur=0
    });
    requestAnimationFrame(draw)
  })();
})();

document.getElementById('hdrBurger').addEventListener('click',function(){this.classList.toggle('active')});
</script>
<?php
// Handle clear all
if (isset($_GET['action']) && $_GET['action'] == 'clearall') {
    unset($_SESSION['wishlist']);
    header("Location: " . $base_url . "wishlist.php");
    exit;
}
?>