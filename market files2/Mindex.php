<?php
require 'includes/db_connect.php';
 $page_title = "ACT4 — Where Fashion Breathes";
 $page_desc  = "Cameroon's most electrifying fashion destination. Not just clothes — an experience.";

 $base_url = isset($base_url) ? rtrim($base_url, '/') : '';

/* =========================================================
   FETCH FASHION DATA
========================================================= */
 $parent_sql = "SELECT id FROM categories WHERE (slug LIKE '%fashion%' OR name LIKE '%fashion%' OR name LIKE '%wear%') AND parent_id IS NULL LIMIT 1";
 $parent_stmt = $pdo->query($parent_sql);
 $fashion_parent = $parent_stmt->fetch(PDO::FETCH_ASSOC);

if ($fashion_parent) {
    $cat_sql = "SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS prod_count FROM categories c WHERE c.parent_id = ? AND c.name NOT LIKE '%traditional%' AND c.name NOT LIKE '%traditionnel%' ORDER BY c.name ASC";
    $cat_stmt = $pdo->prepare($cat_sql);
    $cat_stmt->execute([$fashion_parent['id']]);
    $categories = $cat_stmt->fetchAll(PDO::FETCH_ASSOC);
    $sub_ids = array_column($categories, 'id');
    if (!empty($sub_ids)) {
        $in = implode(',', array_fill(0, count($sub_ids), '?'));
        $p_sql = "SELECT p.*, c.slug AS cat_slug, c.name AS cat_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.category_id IN ($in) ORDER BY p.id DESC LIMIT 12";
        $p_stmt = $pdo->prepare($p_sql);
        $p_stmt->execute($sub_ids);
        $products = $p_stmt->fetchAll(PDO::FETCH_ASSOC);
    } else { $products = []; }
} else {
    $cat_stmt = $pdo->query("SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS prod_count FROM categories c WHERE parent_id IS NOT NULL AND c.name NOT LIKE '%traditional%' AND c.name NOT LIKE '%traditionnel%' ORDER BY c.name ASC");
    $categories = $cat_stmt->fetchAll(PDO::FETCH_ASSOC);
    $p_stmt = $pdo->query("SELECT p.*, c.slug AS cat_slug, c.name AS cat_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.id DESC LIMIT 12");
    $products = $p_stmt->fetchAll(PDO::FETCH_ASSOC);
}

if (empty($categories)) {
    $categories = [
        ['id'=>1,'name'=>"Women's Wear",'slug'=>'women-wear','image'=>'','description'=>'','prod_count'=>0],
        ['id'=>2,'name'=>"Men's Wear",'slug'=>'men-wear','image'=>'','description'=>'','prod_count'=>0],
        ['id'=>3,'name'=>"Shoes & Sneakers",'slug'=>'shoes-sneakers','image'=>'','description'=>'','prod_count'=>0],
        ['id'=>4,'name'=>"Bags & Purses",'slug'=>'bags-purses','image'=>'','description'=>'','prod_count'=>0],
        ['id'=>5,'name'=>"Accessories",'slug'=>'accessories','image'=>'','description'=>'','prod_count'=>0],
        ['id'=>6,'name'=>"Kids Fashion",'slug'=>'kids-fashion','image'=>'','description'=>'','prod_count'=>0],
    ];
}
if (empty($products)) $products = [];

 $cat_images_wide = [
    'women' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=1200&h=700&fit=crop&q=80',
    'men' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=1200&h=700&fit=crop&q=80',
    'shoe' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1200&h=700&fit=crop&q=80',
    'bag' => 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1200&h=700&fit=crop&q=80',
    'accessori' => 'https://images.unsplash.com/photo-1611923134239-b9be5816e23c?w=1200&h=700&fit=crop&q=80',
    'kid' => 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=1200&h=400&fit=crop&q=80',
];
 $cat_images_tall = [
    'women' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=1000&fit=crop&q=80',
    'men' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&h=1000&fit=crop&q=80',
    'shoe' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=1000&fit=crop&q=80',
    'bag' => 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&h=1000&fit=crop&q=80',
    'accessori' => 'https://images.unsplash.com/photo-1611923134239-b9be5816e23c?w=800&h=1000&fit=crop&q=80',
    'kid' => 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800&h=1000&fit=crop&q=80',
];
 $prod_images = [
    'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1577900232427-18219b9166a0?w=600&h=800&fit=crop&q=80',
    'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=600&h=800&fit=crop&q=80',
];

function get_cat_img($cat, $base, $wide) {
    if (!empty($cat['image'])) return $base . '/assets/img/' . $cat['image'];
    global $cat_images_wide, $cat_images_tall;
    $slug = strtolower($cat['slug']);
    foreach (($wide ? $cat_images_wide : $cat_images_tall) as $key => $url) {
        if (strpos($slug, $key) !== false) return $url;
    }
    return $wide ? 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1200&h=700&fit=crop&q=80' : 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=1000&fit=crop&q=80';
}

function get_prod_img($prod, $base, $i) {
    if (!empty($prod['image'])) return $base . '/assets/img/' . $prod['image'];
    global $prod_images;
    return isset($prod_images[$i]) ? $prod_images[$i] : $prod_images[0];
}

 $total_cats = count($categories);
?>

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title><?= $page_title ?></title>
<meta name="description" content="<?= $page_desc ?>">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Manrope:wght@300;400;500;600;700;800&family=Syne:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --void:#080606;
  --surface:#0f0c0c;
  --surface-2:#1a1515;
  --surface-3:#252020;
  --surface-4:#2f2929;
  --white:#f5f0ea;
  --text:#e8e2da;
  --text-muted:#8a8078;
  --crimson:#8B1A1A;
  --crimson-light:#B22222;
  --crimson-bright:#DC143C;
  --crimson-glow:rgba(139,26,26,.4);
  --crimson-glow-light:rgba(220,20,60,.2);
  --gold:#C9A96E;
  --gold-light:#D4B896;
  --gold-bright:#F0D9A0;
  --gold-glow:rgba(201,169,110,.3);
  --champagne:#F7E7CE;
  --border:rgba(201,169,110,.08);
  --border-light:rgba(201,169,110,.15);
  --border-glow:rgba(201,169,110,.25);
  --font-display:'Syne',sans-serif;
  --font-h:'Playfair Display',serif;
  --font-b:'Manrope',sans-serif;
}
html{scroll-behavior:smooth}
body{font-family:var(--font-b);background:var(--void);color:var(--text);overflow-x:hidden;cursor:default}
a{color:inherit;text-decoration:none;cursor:pointer}
img{display:block;max-width:100%}
::selection{background:var(--crimson);color:var(--champagne)}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:var(--void)}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--crimson),var(--gold));border-radius:10px}

/* ========== COSMIC BACKGROUND ========== */
.cosmic-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.cosmic-orb{position:absolute;border-radius:50%;filter:blur(120px);animation:orbDrift 20s ease-in-out infinite}
.orb-1{width:600px;height:600px;background:radial-gradient(circle,rgba(139,26,26,.15),transparent 70%);top:-20%;left:-15%;animation-delay:0s}
.orb-2{width:500px;height:500px;background:radial-gradient(circle,rgba(201,169,110,.1),transparent 70%);bottom:-10%;right:-10%;animation-delay:-7s}
.orb-3{width:400px;height:400px;background:radial-gradient(circle,rgba(220,20,60,.08),transparent 70%);top:40%;left:50%;animation-delay:-14s}
@keyframes orbDrift{0%,100%{transform:translate(0,0) scale(1)}25%{transform:translate(60px,-40px) scale(1.1)}50%{transform:translate(-30px,60px) scale(.95)}75%{transform:translate(40px,30px) scale(1.05)}}

.star-field{position:fixed;inset:0;z-index:0;pointer-events:none}
.star{position:absolute;width:2px;height:2px;background:var(--gold);border-radius:50%;animation:starTwinkle 3s ease-in-out infinite}
@keyframes starTwinkle{0%,100%{opacity:.2;transform:scale(1)}50%{opacity:.8;transform:scale(1.5)}}

/* ========== THE ENTRANCE ========== */
#theEntrance{position:fixed;inset:0;z-index:10000;background:var(--void);display:flex;align-items:center;justify-content:center;overflow:hidden}
#theEntrance.dead{opacity:0;pointer-events:none;transition:opacity .8s ease}
.entrance-canvas{position:absolute;inset:0;z-index:0}
.entrance-content{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:2rem;opacity:1;transition:all .6s ease}
.entrance-content.hide{opacity:0;transform:scale(.8) translateY(30px)}

.logo-reveal{position:relative;width:200px;height:200px;display:flex;align-items:center;justify-content:center}
.logo-ring{position:absolute;inset:0;border:2px solid transparent;border-radius:50%;opacity:0}
.logo-ring-1{border-top-color:var(--crimson);border-right-color:var(--crimson);animation:ringRotate 2s linear forwards 1s}
.logo-ring-2{inset:15px;border-bottom-color:var(--gold);border-left-color:var(--gold);animation:ringRotate 2s linear forwards 1.2s}
.logo-ring-3{inset:30px;border-top-color:var(--crimson-light);border-right-color:var(--crimson-light);animation:ringRotate 2s linear forwards 1.4s}
@keyframes ringRotate{to{opacity:1;transform:rotate(360deg)}}

.logo-4{font-family:var(--font-display);font-size:120px;font-weight:800;color:transparent;background:linear-gradient(135deg,var(--crimson),var(--gold),var(--crimson-bright));background-size:200% 200%;-webkit-background-clip:text;background-clip:text;opacity:0;animation:logoReveal 1s cubic-bezier(.34,1.56,.64,1) forwards 2.8s;filter:drop-shadow(0 0 30px var(--crimson-glow)) drop-shadow(0 0 60px var(--gold-glow))}
@keyframes logoReveal{from{opacity:0;transform:scale(.3) rotate(-180deg)}to{opacity:1;transform:scale(1) rotate(0)}}

.logo-particles{position:absolute;inset:-50px;pointer-events:none}
.logo-particle{position:absolute;width:4px;height:4px;background:var(--gold);border-radius:50%;opacity:0;animation:particleBurst .8s ease forwards}
@keyframes particleBurst{to{opacity:1;transform:translate(var(--tx),var(--ty)) scale(0)}}

.entrance-text{text-align:center;opacity:0;animation:fadeSlideUp 1s ease forwards 3.5s}
.entrance-text .tagline{font-family:var(--font-h);font-size:clamp(1.2rem,3vw,1.8rem);font-style:italic;color:var(--champagne);letter-spacing:.1em}
.entrance-text .sub{font-size:.8rem;color:var(--text-muted);letter-spacing:.3em;text-transform:uppercase;margin-top:.5rem}
@keyframes fadeSlideUp{from{opacity:0;transform:translateY(30px)}to{opacity:1;transform:translateY(0)}}

.entrance-line{width:0;height:2px;background:linear-gradient(90deg,transparent,var(--gold),var(--crimson),var(--gold),transparent);animation:lineExpand 1.5s ease forwards 4s;box-shadow:0 0 20px var(--gold-glow)}
@keyframes lineExpand{to{width:min(80vw,500px)}}

/* Curtain System */
.curtain-system{position:absolute;inset:0;z-index:2;opacity:0;transition:opacity .5s ease}
.curtain-system.show{opacity:1}
.curtain{position:absolute;top:0;width:50%;height:100%;background:linear-gradient(180deg,var(--surface) 0%,var(--void) 100%);transition:transform 1.8s cubic-bezier(.77,0,.175,1);overflow:hidden}
.curtain-left{left:0;transform-origin:left center;border-right:2px solid var(--gold)}
.curtain-right{right:0;transform-origin:right center;border-left:2px solid var(--gold)}
.curtain-system.open .curtain-left{transform:translateX(-100%)}
.curtain-system.open .curtain-right{transform:translateX(100%)}

.curtain-pattern{position:absolute;inset:0;opacity:.03;background-image:repeating-linear-gradient(45deg,var(--gold) 0,var(--gold) 1px,transparent 1px,transparent 20px)}
.curtain-logo{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:var(--font-display);font-size:3rem;font-weight:800;color:var(--gold);opacity:.05;letter-spacing:.2em}
.curtain-edge{position:absolute;top:0;width:3px;height:100%;background:linear-gradient(180deg,var(--crimson),var(--gold),var(--crimson));opacity:.6}
.curtain-left .curtain-edge{right:-1.5px}
.curtain-right .curtain-edge{left:-1.5px}

#skipEntrance{position:absolute;bottom:30px;left:50%;transform:translateX(-50%);z-index:10;color:var(--text-muted);font-size:.7rem;letter-spacing:.2em;cursor:pointer;transition:all .3s;text-transform:uppercase;border:1px solid var(--border);padding:.8rem 2rem;border-radius:50px;backdrop-filter:blur(10px)}
#skipEntrance:hover{color:var(--gold);border-color:var(--gold);box-shadow:0 0 30px var(--gold-glow)}

/* ========== MAIN CONTENT ========== */
#mainContent{opacity:0;transition:opacity 1s ease}
#mainContent.visible{opacity:1}

/* --- Navigation --- */
nav#fashionNav{position:fixed;top:0;left:0;right:0;z-index:1000;padding:1.5rem 0;transition:all .5s cubic-bezier(.25,.8,.25,1)}
nav#fashionNav.scrolled{background:rgba(8,6,6,.92);backdrop-filter:blur(30px) saturate(1.5);border-bottom:1px solid var(--border-light);padding:1rem 0;box-shadow:0 10px 40px rgba(0,0,0,.5)}
nav#fashionNav .nav-container{max-width:1400px;margin:auto;padding:0 2rem;display:flex;align-items:center;justify-content:space-between}
.nav-brand{display:flex;align-items:center;gap:12px}
.nav-brand-icon{width:45px;height:45px;border-radius:12px;background:linear-gradient(135deg,var(--crimson),var(--gold));display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-size:1.3rem;font-weight:800;color:var(--void);box-shadow:0 4px 20px var(--crimson-glow);animation:brandPulse 3s infinite ease-in-out}
@keyframes brandPulse{0%,100%{box-shadow:0 4px 20px var(--crimson-glow)}50%{box-shadow:0 4px 35px var(--crimson-glow),0 0 60px var(--gold-glow)}}
.nav-brand-text{font-family:var(--font-display);font-size:1.5rem;font-weight:700;color:var(--white);letter-spacing:.05em}
.nav-brand-text span{color:var(--crimson-bright);text-shadow:0 0 20px var(--crimson-glow)}
.nav-menu{display:flex;gap:2.5rem;align-items:center}
.nav-menu a{font-size:.75rem;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--text-muted);transition:all .3s;position:relative;padding:.5rem 0}
.nav-menu a::after{content:'';position:absolute;bottom:0;left:0;width:0;height:2px;background:linear-gradient(90deg,var(--crimson),var(--gold));transition:width .4s;box-shadow:0 0 10px var(--crimson-glow)}
.nav-menu a:hover{color:var(--white)}
.nav-menu a:hover::after{width:100%}
.nav-actions{display:flex;align-items:center;gap:1.5rem}
.nav-action-btn{width:40px;height:40px;border-radius:50%;background:var(--surface-2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;color:var(--text-muted);cursor:pointer;transition:all .3s;position:relative;font-size:.9rem}
.nav-action-btn:hover{background:var(--crimson);border-color:var(--crimson);color:var(--white);transform:translateY(-2px);box-shadow:0 8px 25px var(--crimson-glow)}
.cart-count{position:absolute;top:-5px;right:-5px;background:var(--gold);color:var(--void);font-size:.55rem;font-weight:800;min-width:18px;height:18px;border-radius:50%;display:none;align-items:center;justify-content:center;padding:0 4px;box-shadow:0 2px 10px var(--gold-glow)}
.mobile-toggle{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px}
.mobile-toggle span{width:24px;height:2px;background:var(--white);transition:all .3s;border-radius:2px}
.mobile-nav{display:none;position:fixed;inset:0;z-index:999;background:var(--void);flex-direction:column;align-items:center;justify-content:center;gap:2rem}
.mobile-nav.open{display:flex}
.mobile-nav a{font-family:var(--font-h);font-size:2rem;color:var(--text-muted);transition:all .3s}
.mobile-nav a:hover{color:var(--gold);transform:translateX(10px)}
.mobile-nav-close{position:absolute;top:2rem;right:2rem;font-size:1.8rem;cursor:pointer;color:var(--text-muted);transition:color .3s}
.mobile-nav-close:hover{color:var(--crimson-bright)}

/* --- Hero Section --- */
.hero-section{min-height:100vh;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:8rem 2rem 4rem}
.hero-bg-video{position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1920&h=1080&fit=crop&q=80') center/cover no-repeat;animation:heroZoom 30s ease-in-out infinite alternate;filter:brightness(.4) saturate(.8)}
@keyframes heroZoom{from{transform:scale(1)}to{transform:scale(1.15)}}
.hero-overlay{position:absolute;inset:0;background:linear-gradient(135deg,rgba(8,6,6,.85) 0%,rgba(139,26,26,.3) 50%,rgba(8,6,6,.85) 100%);backdrop-filter:blur(2px)}
.hero-grid-overlay{position:absolute;inset:0;background-image:linear-gradient(rgba(201,169,110,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(201,169,110,.03) 1px,transparent 1px);background-size:80px 80px;animation:gridSlide 20s linear infinite;pointer-events:none}
@keyframes gridSlide{to{transform:translate(80px,80px)}}

.hero-content{position:relative;z-index:2;text-align:center;max-width:900px}
.hero-badge{display:inline-flex;align-items:center;gap:10px;background:linear-gradient(135deg,rgba(201,169,110,.12),rgba(139,26,26,.12));border:1px solid var(--border-light);padding:12px 28px;border-radius:100px;font-size:.75rem;color:var(--gold);font-weight:600;letter-spacing:.2em;text-transform:uppercase;margin-bottom:2rem;backdrop-filter:blur(10px);position:relative;overflow:hidden}
.hero-badge::before{content:'';position:absolute;top:-50%;left:-50%;width:200%;height:200%;background:conic-gradient(transparent,rgba(201,169,110,.1),transparent 30%);animation:badgeRotate 4s linear infinite}
@keyframes badgeRotate{to{transform:rotate(360deg)}}
.hero-badge i{color:var(--crimson-bright);animation:badgePulse 2s ease-in-out infinite}
@keyframes badgePulse{0%,100%{transform:scale(1)}50%{transform:scale(1.2)}}

.hero-title{font-family:var(--font-display);font-size:clamp(3rem,8vw,7rem);font-weight:800;line-height:.95;margin-bottom:1.5rem;letter-spacing:-.02em}
.hero-title .line-1{display:block;color:var(--white);margin-bottom:.2em}
.hero-title .line-2{display:block;position:relative}
.hero-title .gradient-text{background:linear-gradient(135deg,var(--crimson-bright),var(--gold),var(--crimson-light));background-size:300% 300%;-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;animation:textShimmer 4s ease infinite}
@keyframes textShimmer{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
.hero-title .glow-behind{position:absolute;inset:-20%;background:radial-gradient(ellipse,rgba(220,20,60,.15),transparent 70%);filter:blur(40px);pointer-events:none;animation:glowPulse 4s ease-in-out infinite}
@keyframes glowPulse{0%,100%{opacity:.5;transform:scale(1)}50%{opacity:1;transform:scale(1.1)}}

.hero-desc{font-size:clamp(.95rem,2vw,1.15rem);color:var(--text-muted);max-width:650px;margin:0 auto 3rem;line-height:1.8;font-weight:300}
.hero-desc strong{color:var(--champagne);font-weight:600}

.hero-actions{display:flex;gap:1.2rem;justify-content:center;flex-wrap:wrap;margin-bottom:4rem}
.btn-fire{display:inline-flex;align-items:center;gap:.8rem;padding:1.2rem 3rem;background:linear-gradient(135deg,var(--crimson),var(--crimson-light));color:var(--white);border:none;font-family:var(--font-b);font-size:.8rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;cursor:pointer;transition:all .4s;position:relative;overflow:hidden;border-radius:100px;box-shadow:0 8px 30px var(--crimson-glow)}
.btn-fire::before{content:'';position:absolute;top:50%;left:50%;width:0;height:0;background:rgba(255,255,255,.2);border-radius:50%;transition:all .6s;transform:translate(-50%,-50%)}
.btn-fire:hover::before{width:400px;height:400px}
.btn-fire:hover{transform:translateY(-3px) scale(1.02);box-shadow:0 15px 50px var(--crimson-glow),0 0 80px var(--crimson-glow-light)}
.btn-fire i{position:relative;z-index:1}
.btn-fire span{position:relative;z-index:1}

.btn-gold{display:inline-flex;align-items:center;gap:.8rem;padding:1.2rem 3rem;background:transparent;color:var(--gold);border:2px solid var(--gold);font-family:var(--font-b);font-size:.8rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;cursor:pointer;transition:all .4s;border-radius:100px;position:relative;overflow:hidden}
.btn-gold::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--gold),var(--crimson));transform:translateX(-100%);transition:transform .6s}
.btn-gold:hover::before{transform:translateX(0)}
.btn-gold:hover{color:var(--void);border-color:transparent;transform:translateY(-3px);box-shadow:0 15px 50px var(--gold-glow)}
.btn-gold i,.btn-gold span{position:relative;z-index:1}

.hero-stats{display:flex;justify-content:center;gap:4rem;flex-wrap:wrap}
.hero-stat{text-align:center}
.hero-stat-num{font-family:var(--font-display);font-size:2.5rem;font-weight:800;background:linear-gradient(135deg,var(--gold),var(--crimson-bright));-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;line-height:1}
.hero-stat-label{font-size:.7rem;color:var(--text-muted);letter-spacing:.2em;text-transform:uppercase;margin-top:.5rem;display:block}

.scroll-hint{position:absolute;bottom:2rem;left:50%;transform:translateX(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:.8rem;color:var(--text-muted);animation:floatDown 2s ease-in-out infinite}
.scroll-hint span{font-size:.65rem;letter-spacing:.2em;text-transform:uppercase}
.scroll-hint i{font-size:1.2rem;color:var(--gold)}
@keyframes floatDown{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(10px)}}

/* --- Marquee --- */
.fashion-marquee{background:linear-gradient(90deg,var(--crimson),var(--crimson-light),var(--crimson));padding:1rem 0;overflow:hidden;white-space:nowrap;position:relative}
.fashion-marquee::before,.fashion-marquee::after{content:'';position:absolute;top:0;width:100px;height:100%;z-index:2}
.fashion-marquee::before{left:0;background:linear-gradient(90deg,var(--crimson),transparent)}
.fashion-marquee::after{right:0;background:linear-gradient(-90deg,var(--crimson),transparent)}
.marquee-track{display:inline-flex;animation:marqueeScroll 40s linear infinite}
.marquee-item{font-size:.72rem;font-weight:700;letter-spacing:.25em;text-transform:uppercase;color:var(--champagne);padding:0 2.5rem;opacity:.9}
.marquee-item .sep{color:var(--gold);margin:0 2rem;font-size:.5rem}
@keyframes marqueeScroll{to{transform:translateX(-50%)}}

/* --- Section Styles --- */
.fashion-section{padding:6rem 0;position:relative}
.section-container{max-width:1400px;margin:auto;padding:0 2rem}
.section-header{text-align:center;margin-bottom:4rem}
.section-eyebrow{font-size:.7rem;letter-spacing:.35em;text-transform:uppercase;color:var(--crimson-bright);font-weight:700;margin-bottom:1rem;display:inline-flex;align-items:center;gap:.8rem}
.section-eyebrow::before,.section-eyebrow::after{content:'';width:40px;height:1px;background:linear-gradient(90deg,transparent,var(--crimson));border-radius:2px}
.section-eyebrow::after{background:linear-gradient(90deg,var(--crimson),transparent)}
.section-heading{font-family:var(--font-display);font-size:clamp(2rem,5vw,3.5rem);font-weight:700;color:var(--white);line-height:1.1;margin-bottom:1rem}
.section-heading em{font-family:var(--font-h);font-style:italic;color:var(--gold);font-weight:400}
.section-sub{font-size:.95rem;color:var(--text-muted);max-width:600px;margin:0 auto;line-height:1.7}
.section-divider{width:60px;height:3px;background:linear-gradient(90deg,var(--crimson),var(--gold));margin:1.5rem auto 0;border-radius:10px;box-shadow:0 0 20px var(--crimson-glow)}

/* --- Category Grid --- */
.category-grid{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}
.category-card{position:relative;overflow:hidden;cursor:pointer;aspect-ratio:3/4;background:var(--surface);border-radius:4px;group:true}
.category-card:first-child{grid-column:span 3;aspect-ratio:3/2}
.category-card:nth-child(2){grid-column:span 3;aspect-ratio:3/2}
.category-card img{width:100%;height:100%;object-fit:cover;transition:all 1s cubic-bezier(.25,.46,.45,.94);filter:brightness(.7) saturate(.8)}
.category-card:hover img{transform:scale(1.1);filter:brightness(.9) saturate(1.1)}
.category-card-overlay{position:absolute;inset:0;background:linear-gradient(to top,rgba(8,6,6,.9) 0%,rgba(8,6,6,.2) 50%,transparent);display:flex;flex-direction:column;justify-content:flex-end;padding:2rem;transition:all .5s}
.category-card:hover .category-card-overlay{background:linear-gradient(to top,rgba(8,6,6,.95) 0%,rgba(8,6,6,.4) 60%,transparent)}
.category-card-name{font-family:var(--font-display);font-size:clamp(1.2rem,2.5vw,1.8rem);font-weight:700;color:var(--white);transform:translateY(10px);transition:transform .5s}
.category-card:hover .category-card-name{transform:translateY(0)}
.category-card-count{font-size:.7rem;color:var(--gold);letter-spacing:.15em;text-transform:uppercase;margin-top:.3rem;opacity:0;transform:translateY(10px);transition:all .5s .1s}
.category-card:hover .category-card-count{opacity:1;transform:translateY(0)}
.category-card-cta{display:inline-flex;align-items:center;gap:.5rem;color:var(--crimson-bright);font-size:.7rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;margin-top:1rem;opacity:0;transform:translateY(15px);transition:all .5s .2s}
.category-card:hover .category-card-cta{opacity:1;transform:translateY(0)}
.category-card:hover .category-card-cta i{transform:translateX(5px);transition:transform .3s}

/* --- Products --- */
.products-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.product-card{position:relative;cursor:pointer;transition:all .5s;opacity:0;transform:translateY(40px)}
.product-card.visible{opacity:1;transform:translateY(0)}
.product-card-image{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--surface);border-radius:8px}
.product-card-image img{width:100%;height:100%;object-fit:cover;transition:all .8s ease;filter:brightness(.85)}
.product-card:hover .product-card-image img{transform:scale(1.08);filter:brightness(1)}
.product-badge{position:absolute;top:12px;left:12px;padding:.4rem .8rem;font-size:.6rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;z-index:2;border-radius:4px}
.badge-new{background:var(--crimson);color:var(--white);box-shadow:0 4px 15px var(--crimson-glow)}
.badge-trending{background:var(--gold);color:var(--void);box-shadow:0 4px 15px var(--gold-glow)}
.badge-sale{background:var(--crimson-bright);color:var(--white);box-shadow:0 4px 15px var(--crimson-glow-light)}

.product-quick-actions{position:absolute;right:12px;top:12px;display:flex;flex-direction:column;gap:8px;opacity:0;transform:translateX(15px);transition:all .4s;z-index:2}
.product-card:hover .product-quick-actions{opacity:1;transform:translateX(0)}
.quick-action-btn{width:36px;height:36px;background:rgba(15,12,12,.85);backdrop-filter:blur(10px);border:1px solid var(--border-light);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:.8rem;color:var(--text);transition:all .3s}
.quick-action-btn:hover{background:var(--crimson);border-color:var(--crimson);color:var(--white);transform:scale(1.15);box-shadow:0 6px 20px var(--crimson-glow)}

.product-add-to-bag{position:absolute;bottom:0;left:0;right:0;background:rgba(15,12,12,.92);backdrop-filter:blur(12px);color:var(--white);text-align:center;padding:1rem;font-size:.72rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;transform:translateY(100%);transition:transform .4s cubic-bezier(.25,.8,.25,1);cursor:pointer;border-top:1px solid var(--border-light)}
.product-card:hover .product-add-to-bag{transform:translateY(0)}
.product-add-to-bag:hover{background:linear-gradient(135deg,var(--crimson),var(--crimson-light));border-color:var(--crimson)}

.product-info{padding:1.2rem .5rem .5rem}
.product-category-label{font-size:.65rem;color:var(--text-muted);letter-spacing:.12em;text-transform:uppercase;margin-bottom:.3rem}
.product-name{font-size:.9rem;font-weight:600;color:var(--text);margin-bottom:.4rem;transition:color .3s;line-height:1.3}
.product-card:hover .product-name{color:var(--white)}
.product-price{font-size:.95rem;font-weight:800;color:var(--white);font-family:var(--font-display)}
.product-price .old-price{font-size:.8rem;color:var(--text-muted);text-decoration:line-through;font-weight:400;margin-left:.6rem;font-family:var(--font-b)}

/* --- Lookbook --- */
.lookbook-section{position:relative;overflow:hidden;height:80vh;min-height:500px}
.lookbook-bg{position:absolute;inset:0;background:url('https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1600&h=900&fit=crop&q=80') center/cover no-repeat;animation:lookbookZoom 25s ease-in-out infinite alternate;filter:brightness(.5) saturate(.9)}
@keyframes lookbookZoom{from{transform:scale(1)}to{transform:scale(1.1)}}
.lookbook-gradient{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,6,6,.9) 0%,rgba(139,26,26,.3) 50%,transparent 100%)}
.lookbook-content{position:relative;z-index:2;height:100%;display:flex;align-items:center;padding:0 clamp(3rem,8vw,8rem);max-width:600px}
.lookbook-eyebrow{font-size:.7rem;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);font-weight:700;margin-bottom:1.5rem}
.lookbook-title{font-family:var(--font-display);font-size:clamp(2.5rem,6vw,4rem);font-weight:800;color:var(--white);line-height:1.05;margin-bottom:1.5rem}
.lookbook-title span{color:var(--crimson-bright)}
.lookbook-desc{font-size:1rem;color:var(--text-muted);line-height:1.8;margin-bottom:2.5rem;font-weight:300}

/* --- Features Strip --- */
.features-strip{background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border);position:relative;overflow:hidden}
.features-strip::before{content:'';position:absolute;top:-50%;left:50%;transform:translateX(-50%);width:800px;height:800px;background:radial-gradient(circle,var(--crimson-glow) 0%,transparent 70%);opacity:.2;pointer-events:none}
.features-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border)}
.feature-item{background:var(--surface);padding:3rem 2rem;text-align:center;transition:all .5s;position:relative;overflow:hidden}
.feature-item::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 0%,var(--crimson-glow) 0%,transparent 70%);opacity:0;transition:opacity .5s}
.feature-item:hover::before{opacity:1}
.feature-item:hover{background:var(--surface-2)}
.feature-icon{font-size:1.8rem;color:var(--crimson-bright);margin-bottom:1.2rem;position:relative;filter:drop-shadow(0 0 10px var(--crimson-glow))}
.feature-title{font-size:.85rem;font-weight:700;margin-bottom:.6rem;text-transform:uppercase;letter-spacing:.1em;color:var(--white);position:relative}
.feature-desc{font-size:.82rem;color:var(--text-muted);line-height:1.7;position:relative}

/* --- Reviews --- */
.reviews-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
.review-card{background:var(--surface);border:1px solid var(--border);padding:2.5rem;position:relative;transition:all .4s;border-radius:8px}
.review-card:hover{border-color:var(--border-glow);transform:translateY(-5px);box-shadow:0 20px 60px rgba(0,0,0,.4)}
.review-card::before{content:'\201C';font-family:var(--font-h);font-size:5rem;color:rgba(220,20,60,.08);position:absolute;top:.5rem;left:1.5rem;line-height:1}
.review-stars{color:var(--gold);font-size:.8rem;margin-bottom:1.2rem;letter-spacing:2px;display:flex;gap:2px}
.review-text{font-size:.92rem;color:var(--text-muted);line-height:1.8;margin-bottom:1.5rem;font-style:italic}
.review-author{font-weight:700;font-size:.88rem;color:var(--white)}
.review-location{font-size:.75rem;color:var(--text-muted);margin-top:.3rem}

/* --- Newsletter --- */
.newsletter-section{position:relative;padding:6rem 0;background:linear-gradient(135deg,var(--surface) 0%,var(--surface-2) 100%);border-top:1px solid var(--border);border-bottom:1px solid var(--border);overflow:hidden}
.newsletter-section::before{content:'';position:absolute;top:-50%;left:50%;transform:translateX(-50%);width:800px;height:800px;background:radial-gradient(circle,var(--crimson-glow) 0%,transparent 70%);opacity:.25;pointer-events:none}
.newsletter-content{position:relative;z-index:2;text-align:center;max-width:600px;margin:auto}
.newsletter-title{font-family:var(--font-display);font-size:clamp(1.8rem,4vw,2.8rem);font-weight:700;color:var(--white);margin-bottom:.8rem}
.newsletter-desc{color:var(--text-muted);font-size:.95rem;margin-bottom:2.5rem;line-height:1.7}
.newsletter-form{display:flex;gap:0;max-width:500px;margin:auto}
.newsletter-form input{flex:1;padding:1.2rem 1.5rem;background:var(--surface-3);border:2px solid var(--border);border-right:none;color:var(--white);font-family:var(--font-b);font-size:.9rem;outline:none;transition:all .3s;border-radius:100px 0 0 100px}
.newsletter-form input::placeholder{color:var(--text-muted)}
.newsletter-form input:focus{border-color:var(--crimson);box-shadow:0 0 20px var(--crimson-glow)}
.newsletter-form button{padding:1.2rem 2.5rem;background:linear-gradient(135deg,var(--crimson),var(--crimson-light));color:var(--white);border:none;font-family:var(--font-b);font-size:.78rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;cursor:pointer;transition:all .3s;border-radius:0 100px 100px 0}
.newsletter-form button:hover{background:linear-gradient(135deg,var(--crimson-light),var(--crimson-bright));box-shadow:0 8px 30px var(--crimson-glow)}

/* --- Footer --- */
.site-footer{background:var(--void);color:var(--text-muted);padding:5rem 0 2rem;border-top:1px solid var(--border)}
.footer-container{max-width:1400px;margin:auto;padding:0 2rem}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:3rem;margin-bottom:3rem}
.footer-brand{max-width:320px}
.footer-brand-name{font-family:var(--font-display);font-size:1.8rem;font-weight:700;color:var(--white);margin-bottom:1rem}
.footer-brand-name span{color:var(--crimson-bright)}
.footer-brand-desc{font-size:.85rem;line-height:1.8;margin-bottom:1.5rem}
.footer-social{display:flex;gap:12px}
.footer-social-link{width:40px;height:40px;border:1px solid var(--border);border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:.9rem;color:var(--text-muted);transition:all .3s}
.footer-social-link:hover{border-color:var(--crimson);color:var(--crimson-bright);transform:translateY(-3px);box-shadow:0 8px 25px var(--crimson-glow)}
.footer-col h4{color:var(--white);font-size:.72rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;margin-bottom:1.5rem}
.footer-col a{display:block;font-size:.85rem;color:var(--text-muted);padding:.4rem 0;transition:all .3s}
.footer-col a:hover{color:var(--gold);padding-left:.5rem}
.footer-bottom{border-top:1px solid var(--border);padding-top:2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-bottom p{font-size:.78rem;color:var(--text-muted)}
.footer-bottom-links{display:flex;gap:2rem}
.footer-bottom-links a{font-size:.78rem;color:var(--text-muted);transition:color .3s}
.footer-bottom-links a:hover{color:var(--gold)}

/* --- Toast Notification --- */
.toast-notification{position:fixed;bottom:2rem;right:2rem;z-index:9999;background:var(--surface-3);color:var(--white);padding:1.2rem 1.8rem;border:1px solid var(--border-light);border-left:4px solid var(--crimson-bright);font-size:.85rem;display:flex;align-items:center;gap:.8rem;transform:translateX(150%);transition:transform .5s cubic-bezier(.34,1.56,.64,1);box-shadow:0 20px 60px rgba(0,0,0,.6);backdrop-filter:blur(20px);border-radius:8px;max-width:350px}
.toast-notification.show{transform:translateX(0)}
.toast-icon{color:var(--crimson-bright);font-size:1.2rem}

/* --- Scroll Reveal --- */
.reveal-element{opacity:0;transform:translateY(50px);transition:opacity .8s ease,transform .8s ease}
.reveal-element.visible{opacity:1;transform:translateY(0)}
.reveal-delay-1{transition-delay:.1s}
.reveal-delay-2{transition-delay:.2s}
.reveal-delay-3{transition-delay:.3s}
.reveal-delay-4{transition-delay:.4s}

/* --- Back to Top --- */
.back-to-top{position:fixed;bottom:2rem;right:2rem;z-index:998;width:50px;height:50px;border-radius:50%;background:linear-gradient(135deg,var(--crimson),var(--gold));color:var(--white);display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:1.1rem;opacity:0;visibility:hidden;transform:translateY(20px);transition:all .4s;box-shadow:0 8px 30px var(--crimson-glow);border:none}
.back-to-top.visible{opacity:1;visibility:visible;transform:translateY(0)}
.back-to-top:hover{transform:translateY(-3px) scale(1.1);box-shadow:0 12px 40px var(--crimson-glow),0 0 60px var(--gold-glow)}

/* --- Responsive --- */
@media(max-width:1200px){
  .products-grid{grid-template-columns:repeat(3,1fr)}
  .category-grid{grid-template-columns:repeat(4,1fr)}
  .category-card:first-child,.category-card:nth-child(2){grid-column:span 2}
}
@media(max-width:1024px){
  .features-grid{grid-template-columns:repeat(2,1fr)}
  .footer-grid{grid-template-columns:1fr 1fr}
  .nav-menu{display:none}
  .mobile-toggle{display:flex}
}
@media(max-width:768px){
  .category-grid{grid-template-columns:1fr 1fr}
  .category-card:first-child,.category-card:nth-child(2){grid-column:span 1;aspect-ratio:3/4}
  .products-grid{grid-template-columns:repeat(2,1fr);gap:12px}
  .reviews-grid{grid-template-columns:1fr}
  .features-grid{grid-template-columns:1fr}
  .footer-grid{grid-template-columns:1fr}
  .footer-bottom{flex-direction:column;text-align:center}
  .hero-stats{gap:2rem}
  .hero-actions{flex-direction:column;align-items:center}
  .newsletter-form{flex-direction:column;gap:.8rem}
  .newsletter-form input{border-right:2px solid var(--border);border-radius:100px}
  .newsletter-form button{border-radius:100px}
  .lookbook-section{height:60vh;min-height:400px}
  .lookbook-content{padding:0 2rem}
}
@media(max-width:480px){
  .products-grid{grid-template-columns:1fr}
  .product-quick-actions{opacity:1;transform:none}
  .product-add-to-bag{transform:none}
  .category-grid{grid-template-columns:1fr}
}
</style>
</head>
<body>

<!-- ========== COSMIC BACKGROUND ========== -->
<div class="cosmic-bg">
  <div class="cosmic-orb orb-1"></div>
  <div class="cosmic-orb orb-2"></div>
  <div class="cosmic-orb orb-3"></div>
</div>
<div class="star-field" id="starField"></div>

<!-- ========== THE ENTRANCE ========== -->
<div id="theEntrance">
  <canvas class="entrance-canvas" id="entranceCanvas"></canvas>
  <div class="entrance-content">
    <div class="logo-reveal" id="logoReveal">
      <div class="logo-ring logo-ring-1"></div>
      <div class="logo-ring logo-ring-2"></div>
      <div class="logo-ring logo-ring-3"></div>
      <div class="logo-4">4</div>
      <div class="logo-particles" id="logoParticles"></div>
    </div>
    <div class="entrance-text">
      <div class="tagline">Where Fashion Breathes</div>
      <div class="sub">Cameroon's Premier Destination</div>
    </div>
    <div class="entrance-line"></div>
  </div>
  <div class="curtain-system" id="curtainSystem">
    <div class="curtain curtain-left">
      <div class="curtain-pattern"></div>
      <div class="curtain-edge"></div>
      <div class="curtain-logo">ACT4</div>
    </div>
    <div class="curtain curtain-right">
      <div class="curtain-pattern"></div>
      <div class="curtain-edge"></div>
      <div class="curtain-logo">ACT4</div>
    </div>
  </div>
  <div id="skipEntrance">Enter Fashion <i class="fas fa-arrow-right" style="margin-left:.5rem;font-size:.6rem"></i></div>
</div>

<!-- ========== MAIN CONTENT ========== -->
<div id="mainContent">

  <!-- Navigation -->
  <nav id="fashionNav">
    <div class="nav-container">
      <a href="<?= $base_url ?>" class="nav-brand">
        <div class="nav-brand-icon">4</div>
        <div class="nav-brand-text">ACT<span>4</span></div>
      </a>
      <div class="nav-menu">
        <a href="#collections">Collections</a>
        <a href="#newArrivals">New In</a>
        <a href="#editorial">Editorial</a>
        <a href="#reviews">Reviews</a>
      </div>
      <div class="nav-actions">
        <div class="nav-action-btn" title="Search"><i class="fas fa-search"></i></div>
        <div class="nav-action-btn" title="Wishlist"><i class="far fa-heart"></i></div>
        <div class="nav-action-btn" title="Cart" id="cartBtn">
          <i class="fas fa-shopping-bag"></i>
          <span class="cart-count" id="cartCount">0</span>
        </div>
        <div class="mobile-toggle" id="mobileToggle">
          <span></span><span></span><span></span>
        </div>
      </div>
    </div>
  </nav>

  <!-- Mobile Nav -->
  <div class="mobile-nav" id="mobileNav">
    <div class="mobile-nav-close" id="mobileNavClose"><i class="fas fa-times"></i></div>
    <a href="#collections" onclick="closeMobileNav()">Collections</a>
    <a href="#newArrivals" onclick="closeMobileNav()">New In</a>
    <a href="#editorial" onclick="closeMobileNav()">Editorial</a>
    <a href="#reviews" onclick="closeMobileNav()">Reviews</a>
  </div>

  <!-- Hero Section -->
  <section class="hero-section">
    <div class="hero-bg-video"></div>
    <div class="hero-overlay"></div>
    <div class="hero-grid-overlay"></div>
    <div class="hero-content">
      <div class="hero-badge">
        <i class="fas fa-fire"></i>
        <span>New Season 2025</span>
      </div>
      <h1 class="hero-title">
        <span class="line-1">Define Your</span>
        <span class="line-2">
          <span class="gradient-text">Signature Style</span>
          <span class="glow-behind"></span>
        </span>
      </h1>
      <p class="hero-desc">Curated fashion from global runways, delivered to your doorstep across Cameroon. <strong>Premium quality</strong>, transparent pricing, zero stress.</p>
      <div class="hero-actions">
        <a href="#collections" class="btn-fire">
          <i class="fas fa-bolt"></i>
          <span>Shop Women</span>
        </a>
        <a href="#collections" class="btn-gold">
          <i class="fas fa-crown"></i>
          <span>Shop Men</span>
        </a>
      </div>
      <div class="hero-stats">
        <div class="hero-stat">
          <div class="hero-stat-num">500+</div>
          <span class="hero-stat-label">Products</span>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-num">10K+</div>
          <span class="hero-stat-label">Happy Clients</span>
        </div>
        <div class="hero-stat">
          <div class="hero-stat-num">24hr</div>
          <span class="hero-stat-label">Fast Delivery</span>
        </div>
      </div>
    </div>
    <div class="scroll-hint">
      <span>Scroll to Explore</span>
      <i class="fas fa-chevron-down"></i>
    </div>
  </section>

  <!-- Marquee -->
  <div class="fashion-marquee">
    <div class="marquee-track">
      <span class="marquee-item">New Arrivals<span class="sep">◆</span></span>
      <span class="marquee-item">Free Nationwide Delivery<span class="sep">◆</span></span>
      <span class="marquee-item">Premium Quality<span class="sep">◆</span></span>
      <span class="marquee-item">ACT4 Fashion<span class="sep">◆</span></span>
      <span class="marquee-item">Secure Payments<span class="sep">◆</span></span>
      <span class="marquee-item">MTN MoMo & Orange Money<span class="sep">◆</span></span>
      <span class="marquee-item">New Arrivals<span class="sep">◆</span></span>
      <span class="marquee-item">Free Nationwide Delivery<span class="sep">◆</span></span>
      <span class="marquee-item">Premium Quality<span class="sep">◆</span></span>
      <span class="marquee-item">ACT4 Fashion<span class="sep">◆</span></span>
      <span class="marquee-item">Secure Payments<span class="sep">◆</span></span>
      <span class="marquee-item">MTN MoMo & Orange Money<span class="sep">◆</span></span>
    </div>
  </div>

  <!-- Collections -->
  <section class="fashion-section" id="collections">
    <div class="section-container">
      <div class="section-header reveal-element">
        <span class="section-eyebrow">Explore</span>
        <h2 class="section-heading">Shop by <em>Collection</em></h2>
        <p class="section-sub">From streetwear to haute couture, discover pieces that speak to your soul.</p>
        <div class="section-divider"></div>
      </div>
      <div class="category-grid">
        <?php
        $ci = 0;
        foreach ($categories as $cat):
          $ci++;
          $wide = ($ci <= 2);
          $img = get_cat_img($cat, $base_url, $wide);
          $count = isset($cat['prod_count']) ? (int)$cat['prod_count'] : 0;
          $delay = 'reveal-delay-' . (($ci - 1) % 4 + 1);
        ?>
        <a href="<?= $base_url ?>/category/<?= urlencode($cat['slug']) ?>" class="category-card reveal-element <?= $delay ?>">
          <img src="<?= htmlspecialchars($img) ?>" alt="<?= htmlspecialchars($cat['name']) ?>" loading="lazy">
          <div class="category-card-overlay">
            <div class="category-card-name"><?= htmlspecialchars($cat['name']) ?></div>
            <div class="category-card-count"><?= $count ?> Items</div>
            <div class="category-card-cta">Explore <i class="fas fa-arrow-right"></i></div>
          </div>
        </a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- New Arrivals -->
  <section class="fashion-section" id="newArrivals" style="background:var(--surface)">
    <div class="section-container">
      <div class="section-header reveal-element">
        <span class="section-eyebrow">Just Dropped</span>
        <h2 class="section-heading">Latest <em>Arrivals</em></h2>
        <p class="section-sub">Fresh from the atelier. These pieces won't stay in stock for long.</p>
        <div class="section-divider"></div>
      </div>
      <?php if (empty($products)): ?>
        <p class="reveal-element" style="text-align:center;color:var(--text-muted)">New products arriving soon. Stay tuned for the drop!</p>
      <?php else: ?>
      <div class="products-grid">
        <?php
        $pi = 0;
        foreach ($products as $prod):
          $pi++;
          $img = get_prod_img($prod, $base_url, $pi - 1);
          $badge_html = '';
          $has_sale = (!empty($prod['sale_price']) && (float)$prod['sale_price'] < (float)$prod['price']);
          if ($has_sale) {
            $badge_html = '<span class="product-badge badge-sale">Sale</span>';
          } elseif (!empty($prod['is_featured']) || !empty($prod['featured'])) {
            $badge_html = '<span class="product-badge badge-trending">Trending</span>';
          } elseif (!empty($prod['created_at']) && (time() - strtotime($prod['created_at'])) < 604800) {
            $badge_html = '<span class="product-badge badge-new">New</span>';
          }
          $display_price = $has_sale ? number_format((float)$prod['sale_price'], 0) : number_format((float)$prod['price'], 0);
          $old_price = $has_sale ? '<span class="old-price">' . number_format((float)$prod['price'], 0) . '</span>' : '';
          $slug = !empty($prod['slug']) ? $prod['slug'] : $prod['id'];
          $cat_name = !empty($prod['cat_name']) ? htmlspecialchars($prod['cat_name']) : '';
        ?>
        <div class="product-card" data-delay="<?= (($pi - 1) % 4) * 100 ?>">
          <div class="product-card-image">
            <?= $badge_html ?>
            <img src="<?= htmlspecialchars($img) ?>" alt="<?= htmlspecialchars($prod['name']) ?>" loading="lazy">
            <div class="product-quick-actions">
              <button class="quick-action-btn" onclick="event.stopPropagation();toggleWishlist(this)" title="Wishlist"><i class="far fa-heart"></i></button>
              <a href="<?= $base_url ?>/product/<?= urlencode($slug) ?>" class="quick-action-btn" title="View"><i class="far fa-eye"></i></a>
            </div>
            <div class="product-add-to-bag" onclick="addToBag('<?= addslashes(htmlspecialchars($prod['name'])) ?>')">
              <i class="fas fa-shopping-bag" style="margin-right:.5rem"></i>Add to Bag
            </div>
          </div>
          <div class="product-info">
            <?php if ($cat_name): ?><div class="product-category-label"><?= $cat_name ?></div><?php endif; ?>
            <div class="product-name"><?= htmlspecialchars($prod['name']) ?></div>
            <div class="product-price"><?= $display_price ?> XAF <?= $old_price ?></div>
          </div>
        </div>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
  </section>

  <!-- Lookbook / Editorial -->
  <section class="lookbook-section reveal-element" id="editorial">
    <div class="lookbook-bg"></div>
    <div class="lookbook-gradient"></div>
    <div class="lookbook-content">
      <div class="lookbook-eyebrow">Spring / Summer 2025</div>
      <h2 class="lookbook-title">The <span>Editorial</span></h2>
      <p class="lookbook-desc">Bold silhouettes meet timeless elegance. Explore our curated editorial selection — pieces that transition effortlessly from day to night, making every moment a statement.</p>
      <a href="#newArrivals" class="btn-fire">
        <i class="fas fa-arrow-right"></i>
        <span>Explore Collection</span>
      </a>
    </div>
  </section>

  <!-- Features -->
  <section class="features-strip">
    <div class="features-grid reveal-element">
      <div class="feature-item">
        <div class="feature-icon"><i class="fas fa-truck-fast"></i></div>
        <div class="feature-title">Fast Delivery</div>
        <div class="feature-desc">Nationwide delivery to all 10 regions. Track your order in real-time.</div>
      </div>
      <div class="feature-item">
        <div class="feature-icon"><i class="fas fa-shield-halved"></i></div>
        <div class="feature-title">Secure Payment</div>
        <div class="feature-desc">MTN MoMo, Orange Money, or Bank Transfer. 100% secure transactions.</div>
      </div>
      <div class="feature-item">
        <div class="feature-icon"><i class="fas fa-gem"></i></div>
        <div class="feature-title">Premium Quality</div>
        <div class="feature-desc">Sourced from trusted international retailers. Zero compromises.</div>
      </div>
      <div class="feature-item">
        <div class="feature-icon"><i class="fas fa-headset"></i></div>
        <div class="feature-title">24/7 Support</div>
        <div class="feature-desc">Our team is always here to help via WhatsApp or phone.</div>
      </div>
    </div>
  </section>

  <!-- Reviews -->
  <section class="fashion-section" id="reviews">
    <div class="section-container">
      <div class="section-header reveal-element">
        <span class="section-eyebrow">Testimonials</span>
        <h2 class="section-heading">What Our <em>Clients Say</em></h2>
        <p class="section-sub">Real stories from real fashion lovers across Cameroon.</p>
        <div class="section-divider"></div>
      </div>
      <div class="reviews-grid">
        <?php
        $reviews = [
          ['text'=>'The quality of the dresses exceeded my expectations. Delivery to Douala was faster than I imagined. ACT4 is now my go-to fashion store.','stars'=>5,'name'=>'Ambe T.','loc'=>'Douala'],
          ['text'=>'I ordered sneakers and they arrived in perfect condition with original packaging. The tracking updates made me feel secure throughout.','stars'=>4,'name'=>'Sarah M.','loc'=>'Buea'],
          ['text'=>'Customer support helped me find the perfect blazer for an event. The fit was impeccable. Will definitely order more.','stars'=>5,'name'=>'Jean Paul K.','loc'=>'Yaoundé'],
        ];
        $ri = 0;
        foreach ($reviews as $r):
          $ri++;
          $delay = 'reveal-delay-' . $ri;
          $stars_html = '';
          for ($s = 0; $s < 5; $s++) {
            $stars_html .= $s < $r['stars'] ? '<i class="fas fa-star"></i>' : '<i class="far fa-star"></i>';
          }
        ?>
        <div class="review-card reveal-element <?= $delay ?>">
          <div class="review-stars"><?= $stars_html ?></div>
          <p class="review-text">"<?= htmlspecialchars($r['text']) ?>"</p>
          <div class="review-author"><?= htmlspecialchars($r['name']) ?></div>
          <div class="review-location"><i class="fas fa-map-marker-alt" style="margin-right:.3rem"></i><?= htmlspecialchars($r['loc']) ?></div>
        </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Newsletter -->
  <section class="newsletter-section reveal-element">
    <div class="section-container">
      <div class="newsletter-content">
        <h3 class="newsletter-title">Stay in the Loop</h3>
        <p class="newsletter-desc">Get early access to new drops, exclusive deals, and style inspiration delivered to your inbox.</p>
        <form class="newsletter-form" onsubmit="return handleNewsletter(event)">
          <input type="email" placeholder="Enter your email address" required>
          <button type="submit">Subscribe</button>
        </form>
      </div>
    </div>
  </section>

  <!-- Footer -->
  <footer class="site-footer">
    <div class="footer-container">
      <div class="footer-grid">
        <div class="footer-brand">
          <div class="footer-brand-name">ACT<span>4</span></div>
          <p class="footer-brand-desc">Cameroon's trusted fashion destination. Premium imports, fast delivery, exceptional style that speaks to who you are.</p>
          <div class="footer-social">
            <a href="#" class="footer-social-link" title="WhatsApp"><i class="fab fa-whatsapp"></i></a>
            <a href="#" class="footer-social-link" title="Instagram"><i class="fab fa-instagram"></i></a>
            <a href="#" class="footer-social-link" title="Facebook"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="footer-social-link" title="TikTok"><i class="fab fa-tiktok"></i></a>
          </div>
        </div>
        <div class="footer-col">
          <h4>Shop</h4>
          <?php foreach (array_slice($categories, 0, 6) as $fc): ?>
          <a href="<?= $base_url ?>/category/<?= urlencode($fc['slug']) ?>"><?= htmlspecialchars($fc['name']) ?></a>
          <?php endforeach; ?>
        </div>
        <div class="footer-col">
          <h4>Help</h4>
          <a href="<?= $base_url ?>/guide.php">Delivery Guide</a>
          <a href="<?= $base_url ?>/returns.php">Returns Policy</a>
          <a href="<?= $base_url ?>/track.php">Track Order</a>
          <a href="<?= $base_url ?>/faq.php">FAQ</a>
          <a href="<?= $base_url ?>/contact.php">Contact Us</a>
        </div>
        <div class="footer-col">
          <h4>Legal</h4>
          <a href="<?= $base_url ?>/privacy.php">Privacy Policy</a>
          <a href="<?= $base_url ?>/terms.php">Terms of Service</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; <?= date('Y') ?> ACT4. All rights reserved.</p>
        <div class="footer-bottom-links">
          <a href="<?= $base_url ?>/privacy.php">Privacy</a>
          <a href="<?= $base_url ?>/terms.php">Terms</a>
        </div>
      </div>
    </div>
  </footer>
</div>

<!-- Back to Top -->
<button class="back-to-top" id="backToTop" title="Back to top"><i class="fas fa-chevron-up"></i></button>

<!-- Toast -->
<div class="toast-notification" id="toast">
  <i class="fas fa-check-circle toast-icon"></i>
  <span id="toastMessage"></span>
</div>

<script>
let cartItems = 0;

// ========== STARS BACKGROUND ==========
(function() {
  const field = document.getElementById('starField');
  if (!field) return;
  for (let i = 0; i < 60; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    star.style.animationDuration = (2 + Math.random() * 3) + 's';
    star.style.width = (1 + Math.random() * 2) + 'px';
    star.style.height = star.style.width;
    field.appendChild(star);
  }
})();

// ========== ENTRANCE ANIMATION ==========
function runEntrance() {
  const canvas = document.getElementById('entranceCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  const particles = [];
  const particleCount = Math.min(80, Math.floor(window.innerWidth / 20));
  
  class EntranceParticle {
    constructor() { this.reset(true); }
    reset(init) {
      this.x = Math.random() * canvas.width;
      this.y = init ? Math.random() * canvas.height : canvas.height + 20;
      this.size = Math.random() * 2 + .5;
      this.vy = -(Math.random() * 1.5 + .5);
      this.vx = (Math.random() - .5) * .5;
      this.opacity = Math.random() * .6 + .2;
      this.color = Math.random() > .5 ? '#C9A96E' : '#DC143C';
      this.life = 1;
      this.decay = Math.random() * .003 + .001;
    }
    update() {
      this.y += this.vy;
      this.x += this.vx;
      this.life -= this.decay;
      if (this.life <= 0 || this.y < -20) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.color;
      ctx.globalAlpha = this.opacity * this.life;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  
  for (let i = 0; i < particleCount; i++) particles.push(new EntranceParticle());
  
  let running = true;
  function animate() {
    if (!running) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  }
  animate();
  
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
  
  // Logo particles burst
  setTimeout(() => {
    const container = document.getElementById('logoParticles');
    if (!container) return;
    for (let i = 0; i < 20; i++) {
      const particle = document.createElement('div');
      particle.className = 'logo-particle';
      const angle = (i / 20) * Math.PI * 2;
      const distance = 80 + Math.random() * 40;
      particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
      particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
      particle.style.left = '50%';
      particle.style.top = '50%';
      particle.style.background = Math.random() > .5 ? 'var(--gold)' : 'var(--crimson-bright)';
      container.appendChild(particle);
    }
  }, 3000);
  
  const entrance = document.getElementById('theEntrance');
  const content = document.querySelector('.entrance-content');
  const curtains = document.getElementById('curtainSystem');
  const mainContent = document.getElementById('mainContent');
  let completed = false;
  
  function complete() {
    if (completed) return;
    completed = true;
    content.classList.add('hide');
    setTimeout(() => curtains.classList.add('show'), 500);
    setTimeout(() => curtains.classList.add('open'), 1000);
    setTimeout(() => { 
      mainContent.classList.add('visible'); 
      initScrollReveal();
      initProductAnimations();
    }, 2000);
    setTimeout(() => { 
      entrance.classList.add('dead'); 
      running = false;
      setTimeout(() => entrance.remove(), 900); 
    }, 2800);
  }
  
  const autoTimer = setTimeout(complete, 5500);
  document.getElementById('skipEntrance').addEventListener('click', () => {
    clearTimeout(autoTimer);
    complete();
  });
}

// ========== SCROLL REVEAL ==========
function initScrollReveal() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
  
  document.querySelectorAll('.reveal-element').forEach(el => observer.observe(el));
}

// ========== PRODUCT CARD ANIMATIONS ==========
function initProductAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  
  document.querySelectorAll('.product-card').forEach(card => observer.observe(card));
}

// ========== CART & WISHLIST ==========
function addToBag(name) {
  cartItems++;
  const badge = document.getElementById('cartCount');
  badge.style.display = 'flex';
  badge.textContent = cartItems;
  badge.style.transform = 'scale(1.4)';
  setTimeout(() => badge.style.transform = 'scale(1)', 300);
  showToast(name + ' added to bag');
}

function toggleWishlist(btn) {
  const icon = btn.querySelector('i');
  if (icon.classList.contains('far')) {
    icon.classList.replace('far', 'fas');
    icon.style.color = '#DC143C';
    showToast('Added to wishlist');
  } else {
    icon.classList.replace('fas', 'far');
    icon.style.color = '';
    showToast('Removed from wishlist');
  }
}

function showToast(message) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMessage').textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

function handleNewsletter(e) {
  e.preventDefault();
  showToast('Subscribed successfully! Welcome to the ACT4 family.');
  e.target.querySelector('input').value = '';
  return false;
}

// ========== MOBILE NAV ==========
document.getElementById('mobileToggle').addEventListener('click', () => {
  document.getElementById('mobileNav').classList.add('open');
});

document.getElementById('mobileNavClose').addEventListener('click', closeMobileNav);

function closeMobileNav() {
  document.getElementById('mobileNav').classList.remove('open');
}

// ========== NAV SCROLL ==========
window.addEventListener('scroll', () => {
  const nav = document.getElementById('fashionNav');
  const backToTop = document.getElementById('backToTop');
  
  nav.classList.toggle('scrolled', window.scrollY > 80);
  backToTop.classList.toggle('visible', window.scrollY > 600);
});

document.getElementById('backToTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  if (sessionStorage.getItem('act4_entrance_seen')) {
    document.getElementById('theEntrance').remove();
    document.getElementById('mainContent').classList.add('visible');
    setTimeout(() => {
      initScrollReveal();
      initProductAnimations();
    }, 100);
  } else {
    runEntrance();
    sessionStorage.setItem('act4_entrance_seen', '1');
  }
});
</script>

<?php include 'includes/footer.php'; ?>