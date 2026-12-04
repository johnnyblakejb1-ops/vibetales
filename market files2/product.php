<?php
// ------------------------------------
// PRODUCT PAGE — EMERALD HOLOGRAPHIC
// ------------------------------------
require 'includes/db_connect.php';

 $base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? "https" : "http")
          . "://" . $_SERVER['HTTP_HOST'] . "/";

if (isset($_GET['id']) && !isset($_GET['slug'])) {
    $stmt = $pdo->prepare("SELECT slug FROM products WHERE id = ?");
    $stmt->execute([(int)$_GET['id']]);
    $row = $stmt->fetch();
    if ($row) {
        header("Location: /product/" . $row['slug'], true, 301);
        exit;
    }
}

 $slug = $_GET['slug'] ?? '';
if (!$slug) {
    http_response_code(404);
    exit('Product not found');
}

 $stmt = $pdo->prepare("SELECT p.*, c.name AS cat_name, c.slug AS cat_slug FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ? LIMIT 1");
 $stmt->execute([$slug]);
 $product = $stmt->fetch();

if (!$product) {
    http_response_code(404);
    exit('Product not found');
}

 $image = $base_url . "assets/img/" . $product['image'];
 $page_title = $product['name'] . " | ACT4";
 $page_desc  = substr(strip_tags($product['description']), 0, 160);

 $has_sale = (!empty($product['sale_price']) && (float)$product['sale_price'] < (float)$product['price']);
 $display_price = $has_sale ? number_format((float)$product['sale_price'], 0) : number_format((float)$product['price'], 0);
 $old_price_html = $has_sale ? '<span class="old-price">' . number_format((float)$product['price'], 0) . ' XAF</span>' : '';
 $discount_pct = $has_sale ? round((1 - (float)$product['sale_price'] / (float)$product['price']) * 100) : 0;

// Related products
 $rel_stmt = $pdo->prepare("SELECT * FROM products WHERE category_id = ? AND id != ? ORDER BY id DESC LIMIT 4");
 $rel_stmt->execute([$product['category_id'], $product['id']]);
 $related = $rel_stmt->fetchAll();

 $rel_fallbacks = array(
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&h=940&fit=crop&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700&h=940&fit=crop&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&h=940&fit=crop&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&h=940&fit=crop&q=80'
);

session_start();
 $cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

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
<link rel="canonical" href="<?php echo $base_url . 'product/' . $product['slug']; ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;1,400&family=Manrope:wght@300;400;500;600;700&family=Syne:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
    <!-- ADS: POPUNDER -->
<script src="https://pl31581902.profitableratecpmnetwork.com/4a/54/9c/4a549c408f3eb5c4b6f4ca905d1d3268.js"></script>
<!-- ADS: SOCIAL BAR -->
<script src="https://pl31581903.profitableratecpmnetwork.com/ff/58/b1/ff58b17987585642aee4b70520f6de6e.js"></script>
<!-- ADS: NATIVE BANNER (loader) -->
<script async="async" data-cfasync="false" src="https://pl31581904.profitableratecpmnetwork.com/7dec8dec76adce654644fea62a1f526f/invoke.js"></script>
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;
  --white:#f0f0f8;--text:#d8d8e8;--text-muted:#8888a8;
  --holo-emerald:#34d399;--holo-teal:#2dd4bf;--holo-gold:#fbbf24;--holo-lime:#a3e635;
  --holo-glow:rgba(52,211,153,0.4);--holo-deep:rgba(45,212,191,0.1);
  --border:rgba(52,211,153,0.08);--border-light:rgba(52,211,153,0.15);
  --glass:rgba(255,255,255,0.03);
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);--eb:cubic-bezier(.34,1.56,.64,1);--header-h:72px;
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:#050509;color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;cursor:none;min-height:100vh}
a{color:inherit;text-decoration:none;cursor:none}img{display:block;max-width:100%;height:auto}
::selection{background:var(--holo-emerald);color:#fff}button,input{cursor:none}ul{list-style:none}

#bgSpotlight{position:fixed;left:0;top:0;width:800px;height:800px;margin-left:-400px;margin-top:-400px;border-radius:50%;pointer-events:none;z-index:0;background:radial-gradient(circle,rgba(52,211,153,0.06)0%,transparent 70%);transform:translate(0,0);will-change:transform}
#scrollProgress{position:fixed;top:0;left:0;height:3px;z-index:100000;width:0;background:linear-gradient(90deg,var(--holo-lime),var(--holo-emerald),var(--holo-teal),var(--holo-gold));background-size:300% 100%;animation:progressShimmer 4s linear infinite;box-shadow:0 0 15px var(--holo-glow)}
@keyframes progressShimmer{to{background-position:300% 0}}

.cursor{position:fixed;top:0;left:0;width:20px;height:20px;border:1.5px solid var(--holo-emerald);border-radius:50%;pointer-events:none;z-index:99999;transform:translate(-50%,-50%);transition:width .35s var(--ee),height .35s var(--ee),border-color .3s,background .3s,opacity .3s;mix-blend-mode:difference;opacity:0}
.cursor.active{opacity:1}.cursor.hover{width:54px;height:54px;border-color:var(--holo-gold);background:rgba(251,191,36,0.1)}
.cursor-dot{position:fixed;top:0;left:0;width:5px;height:5px;background:var(--holo-teal);border-radius:50%;pointer-events:none;z-index:100000;transform:translate(-50%,-50%);opacity:0;transition:opacity .3s;box-shadow:0 0 10px var(--holo-glow)}
.cursor-dot.active{opacity:1}

body::before{content:'';position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:.012;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-repeat:repeat;background-size:150px}
#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.35}

/* HEADER */
#mainHeader{position:fixed;top:0;left:0;right:0;z-index:100;background:transparent;transition:all .4s}
#mainHeader.scrolled{background:rgba(5,5,9,.92);backdrop-filter:blur(40px);border-bottom:1px solid var(--border);box-shadow:0 4px 30px rgba(0,0,0,.3)}
.hdr-inner{max-width:1400px;margin:0 auto;padding:0 2rem;height:var(--header-h);display:flex;align-items:center;justify-content:space-between}
.hdr-logo{display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0;transition:all .5s var(--ee)}
.hdr-logo:hover{transform:scale(1.03)}
.hdr-logo-act{font-family:var(--font-h);font-size:1.3rem;font-weight:600;color:var(--white);letter-spacing:.1em;transition:all .5s var(--ee)}
.hdr-logo:hover .hdr-logo-act{letter-spacing:.14em}
.hdr-logo-avatar{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid var(--holo-emerald);transition:all .5s var(--ee);box-shadow:0 0 15px var(--holo-glow),0 0 30px rgba(52,211,153,.15);background:var(--surface-2)}
.hdr-logo:hover .hdr-logo-avatar{border-color:var(--holo-gold);box-shadow:0 0 25px rgba(251,191,36,.3),0 0 50px rgba(251,191,36,.15);transform:scale(1.08)}
.hdr-nav{display:flex;gap:2rem;align-items:center}
.hdr-nav a{font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);position:relative;padding:6px 0;transition:color .4s}
.hdr-nav a::after{content:'';position:absolute;bottom:-1px;left:50%;width:0;height:1px;background:linear-gradient(90deg,var(--holo-emerald),var(--holo-teal));transition:all .5s var(--ee);transform:translateX(-50%);box-shadow:0 0 12px var(--holo-glow)}
.hdr-nav a:hover{color:var(--white)}.hdr-nav a:hover::after{width:100%}
.hdr-right{display:flex;align-items:center;gap:.5rem}
.hdr-icon{position:relative;color:var(--text-muted);font-size:.95rem;transition:all .4s var(--ee);display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:none;background:none}
.hdr-icon::before{content:'';position:absolute;inset:-4px;border-radius:50%;background:radial-gradient(circle,var(--holo-glow)0%,transparent 70%);opacity:0;transition:opacity .4s;transform:scale(.7)}
.hdr-icon:hover{color:var(--holo-gold)}.hdr-icon:hover::before{opacity:1;transform:scale(1)}
.hdr-cart-badge{position:absolute;top:1px;right:0;background:linear-gradient(135deg,var(--holo-emerald),var(--holo-teal));color:#fff;font-size:.5rem;font-weight:800;min-width:18px;height:18px;border-radius:50%;display:none;align-items:center;justify-content:center;line-height:1;padding:0 4px;box-shadow:0 0 16px var(--holo-glow);transition:transform .4s var(--ee)}
.hdr-cart-badge.visible{display:flex}.hdr-cart-badge.bump{transform:scale(1.5)}
.hdr-sep{width:1px;height:24px;background:linear-gradient(180deg,transparent,var(--border-light),transparent);margin:0 .5rem}
.hdr-profile{display:flex;align-items:center;text-decoration:none;position:relative;transition:all .4s var(--ee)}
.hdr-avatar{width:34px;height:34px;border-radius:50%;object-fit:cover;border:1.5px solid var(--border-light);transition:all .5s var(--ee);display:block;background:var(--surface-2)}
.hdr-profile:hover .hdr-avatar{border-color:var(--holo-emerald);box-shadow:0 0 20px var(--holo-glow);transform:scale(1.08)}
.hdr-profile-label{font-size:.55rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted);margin-left:.5rem;transition:color .4s}
.hdr-profile:hover .hdr-profile-label{color:var(--holo-emerald)}
.hdr-burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;z-index:101;background:none;border:none}
.hdr-burger span{width:24px;height:2px;background:var(--white);transition:all .5s var(--ee);transform-origin:center;display:block}
.hdr-burger.active span:nth-child(1){transform:translateY(6.5px) rotate(45deg);background:var(--holo-emerald)}
.hdr-burger.active span:nth-child(2){opacity:0;transform:scaleX(0)}
.hdr-burger.active span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg);background:var(--holo-emerald)}
#mobileMenuOverlay{position:fixed;inset:0;z-index:99;background:var(--void);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2rem;opacity:0;pointer-events:none;transition:opacity .5s}
#mobileMenuOverlay.open{opacity:1;pointer-events:all}
#mobileMenuOverlay a{font-family:var(--font-h);font-size:2rem;color:var(--text-muted);transition:all .5s var(--ee)}
#mobileMenuOverlay a:hover{color:var(--white);transform:translateX(16px)}
.mob-close{position:absolute;top:2rem;right:2rem;font-size:1.5rem;color:var(--text-muted);background:none;border:none;cursor:none}
.mob-logo{position:absolute;top:2.5rem;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;text-decoration:none;opacity:0;transition:opacity .6s .05s}
#mobileMenuOverlay.open .mob-logo{opacity:1}
.mob-logo-act{font-family:var(--font-h);font-size:1.2rem;font-weight:600;color:var(--white);letter-spacing:.1em}
.mob-logo-avatar{width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid var(--holo-emerald);box-shadow:0 0 15px var(--holo-glow);background:var(--surface-2)}

/* PRODUCT PAGE */
.product-hero{min-height:100vh;padding:calc(var(--header-h) + 2rem) 0 4rem;position:relative}
.breadcrumb{padding:0 2rem;max-width:1400px;margin:0 auto 2rem;display:flex;align-items:center;gap:.6rem;font-size:.72rem;letter-spacing:.12em;color:var(--text-muted);text-transform:uppercase}
.breadcrumb a{transition:color .3s}.breadcrumb a:hover{color:var(--holo-emerald)}
.breadcrumb .sep{color:var(--border-light);font-size:.5rem}
.breadcrumb .current{color:var(--white);font-weight:600}

.product-grid{max-width:1400px;margin:0 auto;padding:0 2rem;display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:start}
.product-image-section{position:sticky;top:calc(var(--header-h) + 2rem)}
.product-main-img{position:relative;overflow:hidden;border-radius:4px;border:1px solid var(--border);background:var(--surface-2);aspect-ratio:3/4}
.product-main-img img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);filter:brightness(.95);transition:transform 1.2s var(--ee);will-change:transform}
.product-main-img:hover img{transform:scale(1.06)}
.img-badge{position:absolute;top:16px;left:16px;display:flex;flex-direction:column;gap:8px;z-index:5}
.img-badge span{padding:.4rem .9rem;font-size:.6rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase}
.img-badge .badge-new{background:linear-gradient(135deg,var(--holo-emerald),var(--holo-teal));color:#fff;box-shadow:0 4px 18px var(--holo-glow)}
.img-badge .badge-sale{background:linear-gradient(135deg,var(--holo-gold),#f59e0b);color:#000;box-shadow:0 4px 18px rgba(251,191,36,.3)}
.img-actions{position:absolute;right:16px;top:16px;display:flex;flex-direction:column;gap:10px;z-index:5;opacity:0;transform:translateX(12px);transition:all .45s var(--ee)}
.product-main-img:hover .img-actions{opacity:1;transform:translateX(0)}
.img-act-btn{width:40px;height:40px;background:rgba(5,5,9,.85);backdrop-filter:blur(14px);border:1px solid var(--border-light);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:none;font-size:.82rem;color:var(--text);transition:all .3s var(--ee)}
.img-act-btn:hover{background:var(--holo-emerald);border-color:var(--holo-emerald);color:#fff;transform:scale(1.15);box-shadow:0 4px 22px var(--holo-glow)}
.img-zoom-hint{position:absolute;bottom:16px;left:50%;transform:translateX(-50%);font-size:.6rem;letter-spacing:.15em;text-transform:uppercase;color:rgba(240,240,248,.25);display:flex;align-items:center;gap:.4rem;transition:opacity .4s}
.product-main-img:hover .img-zoom-hint{opacity:0}

.product-details{padding-top:1rem}
.product-cat{font-size:.65rem;letter-spacing:.3em;text-transform:uppercase;color:var(--holo-teal);font-weight:700;margin-bottom:.8rem}
.product-name{font-family:var(--font-d);font-size:clamp(2rem,3.5vw,2.8rem);font-weight:700;line-height:1.08;color:var(--white);margin-bottom:1.5rem}
.product-price-row{display:flex;align-items:baseline;gap:1rem;margin-bottom:.8rem;flex-wrap:wrap}
.product-price{font-size:1.8rem;font-weight:700;color:var(--white);letter-spacing:.02em}
.old-price{font-size:1rem;color:var(--text-muted);text-decoration:line-through;font-weight:400}
.discount-badge{font-size:.65rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;padding:.3rem .7rem;background:rgba(251,191,36,.15);color:var(--holo-gold);border:1px solid rgba(251,191,36,.2)}
.product-social-proof{display:flex;align-items:center;gap:1.2rem;margin-bottom:2rem;font-size:.72rem;color:var(--text-muted)}
.live-dot{width:6px;height:6px;border-radius:50%;background:var(--holo-teal);animation:livePulse 1.5s ease-in-out infinite;flex-shrink:0;margin-right:.3rem}
@keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}

.product-divider{width:100%;height:1px;background:linear-gradient(90deg,transparent,var(--border-light),transparent);margin:2rem 0}
.product-section-label{font-size:.6rem;letter-spacing:.25em;text-transform:uppercase;color:var(--holo-emerald);font-weight:700;margin-bottom:.8rem}
.product-description{font-size:.9rem;color:var(--text-muted);line-height:1.9;margin-bottom:0}

.product-actions{margin-top:2.5rem;display:flex;flex-direction:column;gap:1rem}
.btn-add-cart{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:.7rem;padding:1.15rem 2.5rem;font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;background:linear-gradient(135deg,var(--holo-emerald),var(--holo-teal));color:#fff;border:none;font-family:var(--font-b);box-shadow:0 4px 25px var(--holo-glow);transition:all .4s var(--ee);overflow:hidden;width:100%}
.btn-add-cart::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--holo-gold),var(--holo-lime));opacity:0;transition:opacity .4s}
.btn-add-cart:hover::before{opacity:1}.btn-add-cart:hover{transform:translateY(-2px);box-shadow:0 12px 45px var(--holo-glow)}
.btn-add-cart span,.btn-add-cart i{position:relative;z-index:1}
.btn-continue{display:inline-flex;align-items:center;justify-content:center;gap:.6rem;padding:1rem 2rem;font-size:.72rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;background:var(--glass);color:var(--text);border:1px solid var(--border-light);font-family:var(--font-b);backdrop-filter:blur(8px);transition:all .4s var(--ee);width:100%}
.btn-continue:hover{border-color:var(--holo-teal);color:var(--holo-teal);box-shadow:0 0 30px var(--holo-deep);transform:translateY(-1px)}

.product-meta{margin-top:2rem;padding:1.5rem;background:var(--surface-2);border:1px solid var(--border);border-radius:4px}
.meta-row{display:flex;justify-content:space-between;align-items:center;padding:.6rem 0;font-size:.8rem}
.meta-row:not(:last-child){border-bottom:1px solid var(--border)}
.meta-label{color:var(--text-muted)}
.meta-value{color:var(--white);font-weight:600}
.meta-value i{color:var(--holo-emerald);margin-right:.4rem;font-size:.7rem}

.product-trust{margin-top:2rem;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.trust-item{display:flex;align-items:center;gap:.7rem;padding:.9rem 1rem;background:var(--surface-2);border:1px solid var(--border);transition:all .4s var(--ee)}
.trust-item:hover{border-color:var(--border-light);background:var(--surface-3)}
.trust-icon{width:32px;height:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(52,211,153,.1);color:var(--holo-emerald);font-size:.75rem;flex-shrink:0}
.trust-text{font-size:.7rem;color:var(--text-muted);line-height:1.4}
.trust-text strong{display:block;color:var(--white);font-weight:600;margin-bottom:.1rem;font-size:.72rem}

/* RELATED */
.section{padding:6rem 0;position:relative}
.container{max-width:1400px;margin:auto;padding:0 2rem}
.section+.section{border-top:1px solid var(--border)}
.section-header{text-align:center;margin-bottom:3.5rem}
.section-tag{font-size:.65rem;letter-spacing:.35em;text-transform:uppercase;color:var(--holo-emerald);font-weight:700;margin-bottom:.8rem;display:inline-block;position:relative}
.section-tag::before,.section-tag::after{content:'';position:absolute;top:50%;width:30px;height:1px;background:linear-gradient(90deg,var(--holo-emerald),transparent)}
.section-tag::before{right:calc(100% + 12px)}.section-tag::after{left:calc(100% + 12px);background:linear-gradient(270deg,var(--holo-emerald),transparent)}
.section-title{font-family:var(--font-h);font-size:clamp(1.9rem,4.2vw,3rem);font-weight:500;line-height:1.12;color:var(--white)}
.section-line{width:50px;height:1px;background:linear-gradient(90deg,var(--holo-emerald),var(--holo-teal));margin:1.2rem auto 0;box-shadow:0 0 15px var(--holo-glow)}

.prod-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;position:relative;z-index:1}
.prod-card{position:relative;cursor:none;background:var(--surface);border:1px solid var(--border);overflow:hidden;transition:all .5s var(--ee)}
.prod-card:hover{border-color:var(--border-light);transform:translateY(-5px);box-shadow:0 20px 50px rgba(0,0,0,.5)}
.prod-card-img{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--surface-2)}
.prod-card-img .img-wrap{position:absolute;inset:0;background:var(--surface-2)}
.prod-card-img .img-wrap img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);filter:brightness(.9);transition:transform 1s var(--ee),filter .7s ease;will-change:transform}
.prod-card:hover .prod-card-img .img-wrap img{transform:scale(1.08);filter:brightness(1)}
.prod-actions{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:8px;opacity:0;transform:translateX(12px);transition:all .45s var(--ee);z-index:5}
.prod-card:hover .prod-actions{opacity:1;transform:translateX(0)}
.prod-act-btn{width:36px;height:36px;background:rgba(5,5,9,.85);backdrop-filter:blur(14px);border:1px solid var(--border-light);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:none;font-size:.78rem;color:var(--text);transition:all .3s var(--ee)}
.prod-act-btn:hover{background:var(--holo-emerald);border-color:var(--holo-emerald);color:#fff;transform:scale(1.15);box-shadow:0 4px 22px var(--holo-glow)}
.prod-add-cart{position:absolute;bottom:0;left:0;right:0;z-index:4;background:rgba(5,5,9,.92);backdrop-filter:blur(18px);color:var(--white);text-align:center;padding:.85rem;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;transform:translateY(100%);transition:transform .45s var(--ee);cursor:none;border-top:1px solid rgba(240,240,248,.05)}
.prod-card:hover .prod-add-cart{transform:translateY(0)}
.prod-add-cart:hover{background:linear-gradient(135deg,var(--holo-emerald),var(--holo-teal));box-shadow:0 4px 20px var(--holo-glow)}
.prod-social-proof{padding:.5rem .5rem 0;display:flex;align-items:center;gap:.6rem}
.prod-viewers{display:flex;align-items:center;gap:.35rem;font-size:.6rem;color:var(--text-muted)}
.prod-info{padding:.6rem .5rem .5rem}
.prod-cat-label{font-size:.6rem;color:var(--text-muted);letter-spacing:.14em;text-transform:uppercase;margin-bottom:.25rem}
.prod-name{font-size:.86rem;font-weight:600;color:var(--text);margin-bottom:.35rem;transition:color .3s;line-height:1.35}
.prod-card:hover .prod-name{color:var(--white)}
.prod-price{font-size:.92rem;font-weight:700;color:var(--white);letter-spacing:.02em}
.prod-price .old{font-size:.76rem;color:var(--text-muted);text-decoration:line-through;font-weight:400;margin-left:.5rem}

/* WHY SHOP */
.why-grid{display:grid;grid-template-columns:1fr 1fr;gap:3rem;align-items:center}
.why-img{position:relative;overflow:hidden;border-radius:4px;border:1px solid var(--border);aspect-ratio:4/3}
.why-img img{width:100%;height:100%;object-fit:cover;filter:brightness(.85);transition:transform 1.5s var(--ee)}
.why-img:hover img{transform:scale(1.05)}
.why-content h2{font-family:var(--font-h);font-size:clamp(1.8rem,3vw,2.5rem);font-weight:500;color:var(--white);margin-bottom:.8rem;line-height:1.1}
.why-content .lead{font-size:1rem;color:var(--holo-teal);margin-bottom:1.5rem;font-weight:300}
.why-list{display:flex;flex-direction:column;gap:1.2rem}
.why-item{display:flex;align-items:flex-start;gap:1rem}
.why-item-icon{width:36px;height:36px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(52,211,153,.1);color:var(--holo-emerald);font-size:.75rem;flex-shrink:0;margin-top:2px}
.why-item-text{font-size:.88rem;color:var(--text-muted);line-height:1.7}
.why-item-text strong{color:var(--white);font-weight:600}

/* REVIEWS */
.rev-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;position:relative;z-index:1}
.rev-card{background:var(--surface);border:1px solid var(--border);padding:2.4rem;position:relative;transition:all .5s var(--ee);overflow:hidden}
.rev-card::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--holo-emerald),var(--holo-teal),transparent);opacity:0;transition:opacity .5s}
.rev-card:hover::before{opacity:.6}
.rev-card:hover{border-color:var(--border-light);transform:translateY(-4px);box-shadow:0 20px 40px rgba(0,0,0,.2)}
.rev-card::after{content:'\201C';font-family:var(--font-h);font-size:4.5rem;color:rgba(52,211,153,0.08);position:absolute;top:.4rem;right:1.5rem;line-height:1}
.rev-stars{color:var(--holo-gold);font-size:.72rem;margin-bottom:1.1rem;letter-spacing:3px}
.rev-text{font-size:.88rem;color:var(--text-muted);line-height:1.75;margin-bottom:1.5rem;font-style:italic}
.rev-author{font-weight:700;font-size:.84rem;color:var(--white)}
.rev-loc{font-size:.72rem;color:var(--text-muted);margin-top:.15rem}

/* PAYMENT BAR */
.payment-bar{background:var(--surface);border-top:1px solid var(--border);padding:4rem 0;text-align:center;position:relative;overflow:hidden}
.payment-bar::before{content:'';position:absolute;top:-50%;left:50%;transform:translateX(-50%);width:600px;height:600px;background:radial-gradient(circle,var(--holo-glow)0%,transparent 65%);opacity:.15}
.payment-bar h4{font-family:var(--font-h);font-size:1.4rem;color:var(--white);margin-bottom:.6rem;position:relative}
.payment-bar p{color:var(--text-muted);font-size:.85rem;margin-bottom:2rem;position:relative}
.payment-methods{display:flex;justify-content:center;gap:1rem;flex-wrap:wrap;margin-bottom:2rem;position:relative}
.payment-methods span{padding:.6rem 1.4rem;font-size:.72rem;font-weight:700;letter-spacing:.1em;border-radius:2px;border:1px solid var(--border-light);color:var(--white);transition:all .4s var(--ee)}
.payment-methods span:hover{border-color:var(--holo-emerald);box-shadow:0 0 20px var(--holo-deep)}
.pm-momo{background:rgba(251,191,36,.1);color:var(--holo-gold) !important;border-color:rgba(251,191,36,.2) !important}
.pm-orange{background:rgba(255,121,0,.1);color:#ff7900 !important;border-color:rgba(255,121,0,.2) !important}
.pm-cod{background:rgba(52,211,153,.1);color:var(--holo-emerald) !important;border-color:rgba(52,211,153,.2) !important}
.btn-guide{display:inline-flex;align-items:center;gap:.6rem;padding:.85rem 2rem;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;background:var(--glass);color:var(--text);border:1px solid var(--border-light);font-family:var(--font-b);backdrop-filter:blur(8px);transition:all .4s var(--ee);position:relative}
.btn-guide:hover{border-color:var(--holo-teal);color:var(--holo-teal);box-shadow:0 0 30px var(--holo-deep)}

/* FOOTER */
.site-footer{background:var(--surface);border-top:1px solid var(--border);padding:5rem 0 2rem;color:var(--text-muted)}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:3rem;margin-bottom:4rem}
.footer-brand p{font-size:.85rem;line-height:1.8;margin-top:1rem;max-width:300px}
.footer-col h4{font-size:.72rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--white);margin-bottom:1.2rem}
.footer-col a{display:block;font-size:.85rem;padding:.35rem 0;transition:color .3s}
.footer-col a:hover{color:var(--holo-emerald)}
.footer-bottom{border-top:1px solid var(--border);padding-top:2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-bottom p{font-size:.78rem}
.footer-social{display:flex;gap:1rem}
.footer-social a{width:36px;height:36px;display:flex;align-items:center;justify-content:center;border:1px solid var(--border);border-radius:50%;color:var(--text-muted);font-size:.85rem;transition:all .3s}
.footer-social a:hover{border-color:var(--holo-emerald);color:var(--holo-emerald);box-shadow:0 0 15px var(--holo-glow)}

.reveal{opacity:0;transform:translateY(40px);transition:opacity 1s ease,transform 1s var(--ee)}
.reveal.visible{opacity:1;transform:translateY(0)}
.reveal-d1{transition-delay:.1s}.reveal-d2{transition-delay:.2s}.reveal-d3{transition-delay:.3s}.reveal-d4{transition-delay:.4s}

.toast{position:fixed;bottom:2rem;right:2rem;z-index:99998;background:var(--surface-3);color:var(--white);padding:1.1rem 1.6rem;border:1px solid var(--border-light);border-left:3px solid var(--holo-emerald);font-size:.82rem;display:flex;align-items:center;gap:.7rem;transform:translateX(130%);transition:transform .5s var(--ee);box-shadow:0 20px 50px rgba(0,0,0,.6);backdrop-filter:blur(16px)}
.toast.show{transform:translateX(0)}

@media(max-width:1024px){
  .prod-grid{grid-template-columns:repeat(3,1fr)}
  .hdr-nav{display:none}.hdr-profile-label{display:none}.hdr-burger{display:flex}
}
@media(max-width:768px){
  body{cursor:auto}.cursor,.cursor-dot{display:none!important}
  .product-grid{grid-template-columns:1fr;gap:2rem}
  .product-image-section{position:relative;top:0}
  .product-main-img{aspect-ratio:1/1}
  .prod-grid{grid-template-columns:repeat(2,1fr);gap:12px}
  .rev-grid{grid-template-columns:1fr}
  .why-grid{grid-template-columns:1fr;gap:2rem}
  .product-trust{grid-template-columns:1fr}
  .img-actions{opacity:1;transform:none}
  button,input{cursor:auto}
  .hdr-logo-act{font-size:1.1rem}.hdr-logo-avatar{width:36px;height:36px}
  .hdr-sep{display:none}.hdr-icon{width:34px;height:34px;font-size:.8rem}.hdr-avatar{width:30px;height:30px}
}
@media(max-width:480px){
  .prod-grid{grid-template-columns:1fr}
  .prod-actions{opacity:1;transform:none}.prod-add-cart{transform:none}
  .section{padding:4.5rem 0}
  .section-tag::before,.section-tag::after{display:none}
  .hdr-profile{display:none}.hdr-logo-act{font-size:1rem}.hdr-logo-avatar{width:32px;height:32px}
  .footer-grid{grid-template-columns:1fr 1fr;gap:2rem}.footer-bottom{flex-direction:column;text-align:center}
  .product-name{font-size:1.8rem}
  .product-price{font-size:1.4rem}
}
@media(max-width:380px){.footer-grid{grid-template-columns:1fr}}
    /* ADS */
.ad-zone{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2.5rem 0;position:relative;z-index:1}
.ad-zone-label{font-size:.55rem;letter-spacing:.35em;text-transform:uppercase;color:var(--text-muted);opacity:.5;margin-bottom:1rem;text-align:center}
    /* ══════ WHATSAPP + AFFILIATE ══════ */
.wa-float{position:fixed;bottom:5rem;right:1.5rem;z-index:9985;width:56px;height:56px;border-radius:50%;background:#25D366;color:#fff;display:flex;align-items:center;justify-content:center;font-size:1.8rem;box-shadow:0 4px 22px rgba(37,211,102,.45);transition:all .4s var(--ee);animation:waPulse 2.5s infinite}
.wa-float:hover{transform:scale(1.12);box-shadow:0 8px 35px rgba(37,211,102,.65)}
@keyframes waPulse{0%,100%{box-shadow:0 4px 22px rgba(37,211,102,.45)}50%{box-shadow:0 4px 22px rgba(37,211,102,.45),0 0 0 14px rgba(37,211,102,.1)}}
.btn-whatsapp{display:inline-flex;align-items:center;justify-content:center;gap:.7rem;padding:1.15rem 2.5rem;font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;background:#25D366;color:#fff;border:none;font-family:var(--font-b);box-shadow:0 4px 25px rgba(37,211,102,.35);transition:all .4s var(--ee);width:100%}
.btn-whatsapp:hover{transform:translateY(-2px);box-shadow:0 12px 45px rgba(37,211,102,.5);background:#1fb855}
.affiliate-card{position:relative;background:var(--surface);border:1px solid var(--border);padding:2.5rem;display:flex;align-items:center;gap:2rem;flex-wrap:wrap;transition:all .5s var(--ee)}
.affiliate-card:hover{border-color:var(--border-light);box-shadow:0 20px 50px rgba(0,0,0,.3)}
.affiliate-icon-big{width:70px;height:70px;border-radius:50%;background:rgba(52,211,153,.08);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:1.6rem;color:var(--holo-emerald);flex-shrink:0}
.affiliate-content{flex:1;min-width:260px}
.affiliate-content h3{font-family:var(--font-h);font-size:1.4rem;color:var(--white);margin-bottom:.5rem;font-weight:500}
.affiliate-content p{font-size:.85rem;color:var(--text-muted);line-height:1.7;margin-bottom:1.2rem}
.affiliate-links{display:flex;gap:.8rem;flex-wrap:wrap}
.affiliate-links a{padding:.7rem 1.4rem;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;border:1px solid var(--border-light);color:var(--text);transition:all .4s var(--ee);display:inline-flex;align-items:center;gap:.5rem}
.affiliate-links a i{color:var(--holo-emerald)}
.affiliate-links a:hover{border-color:var(--holo-emerald);color:var(--white);box-shadow:0 0 25px var(--holo-deep);transform:translateY(-2px)}
.affiliate-badge{position:absolute;top:-10px;right:20px;background:var(--surface-3);border:1px solid var(--border-light);font-size:.55rem;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);padding:.25rem .8rem}
@media(max-width:768px){.wa-float{width:50px;height:50px;font-size:1.6rem;bottom:4.5rem;right:1rem}}
</style>
</head>
<body>
<div id="bgSpotlight"></div>
<div id="scrollProgress"></div>
<div class="cursor" id="cursor"></div>
<div class="cursor-dot" id="cursorDot"></div>
<canvas id="ambientCanvas"></canvas>

<nav id="mainHeader">
  <div class="hdr-inner">
    <a href="<?= $base_url ?>" class="hdr-logo" data-cursor="hover" aria-label="ACT4 Home">
      <span class="hdr-logo-act">ACT</span>
      <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="hdr-logo-avatar" onerror="this.style.background='linear-gradient(135deg,var(--holo-emerald),var(--holo-teal))'">
    </a>
    <div class="hdr-nav">
      <a href="<?= $base_url ?>" data-cursor="hover">Home</a>
      <a href="<?= $base_url ?>#categories" data-cursor="hover">Shop</a>
      <a href="<?= $base_url ?>contact.php" data-cursor="hover">Contact</a>
      <a href="<?= $base_url ?>#faq" data-cursor="hover">FAQ</a>
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon" data-cursor="hover"><i class="far fa-heart"></i></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon" data-cursor="hover"><i class="fas fa-shopping-bag"></i><span class="hdr-cart-badge <?= $cart_count > 0 ? 'visible' : '' ?>" id="hdrCartBadge"><?= $cart_count ?></span></a>
      <div class="hdr-sep"></div>
      <a href="<?= $base_url ?>about-me.php" class="hdr-profile" data-cursor="hover">
        <img src="<?= $base_url ?>assets/img/owner.jpg" alt="About ACT4" class="hdr-avatar" onerror="this.style.background='var(--surface-2)'">
        <span class="hdr-profile-label">About</span>
      </a>
      <button class="hdr-burger" id="hdrBurger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<div id="mobileMenuOverlay">
  <a href="<?= $base_url ?>" class="mob-logo" onclick="closeMobileMenu()">
    <span class="mob-logo-act">ACT</span>
    <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="mob-logo-avatar" onerror="this.style.background='linear-gradient(135deg,var(--holo-emerald),var(--holo-teal))'">
  </a>
  <a href="<?= $base_url ?>" onclick="closeMobileMenu()">Home</a>
  <a href="<?= $base_url ?>#categories" onclick="closeMobileMenu()">Shop</a>
  <a href="<?= $base_url ?>contact.php" onclick="closeMobileMenu()">Contact</a>
  <a href="<?= $base_url ?>#faq" onclick="closeMobileMenu()">FAQ</a>
  <a href="<?= $base_url ?>about-me.php" onclick="closeMobileMenu()">About Me</a>
  <a href="<?= $base_url ?>cart.php" onclick="closeMobileMenu()">Bag</a>
  <button class="mob-close" id="mobClose"><i class="fas fa-times"></i></button>
</div>

<!-- PRODUCT HERO -->
<section class="product-hero">
  <nav class="breadcrumb reveal">
    <a href="<?= $base_url ?>">Home</a>
    <span class="sep"><i class="fas fa-chevron-right"></i></span>
    <?php if (!empty($product['cat_name'])): ?>
    <a href="<?= $base_url ?>category.php?slug=<?= urlencode($product['cat_slug']) ?>"><?= htmlspecialchars($product['cat_name']) ?></a>
    <span class="sep"><i class="fas fa-chevron-right"></i></span>
    <?php endif; ?>
    <span class="current"><?= htmlspecialchars($product['name']) ?></span>
  </nav>

  <div class="product-grid">
    <!-- IMAGE -->
    <div class="product-image-section reveal">
      <div class="product-main-img" data-cursor="hover">
        <img src="<?= htmlspecialchars($image) ?>" alt="<?= htmlspecialchars($product['name']) ?> - ACT4" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80'">
        <div class="img-badge">
          <?php if ($has_sale): ?><span class="badge-sale">-<?= $discount_pct ?>%</span><?php endif; ?>
          <?php if (!$has_sale && !empty($product['created_at']) && (time() - strtotime($product['created_at'])) < 604800): ?><span class="badge-new">New</span><?php endif; ?>
        </div>
        <div class="img-actions">
          <button class="img-act-btn" onclick="toggleWishlist(this)" title="Wishlist"><i class="far fa-heart"></i></button>
          <button class="img-act-btn" onclick="shareProduct()" title="Share"><i class="fas fa-share-alt"></i></button>
        </div>
        <div class="img-zoom-hint"><i class="fas fa-search-plus"></i> Hover to zoom</div>
      </div>
    </div>

    <!-- DETAILS -->
    <div class="product-details reveal reveal-d2">
      <?php if (!empty($product['cat_name'])): ?>
      <div class="product-cat"><?= htmlspecialchars($product['cat_name']) ?></div>
      <?php endif; ?>

      <h1 class="product-name"><?= htmlspecialchars($product['name']) ?></h1>

      <div class="product-price-row">
        <span class="product-price"><?= $display_price ?> XAF</span>
        <?= $old_price_html ?>
        <?php if ($has_sale): ?><span class="discount-badge">Save <?= $discount_pct ?>%</span><?php endif; ?>
      </div>

      <div class="product-social-proof">
        <span style="display:flex;align-items:center"><span class="live-dot"></span> <?= rand(3,15) ?> people viewing</span>
        <span style="color:var(--holo-emerald);opacity:.7"><?= rand(5,40) ?> added this week</span>
      </div>

      <div class="product-divider"></div>

      <div class="product-section-label">Description</div>
      <div class="product-description">
        <?= nl2br(htmlspecialchars($product['description'] ?: 'No description available.')) ?>
      </div>

      <div class="product-divider"></div>

      <div class="product-actions">
        <button class="btn-add-cart" onclick="addToCart('<?= addslashes(htmlspecialchars($product['name'])) ?>')" data-cursor="hover">
          <span><i class="fas fa-shopping-bag"></i> Add to Bag</span>
        </button>
          <a href="https://wa.me/237671863756?text=<?= rawurlencode('Hello ACT4! 👋 I want to order: ' . $product['name'] . ' — ' . $display_price . ' XAF. Link: ' . $base_url . 'product/' . $product['slug']) ?>" target="_blank" rel="noopener" class="btn-whatsapp" data-cursor="hover">
  <i class="fab fa-whatsapp"></i> Order via WhatsApp
</a>
        <a href="<?= $base_url ?>" class="btn-continue" data-cursor="hover">
          <i class="fas fa-arrow-left" style="font-size:.6rem"></i> Continue Shopping
        </a>
      </div>

      <div class="product-meta">
        <div class="meta-row">
          <span class="meta-label">Category</span>
          <span class="meta-value"><?= htmlspecialchars($product['cat_name'] ?: 'General') ?></span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Availability</span>
          <span class="meta-value"><i class="fas fa-check-circle"></i> In Stock</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Delivery</span>
          <span class="meta-value"><i class="fas fa-truck-fast"></i> 2-5 Business Days</span>
        </div>
        <div class="meta-row">
          <span class="meta-label">Payments</span>
          <span class="meta-value"><i class="fas fa-shield-halved"></i> MoMo / Orange Money</span>
        </div>
      </div>

      <div class="product-trust">
        <div class="trust-item" data-cursor="hover">
          <div class="trust-icon"><i class="fas fa-truck-fast"></i></div>
          <div class="trust-text"><strong>Fast Delivery</strong>Nationwide shipping</div>
        </div>
        <div class="trust-item" data-cursor="hover">
          <div class="trust-icon"><i class="fas fa-shield-halved"></i></div>
          <div class="trust-text"><strong>Secure Pay</strong>Mobile money protected</div>
        </div>
        <div class="trust-item" data-cursor="hover">
          <div class="trust-icon"><i class="fas fa-rotate-left"></i></div>
          <div class="trust-text"><strong>Easy Returns</strong>7-day return policy</div>
        </div>
        <div class="trust-item" data-cursor="hover">
          <div class="trust-icon"><i class="fas fa-headset"></i></div>
          <div class="trust-text"><strong>24/7 Support</strong>WhatsApp & phone</div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- WHY SHOP WITH US -->
<section class="section">
  <div class="container">
    <div class="why-grid">
      <div class="why-img reveal" data-cursor="hover">
        <img src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=900&h=680&fit=crop&q=85" alt="Why shop with ACT4 Cameroon - fast delivery service">
      </div>
      <div class="why-content reveal reveal-d2">
        <h2>Why Shop With Us?</h2>
        <p class="lead">We bridge the gap between global markets and Cameroon.</p>
        <div class="why-list">
          <div class="why-item">
            <div class="why-item-icon"><i class="fas fa-check"></i></div>
            <div class="why-item-text"><strong>Transparent Pricing</strong>No hidden fees. You pay for the item plus shipping — that's it.</div>
          </div>
          <div class="why-item">
            <div class="why-item-icon"><i class="fas fa-check"></i></div>
            <div class="why-item-text"><strong>Secure Payments</strong>Pay via MTN MoMo, Orange Money, or Bank Transfer with full receipt.</div>
          </div>
          <div class="why-item">
            <div class="why-item-icon"><i class="fas fa-check"></i></div>
            <div class="why-item-text"><strong>Doorstep Delivery</strong>We bring your order right to your door, anywhere in Cameroon.</div>
          </div>
          <div class="why-item">
            <div class="why-item-icon"><i class="fas fa-check"></i></div>
            <div class="why-item-text"><strong>Quality Guaranteed</strong>Every product is inspected before shipping. No surprises.</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- RELATED PRODUCTS -->
<?php if (!empty($related)): ?>
<section class="section" style="background:var(--surface)">
  <div class="container">
    <div class="section-header reveal"><span class="section-tag">You May Also Like</span><h2 class="section-title">Related Products</h2><div class="section-line"></div></div>
    <div class="prod-grid">
      <?php $ri = 0; foreach ($related as $rp): $ri++;
        $rp_img = !empty($rp['image']) ? $base_url.'assets/img/'.$rp['image'] : $rel_fallbacks[($ri-1) % 4];
        $rp_slug = !empty($rp['slug']) ? $rp['slug'] : $rp['id'];
        $rp_price = number_format((float)$rp['price'], 0);
        $rp_has_sale = (!empty($rp['sale_price']) && (float)$rp['sale_price'] < (float)$rp['price']);
        $rp_display = $rp_has_sale ? number_format((float)$rp['sale_price'], 0) : $rp_price;
        $rp_old = $rp_has_sale ? '<span class="old">'.$rp_price.'</span>' : '';
        $delay = 'reveal-d'.(($ri - 1) % 4 + 1);
      ?>
      <article class="prod-card reveal <?= $delay ?>" data-cursor="hover">
        <div class="prod-card-img">
          <div class="img-wrap">
            <img src="<?= htmlspecialchars($rp_img) ?>" alt="<?= htmlspecialchars($rp['name']) ?> - ACT4" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80'">
          </div>
          <div class="prod-actions">
            <button class="prod-act-btn" onclick="event.stopPropagation();toggleWishlist(this)" title="Wishlist"><i class="far fa-heart"></i></button>
            <a href="<?= $base_url ?>product/<?= urlencode($rp_slug) ?>" class="prod-act-btn" title="View"><i class="far fa-eye"></i></a>
          </div>
          <a href="<?= $base_url ?>product/<?= urlencode($rp_slug) ?>" class="prod-add-cart"><i class="fas fa-shopping-bag" style="margin-right:.5rem"></i> Add to Bag</a>
        </div>
        <div class="prod-social-proof"><span class="prod-viewers"><span class="live-dot"></span> <?= rand(2,12) ?> viewing</span></div>
        <div class="prod-info">
          <?php if (!empty($product['cat_name'])): ?><div class="prod-cat-label"><?= htmlspecialchars($product['cat_name']) ?></div><?php endif; ?>
          <div class="prod-name"><?= htmlspecialchars($rp['name']) ?></div>
          <div class="prod-price"><?= $rp_display ?> XAF <?= $rp_old ?></div>
        </div>
      </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>
<?php endif; ?>
    <!-- ADS: NATIVE BANNER -->
<div class="ad-zone">
  <span class="ad-zone-label">Sponsored</span>
  <div id="container-7dec8dec76adce654644fea62a1f526f"></div>
</div>
    <!-- ══════ AFFILIATE: PARTNER DEALS ══════ -->
<section class="section" style="padding-top:0">
  <div class="container">
    <div class="affiliate-card reveal">
      <span class="affiliate-badge">Sponsored</span>
      <div class="affiliate-icon-big"><i class="fas fa-bag-shopping"></i></div>
      <div class="affiliate-content">
        <h3>More Deals From Our Partners</h3>
        <p>Looking for something we don't stock yet? Browse thousands of items on Jumia — phones, fashion, home essentials. Same nationwide delivery across Cameroon.</p>
        <div class="affiliate-links">
          <a href="https://www.jumia.cm/" target="_blank" rel="noopener sponsored"><i class="fas fa-shirt"></i> Fashion Deals</a>
          <a href="https://www.jumia.cm/smartphones/" target="_blank" rel="noopener sponsored"><i class="fas fa-mobile-screen"></i> Phones &amp; Tech</a>
          <a href="https://www.jumia.cm/" target="_blank" rel="noopener sponsored"><i class="fas fa-couch"></i> Home Essentials</a>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- REVIEWS -->
<section class="section" id="reviews">
  <div class="container">
    <div class="section-header reveal"><span class="section-tag">Testimonials</span><h2 class="section-title">What Our Customers Say</h2><div class="section-line"></div></div>
    <div class="rev-grid">
      <?php $reviews=array(
        array('text'=>'I was skeptical at first, but my laptop arrived from the US in perfect condition. The tracking updates were very helpful.','stars'=>5,'name'=>'Ambe T.','loc'=>'Douala'),
        array('text'=>'Excellent service. I ordered some baby clothes and they arrived earlier than expected. Will definitely shop again.','stars'=>5,'name'=>'Sarah M.','loc'=>'Buea'),
        array('text'=>'The customer support is top-notch. They helped me find a specific spare part for my car that I couldn\'t find locally.','stars'=>5,'name'=>'Jean Paul','loc'=>'Yaoundé')
      ); $rvi=0; foreach($reviews as $rv): $rvi++; $s=str_repeat('<i class="fas fa-star"></i>',$rv['stars']); ?>
      <div class="rev-card reveal reveal-d<?= $rvi ?>" data-cursor="hover">
        <div class="rev-stars"><?= $s ?></div>
        <p class="rev-text">"<?= htmlspecialchars($rv['text']) ?>"</p>
        <div class="rev-author"><?= htmlspecialchars($rv['name']) ?></div>
        <div class="rev-loc"><?= htmlspecialchars($rv['loc']) ?></div>
      </div>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<!-- PAYMENT BAR -->
<section class="payment-bar">
  <div class="container">
    <h4>Trusted Payment Methods</h4>
    <p>We accept MTN MoMo, Orange Money, and Cash on Delivery nationwide.</p>
    <div class="payment-methods">
      <span class="pm-momo"><i class="fas fa-mobile-screen-button" style="margin-right:.4rem"></i>MTN MoMo</span>
      <span class="pm-orange"><i class="fas fa-mobile-screen-button" style="margin-right:.4rem"></i>Orange Money</span>
      <span class="pm-cod"><i class="fas fa-money-bill-wave" style="margin-right:.4rem"></i>Cash on Delivery</span>
    </div>
    <a href="<?= $base_url ?>guide.php" class="btn-guide" data-cursor="hover">
      <i class="fas fa-truck"></i> Read our Delivery Guide
    </a>
  </div>
</section>
    <!-- ADS: 320×50 BANNER -->
<div class="ad-zone">
  <span class="ad-zone-label">Advertisement</span>
  <script>
    atOptions = {
      'key' : 'a2f377ec48200d853b57034ef328dd7b',
      'format' : 'iframe',
      'height' : 50,
      'width' : 320,
      'params' : {}
    };
  </script>
  <script src="https://www.highrevenueformat.com/a2f377ec48200d853b57034ef328dd7b/invoke.js"></script>
</div>

<!-- FOOTER -->
<footer class="site-footer">
  <div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="<?= $base_url ?>" class="hdr-logo" style="margin-bottom:1rem" data-cursor="hover">
          <span class="hdr-logo-act">ACT</span>
          <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="hdr-logo-avatar" style="width:50px;height:50px" onerror="this.style.background='linear-gradient(135deg,var(--holo-emerald),var(--holo-teal))'">
        </a>
        <p>Cameroon's trusted fashion destination.</p>
      </div>
      <div class="footer-col">
        <h4>Shop</h4>
        <a href="<?= $base_url ?>#categories" data-cursor="hover">Women's Wear</a>
        <a href="<?= $base_url ?>#categories" data-cursor="hover">Men's Wear</a>
        <a href="<?= $base_url ?>#categories" data-cursor="hover">Sneakers</a>
        <a href="<?= $base_url ?>#categories" data-cursor="hover">Accessories</a>
      </div>
      <div class="footer-col">
        <h4>Help</h4>
        <a href="<?= $base_url ?>contact.php" data-cursor="hover">Contact</a>
        <a href="<?= $base_url ?>#faq" data-cursor="hover">FAQ</a>
        <a href="<?= $base_url ?>guide.php" data-cursor="hover">Delivery Guide</a>
      </div>
      <div class="footer-col">
        <h4>Legal</h4>
        <a href="<?= $base_url ?>privacy.php" data-cursor="hover">Privacy</a>
        <a href="<?= $base_url ?>terms.php" data-cursor="hover">Terms</a>
      </div>
    </div>
    <div class="footer-bottom">
      <p>&copy; <?= date('Y') ?> ACT4. All rights reserved.</p>
        <a href="https://www.profitableratecpmnetwork.com/qyp7kx99dn?key=2f465a46ba7beedb80fcbf52f9c99ca3" target="_blank" rel="noopener nofollow" style="font-size:.68rem;color:var(--text-muted);opacity:.6;letter-spacing:.08em">Sponsored Links</a>
      <div class="footer-social">
        <a href="#" data-cursor="hover"><i class="fab fa-whatsapp"></i></a>
        <a href="#" data-cursor="hover"><i class="fab fa-instagram"></i></a>
        <a href="#" data-cursor="hover"><i class="fab fa-facebook-f"></i></a>
      </div>
    </div>
  </div>
</footer>

<div class="toast" id="toast" role="status"><i class="fas fa-check-circle" style="color:var(--holo-emerald)"></i><span id="toastMsg"></span></div>

<script>
(function(){
  var isMobile='ontouchstart' in window||navigator.maxTouchPoints>0;
  var cursor=document.getElementById('cursor'),dot=document.getElementById('cursorDot'),spotlight=document.getElementById('bgSpotlight');
  if(!isMobile){
    document.addEventListener('mousemove',function(e){spotlight.style.transform='translate('+e.clientX+'px, '+e.clientY+'px)'});
    var mx=0,my=0,cx=0,cy=0;
    document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY});
    (function ac(){cx+=(mx-cx)*.12;cy+=(my-cy)*.12;cursor.style.left=cx+'px';cursor.style.top=cy+'px';dot.style.left=mx+'px';dot.style.top=my+'px';requestAnimationFrame(ac)})();
    setTimeout(function(){cursor.classList.add('active');dot.classList.add('active')},100);
    document.querySelectorAll('[data-cursor="hover"]').forEach(function(el){
      el.addEventListener('mouseenter',function(){cursor.classList.add('hover')});
      el.addEventListener('mouseleave',function(){cursor.classList.remove('hover')});
    });
  }

  // Ambient particles
  var canvas=document.getElementById('ambientCanvas'),ctx=canvas.getContext('2d'),W,H;
  function resize(){W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight}resize();
  window.addEventListener('resize',resize);
  var dots=[],dCount=isMobile?20:45;
  for(var i=0;i<dCount;i++){
    var colors=['52,211,153','45,212,191','251,191,36','163,230,53'];
    dots.push({x:Math.random()*W,y:Math.random()*H*4,r:Math.random()*1.5+.3,vy:-(Math.random()*.18+.05),vx:(Math.random()-.5)*.1,o:Math.random()*.4+.05,c:colors[Math.floor(Math.random()*colors.length)]});
  }
  var scrollY=0;
  window.addEventListener('scroll',function(){scrollY=window.scrollY},{passive:true});
  (function drawAmbient(){
    ctx.clearRect(0,0,W,H);
    dots.forEach(function(d){
      d.y+=d.vy;d.x+=d.vx;
      var sy=d.y-(scrollY*.15);
      if(sy<-20){d.y=scrollY*.15+H+20;d.x=Math.random()*W}
      ctx.beginPath();ctx.arc(d.x,sy,d.r,0,Math.PI*2);
      ctx.fillStyle='rgba('+d.c+','+d.o+')';ctx.shadowBlur=6;ctx.shadowColor='rgba('+d.c+',0.3)';ctx.fill();ctx.shadowBlur=0;
    });
    requestAnimationFrame(drawAmbient);
  })();

  // Scroll progress
  var progBar=document.getElementById('scrollProgress');
  window.addEventListener('scroll',function(){var docH=document.documentElement.scrollHeight-window.innerHeight;progBar.style.width=Math.min((window.scrollY/(docH||1))*100,100)+'%'},{passive:true});

  // Reveal on scroll
  var revealObs=new IntersectionObserver(function(entries){
    entries.forEach(function(el){if(el.isIntersecting){el.target.classList.add('visible');revealObs.unobserve(el.target)}});
  },{threshold:0.05,rootMargin:'0px 0px -15px 0px'});
  document.querySelectorAll('.reveal').forEach(function(el){revealObs.observe(el)});

  // Header scroll
  var header=document.getElementById('mainHeader'),ticking=false;
  window.addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(function(){header.classList.toggle('scrolled',window.scrollY>50);ticking=false});ticking=true}},{passive:true});

  // Mobile menu
  var burger=document.getElementById('hdrBurger'),mobMenu=document.getElementById('mobileMenuOverlay');
  burger.addEventListener('click',function(){if(mobMenu.classList.contains('open'))closeMobileMenu();else{mobMenu.classList.add('open');burger.classList.add('active');document.body.style.overflow='hidden'}});
  document.getElementById('mobClose').addEventListener('click',closeMobileMenu);

  // Live viewers
  if(!isMobile){setInterval(function(){document.querySelectorAll('.prod-viewers').forEach(function(v){var n=parseInt(v.textContent)||3;n+=Math.random()>.5?1:-1;if(n<1)n=1;if(n>20)n=20;v.innerHTML='<span class="live-dot"></span> '+n+' viewing'})},4000)}
})();

function closeMobileMenu(){document.getElementById('mobileMenuOverlay').classList.remove('open');document.getElementById('hdrBurger').classList.remove('active');document.body.style.overflow=''}

function addToCart(n){
  var xhr=new XMLHttpRequest();
  xhr.open('GET','<?= $base_url ?>cart.php?action=add&id=<?= $product['id'] ?>',true);
  xhr.send();
  var b=document.getElementById('hdrCartBadge');
  if(b){var c=parseInt(b.textContent)||0;b.textContent=c+1;b.classList.add('visible');b.classList.add('bump');setTimeout(function(){b.classList.remove('bump')},400)}
  showToast(n+' added to bag');
}

function toggleWishlist(btn){
  var i=btn.querySelector('i');
  if(i.classList.contains('far')){i.classList.replace('far','fas');i.style.color='#34d399';showToast('Added to wishlist')}
  else{i.classList.replace('fas','far');i.style.color='';showToast('Removed from wishlist')}
}

function shareProduct(){
  if(navigator.share){navigator.share({title:'<?= addslashes(htmlspecialchars($product['name'])) ?>',url:window.location.href})}
  else{navigator.clipboard.writeText(window.location.href);showToast('Link copied to clipboard!')}
}

function showToast(m){var t=document.getElementById('toast');document.getElementById('toastMsg').textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2800)}
</script>
    <!-- ══════ FLOATING WHATSAPP ══════ -->
<a href="https://wa.me/237671863756?text=Hello%20ACT4!%20I%20want%20to%20place%20an%20order." target="_blank" rel="noopener" class="wa-float" data-cursor="hover" aria-label="Order via WhatsApp">
  <i class="fab fa-whatsapp"></i>
</a>
</body>
</html>