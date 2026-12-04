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

 $cat_images_map = [
    'women' => 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&h=1000&fit=crop&q=80',
    'men' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&h=1000&fit=crop&q=80',
    'shoe' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&h=1000&fit=crop&q=80',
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

function get_cat_img($cat, $base) {
    if (!empty($cat['image'])) return $base . '/assets/img/' . $cat['image'];
    global $cat_images_map;
    $slug = strtolower($cat['slug']);
    foreach ($cat_images_map as $key => $url) {
        if (strpos($slug, $key) !== false) return $url;
    }
    return 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=1000&fit=crop&q=80';
}

function get_prod_img($prod, $base, $i) {
    if (!empty($prod['image'])) return $base . '/assets/img/' . $prod['image'];
    global $prod_images;
    return isset($prod_images[$i]) ? $prod_images[$i] : $prod_images[0];
}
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
  --void:#050505;
  --surface:#0c0c0c;
  --surface-2:#161616;
  --surface-3:#222222;
  --white:#f5f0ea;
  --text:#e8e2da;
  --text-muted:#8a8078;
  --crimson:#8B1A1A;
  --crimson-light:#B22222;
  --crimson-bright:#DC143C;
  --crimson-glow:rgba(220,20,60,.4);
  --gold:#C9A96E;
  --gold-light:#D4B896;
  --champagne:#F7E7CE;
  --border:rgba(201,169,110,.1);
  --border-light:rgba(201,169,110,.2);
  --font-display:'Syne',sans-serif;
  --font-h:'Playfair Display',serif;
  --font-b:'Manrope',sans-serif;
}
html{scroll-behavior:smooth}
body{font-family:var(--font-b);background:var(--void);color:var(--text);overflow-x:hidden}

a{color:inherit;text-decoration:none}
img{display:block;max-width:100%;height:100%;object-fit:cover}
::selection{background:var(--crimson-bright);color:var(--champagne)}
::-webkit-scrollbar{width:6px}
::-webkit-scrollbar-track{background:var(--void)}
::-webkit-scrollbar-thumb{background:linear-gradient(180deg,var(--crimson),var(--gold));border-radius:10px}

/* ========== LIQUID BACKGROUND & SPOTLIGHT ========== */
.dynamic-bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden}
.blob{position:absolute;border-radius:50%;filter:blur(80px);opacity:.4;will-change:transform}
.blob-1{width:500px;height:500px;background:var(--crimson);top:-10%;left:-10%;animation:blobMove1 20s ease-in-out infinite}
.blob-2{width:600px;height:600px;background:var(--gold);bottom:-15%;right:-10%;animation:blobMove2 25s ease-in-out infinite}
@keyframes blobMove1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(100px,50px) scale(1.1)}66%{transform:translate(-50px,100px) scale(.9)}}
@keyframes blobMove2{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-80px,-60px) scale(.9)}66%{transform:translate(60px,-80px) scale(1.1)}}

.cursor-spotlight{position:fixed;width:600px;height:600px;border-radius:50%;pointer-events:none;z-index:1;background:radial-gradient(circle, rgba(201,169,110,.07) 0%, transparent 70%);transform:translate(-50%,-50%);transition:opacity .3s;mix-blend-mode:screen}

/* ========== ENTRANCE: GLITCH TEXT ========== */
#theEntrance{position:fixed;inset:0;z-index:10000;background:var(--void);display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2rem}
#theEntrance.dead{animation:entranceExit 1s cubic-bezier(.77,0,.175,1) forwards}
@keyframes entranceExit{to{clip-path:circle(0% at 50% 50%); opacity:0}}

.glitch-wrapper{position:relative;font-family:var(--font-display);font-size:clamp(6rem,15vw,12rem);font-weight:800;color:var(--white);letter-spacing:-.05em}
.glitch{position:relative;display:inline-block}
.glitch::before,.glitch::after{content:attr(data-text);position:absolute;top:0;left:0;width:100%;height:100%;background:var(--void)}
.glitch::before{left:2px;text-shadow:-2px 0 var(--crimson-bright);animation:glitch-anim-1 2s infinite linear alternate-reverse;clip-path:polygon(0 0, 100% 0, 100% 45%, 0 45%)}
.glitch::after{left:-2px;text-shadow:2px 0 var(--gold);animation:glitch-anim-2 2s infinite linear alternate-reverse;clip-path:polygon(0 60%, 100% 60%, 100% 100%, 0 100%)}
@keyframes glitch-anim-1{0%{clip-path:polygon(0 20%, 100% 20%, 100% 40%, 0 40%)}20%{clip-path:polygon(0 60%, 100% 60%, 100% 80%, 0 80%)}40%{clip-path:polygon(0 10%, 100% 10%, 100% 30%, 0 30%)}60%{clip-path:polygon(0 70%, 100% 70%, 100% 90%, 0 90%)}80%{clip-path:polygon(0 40%, 100% 40%, 100% 60%, 0 60%)}100%{clip-path:polygon(0 80%, 100% 80%, 100% 100%, 0 100%)}}
@keyframes glitch-anim-2{0%{clip-path:polygon(0 80%, 100% 80%, 100% 100%, 0 100%)}20%{clip-path:polygon(0 0, 100% 0, 100% 20%, 0 20%)}40%{clip-path:polygon(0 50%, 100% 50%, 100% 70%, 0 70%)}60%{clip-path:polygon(0 10%, 100% 10%, 100% 30%, 0 30%)}80%{clip-path:polygon(0 60%, 100% 60%, 100% 80%, 0 80%)}100%{clip-path:polygon(0 30%, 100% 30%, 100% 50%, 0 50%)}}

.entrance-sub{font-family:var(--font-h);font-style:italic;color:var(--gold);font-size:1.2rem;opacity:0;animation:fadeUp .8s ease forwards .5s;letter-spacing:.1em}
@keyframes fadeUp{to{opacity:1;transform:translateY(0)}}
.entrance-sub{transform:translateY(20px)}

#skipEntrance{position:absolute;bottom:40px;font-size:.7rem;letter-spacing:.3em;text-transform:uppercase;color:var(--text-muted);border:1px solid var(--border);padding:1rem 2.5rem;border-radius:50px;transition:all .3s;cursor:pointer;background:transparent}
#skipEntrance:hover{color:var(--champagne);border-color:var(--gold);box-shadow:0 0 30px rgba(201,169,110,.2)}

/* ========== MAIN CONTENT ========== */
#mainContent{opacity:0;transition:opacity 1s ease 0.2s}
#mainContent.visible{opacity:1}

/* --- Navigation --- */
nav{position:fixed;top:0;left:0;right:0;z-index:1000;padding:1.5rem 0;transition:all .4s}
nav.scrolled{background:rgba(5,5,5,.9);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);padding:1rem 0}
.nav-inner{max-width:1400px;margin:auto;padding:0 2rem;display:flex;align-items:center;justify-content:space-between}
.nav-logo{font-family:var(--font-display);font-size:1.8rem;font-weight:800;color:var(--white);display:flex;align-items:center;gap:10px}
.nav-logo span{color:var(--crimson-bright);text-shadow:0 0 20px var(--crimson-glow)}
.nav-links{display:flex;gap:3rem}
.nav-links a{font-size:.75rem;font-weight:600;letter-spacing:.15em;text-transform:uppercase;color:var(--text-muted);position:relative;padding:.5rem 0;transition:color .3s}
.nav-links a:hover{color:var(--white)}
.nav-links a::after{content:'';position:absolute;bottom:0;left:0;width:0;height:2px;background:var(--crimson-bright);transition:width .3s}
.nav-links a:hover::after{width:100%}
.nav-icons{display:flex;gap:1.5rem}
.nav-icon{color:var(--text-muted);font-size:1rem;position:relative;transition:color .3s}
.nav-icon:hover{color:var(--crimson-bright)}
.cart-badge{position:absolute;top:-8px;right:-8px;background:var(--gold);color:var(--void);font-size:.5rem;font-weight:800;width:16px;height:16px;border-radius:50%;display:none;align-items:center;justify-content:center}
.mobile-menu-btn{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:5px}
.mobile-menu-btn span{width:24px;height:2px;background:var(--white);display:block}

/* --- Hero: Kinetic Typography --- */
.hero{min-height:100vh;display:flex;align-items:center;position:relative;overflow:hidden;padding:0 2rem}
.hero-bg{position:absolute;inset:0;z-index:0}
.hero-bg img{width:100%;height:100%;filter:brightness(.3) contrast(1.2) grayscale(50%);transform:scale(1.1);transition:transform 10s ease-out}
.hero.visible .hero-bg img{transform:scale(1)}
.hero-overlay{position:absolute;inset:0;background:linear-gradient(to right, rgba(5,5,5,.95) 0%, rgba(5,5,5,.6) 50%, rgba(5,5,5,.95) 100%);z-index:1}

.hero-content{position:relative;z-index:2;max-width:900px}
.hero-tag{display:inline-block;font-size:.7rem;letter-spacing:.4em;text-transform:uppercase;color:var(--gold);border:1px solid var(--border-light);padding:.8rem 1.5rem;border-radius:50px;margin-bottom:2rem;opacity:0;transform:translateY(20px);transition:all .8s ease .2s}
.hero.visible .hero-tag{opacity:1;transform:translateY(0)}

.hero-title{font-family:var(--font-display);font-size:clamp(3.5rem,9vw,8rem);font-weight:800;line-height:.9;margin-bottom:2rem;color:var(--white)}
.hero-char{display:inline-block;opacity:0;transform:translateY(100%) rotateX(-80deg);transition:all .6s cubic-bezier(.2,.8,.2,1);transform-origin:bottom}
.hero.visible .hero-char{opacity:1;transform:translateY(0) rotateX(0deg)}
.hero-title .word-break{display:inline-block;width:10px}

.hero-desc{font-size:1.1rem;color:var(--text-muted);max-width:500px;margin-bottom:3rem;line-height:1.8;opacity:0;transform:translateX(-30px);transition:all .8s ease 1.2s}
.hero.visible .hero-desc{opacity:1;transform:translateX(0)}

.hero-cta{display:flex;gap:1.5rem;opacity:0;transform:translateY(20px);transition:all .8s ease 1.4s}
.hero.visible .hero-cta{opacity:1;transform:translateY(0)}

.btn-primary{padding:1.2rem 3rem;background:var(--crimson-bright);color:var(--white);font-family:var(--font-b);font-size:.8rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;border:none;position:relative;overflow:hidden;transition:all .3s}
.btn-primary:hover{box-shadow:0 0 40px var(--crimson-glow);transform:translateY(-3px)}
.btn-primary::after{content:'';position:absolute;inset:0;background:linear-gradient(120deg, transparent 30%, rgba(255,255,255,.3) 50%, transparent 70%);transform:translateX(-100%);transition:transform .6s}
.btn-primary:hover::after{transform:translateX(100%)}

.btn-outline{padding:1.2rem 3rem;background:transparent;color:var(--gold);font-family:var(--font-b);font-size:.8rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;border:1px solid var(--gold);transition:all .3s}
.btn-outline:hover{background:var(--gold);color:var(--void);transform:translateY(-3px);box-shadow:0 10px 30px rgba(201,169,110,.3)}

/* --- Marquee --- */
.marquee{border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:1.2rem 0;overflow:hidden;white-space:nowrap}
.marquee-inner{display:inline-flex;animation:scroll 30s linear infinite}
.marquee-item{font-size:.75rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);padding:0 3rem;display:flex;align-items:center;gap:3rem}
.marquee-item::after{content:'◆';color:var(--crimson-bright);font-size:.5rem}
@keyframes scroll{to{transform:translateX(-50%)}}

/* --- Asymmetric Editorial Grid --- */
.editorial-section{padding:8rem 2rem;max-width:1400px;margin:auto}
.section-label{font-size:.7rem;letter-spacing:.4em;text-transform:uppercase;color:var(--crimson-bright);font-weight:700;margin-bottom:1rem}
.section-title{font-family:var(--font-display);font-size:clamp(2.5rem,5vw,4rem);font-weight:700;color:var(--white);margin-bottom:3rem;line-height:1.1}
.section-title em{font-family:var(--font-h);font-style:italic;color:var(--gold);font-weight:400}

.mag-grid{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:auto auto;gap:1.5rem}
.mag-card{position:relative;overflow:hidden;background:var(--surface);border:1px solid var(--border)}
.mag-card.tall{grid-row:span 2}
.mag-card.wide{grid-column:span 2}

.mag-img-wrap{position:relative;width:100%;height:100%;overflow:hidden}
.mag-img-reveal{position:absolute;inset:0;transform:scale(1.2);filter:brightness(.7);transition:all 1.2s cubic-bezier(.25,.8,.25,1)}
.mag-card.in-view .mag-img-reveal{transform:scale(1);filter:brightness(.85)}
.mag-img-mask{position:absolute;inset:0;background:var(--void);transform-origin:left;transition:transform 1s cubic-bezier(.77,0,.175,1)}
.mag-card.in-view .mag-img-mask{transform:scaleX(0)}

.mag-content{position:absolute;bottom:0;left:0;right:0;padding:2rem;background:linear-gradient(to top, rgba(5,5,5,.9), transparent);transform:translateY(20px);opacity:0;transition:all .8s ease .4s}
.mag-card.in-view .mag-content{transform:translateY(0);opacity:1}
.mag-name{font-family:var(--font-display);font-size:1.5rem;font-weight:700;color:var(--white);margin-bottom:.5rem}
.mag-count{font-size:.7rem;color:var(--gold);letter-spacing:.2em;text-transform:uppercase}
.mag-arrow{position:absolute;top:1.5rem;right:1.5rem;width:40px;height:40px;border:1px solid rgba(255,255,255,.2);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--white);transform:translate(20px, -20px);opacity:0;transition:all .5s ease .6s}
.mag-card.in-view .mag-arrow{transform:translate(0,0);opacity:1}
.mag-card:hover .mag-arrow{background:var(--crimson-bright);border-color:var(--crimson-bright);transform:rotate(-45deg)}

/* --- Products: Glitch Reveal --- */
.products-section{padding:8rem 2rem;background:var(--surface);max-width:1400px;margin:auto}
.products-header{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:4rem;flex-wrap:wrap;gap:2rem}
.products-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}

.prod-card{opacity:0;transform:translateY(50px);transition:all .6s ease}
.prod-card.in-view{opacity:1;transform:translateY(0)}
.prod-card.in-view.glitch-in{animation:glitchReveal .4s ease}
@keyframes glitchReveal{0%{clip-path:inset(40% 0 60% 0);transform:translateX(-5px)}25%{clip-path:inset(10% 0 80% 0);transform:translateX(5px)}50%{clip-path:inset(80% 0 5% 0);transform:translateX(-3px)}75%{clip-path:inset(20% 0 20% 0);transform:translateX(3px)}100%{clip-path:inset(0 0 0 0);transform:translateX(0)}}

.prod-img-wrap{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--void);margin-bottom:1rem}
.prod-img-wrap img{transition:transform .8s ease;filter:grayscale(30%)}
.prod-card:hover .prod-img-wrap img{transform:scale(1.05);filter:grayscale(0%)}

.prod-overlay{position:absolute;inset:0;background:rgba(5,5,5,.7);display:flex;align-items:center;justify-content:center;gap:1rem;opacity:0;transition:opacity .3s}
.prod-card:hover .prod-overlay{opacity:1}
.prod-btn{width:50px;height:50px;border-radius:50%;background:var(--white);color:var(--void);display:flex;align-items:center;justify-content:center;font-size:1rem;transform:translateY(20px);transition:all .3s;cursor:pointer;border:none}
.prod-card:hover .prod-btn{transform:translateY(0)}
.prod-btn:hover{background:var(--crimson-bright);color:var(--white);transform:scale(1.1) translateY(0)!important}

.prod-tag{position:absolute;top:1rem;left:1rem;background:var(--crimson-bright);color:var(--white);font-size:.6rem;font-weight:700;padding:.3rem .8rem;letter-spacing:.1em;text-transform:uppercase}
.prod-cat{font-size:.7rem;color:var(--text-muted);letter-spacing:.15em;text-transform:uppercase;margin-bottom:.3rem}
.prod-name{font-size:1rem;font-weight:600;color:var(--white);margin-bottom:.5rem;transition:color .3s}
.prod-card:hover .prod-name{color:var(--gold)}
.prod-price{font-family:var(--font-display);font-weight:700;font-size:1.1rem}
.prod-old{font-size:.8rem;color:var(--text-muted);text-decoration:line-through;font-weight:400;margin-left:.5rem;font-family:var(--font-b)}

/* --- Lookbook: Fullscreen Cinematic --- */
.lookbook{height:100vh;position:relative;overflow:hidden;display:flex;align-items:center}
.lookbook-bg{position:absolute;inset:0}
.lookbook-bg img{width:100%;height:100%;object-fit:cover;filter:brightness(.4) contrast(1.1);transform:translateX(-10%);transition:transform 1.5s ease-out}
.lookbook.in-view .lookbook-bg img{transform:translateX(0)}
.lookbook-fade{position:absolute;inset:0;background:linear-gradient(to right, var(--void) 0%, rgba(5,5,5,.4) 40%, transparent 70%)}
.lookbook-inner{position:relative;z-index:2;max-width:600px;padding:0 4rem}
.lookbook-quote{font-family:var(--font-h);font-size:clamp(2rem,4vw,3.5rem);font-style:italic;color:var(--white);line-height:1.2;margin-bottom:2rem;opacity:0;transform:translateY(40px);transition:all 1s ease .3s}
.lookbook.in-view .lookbook-quote{opacity:1;transform:translateY(0)}
.lookbook-line{width:60px;height:3px;background:var(--crimson-bright);margin-bottom:2rem;transform:scaleX(0);transform-origin:left;transition:transform 1s ease .6s}
.lookbook.in-view .lookbook-line{transform:scaleX(1)}
.lookbook-text{color:var(--text-muted);line-height:1.8;margin-bottom:2.5rem;opacity:0;transition:all .8s ease .8s}
.lookbook.in-view .lookbook-text{opacity:1}

/* --- Features --- */
.features{padding:6rem 2rem;border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
.features-grid{max-width:1200px;margin:auto;display:grid;grid-template-columns:repeat(4,1fr);gap:2rem;text-align:center}
.feat-item{opacity:0;transform:translateY(30px);transition:all .6s ease}
.feat-item.in-view{opacity:1;transform:translateY(0)}
.feat-icon{font-size:2rem;color:var(--crimson-bright);margin-bottom:1.5rem}
.feat-title{font-size:.85rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.8rem;color:var(--white)}
.feat-desc{font-size:.85rem;color:var(--text-muted);line-height:1.7}

/* --- Reviews --- */
.reviews{padding:8rem 2rem;max-width:1400px;margin:auto}
.reviews-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2rem}
.review-card{background:var(--surface);border:1px solid var(--border);padding:3rem;position:relative;opacity:0;transition:all .6s ease}
.review-card.in-view{opacity:1;transform:translateY(0)}
.review-card:nth-child(2){transform:translateY(60px)}
.review-card:nth-child(3){transform:translateY(120px)}
.review-card:hover{border-color:var(--border-light);background:var(--surface-2)}
.review-q{font-family:var(--font-h);font-size:4rem;color:rgba(220,20,60,.1);position:absolute;top:1rem;left:2rem;line-height:1}
.review-stars{color:var(--gold);margin-bottom:1.5rem;font-size:.8rem;display:flex;gap:3px}
.review-text{font-style:italic;color:var(--text-muted);line-height:1.8;margin-bottom:2rem;font-size:.95rem}
.review-author{font-weight:700;color:var(--white)}
.review-loc{font-size:.8rem;color:var(--text-muted);margin-top:.3rem}

/* --- Footer --- */
footer{background:var(--surface);border-top:1px solid var(--border);padding:5rem 2rem 2rem}
.footer-inner{max-width:1400px;margin:auto}
.footer-grid{display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:3rem;margin-bottom:4rem}
.footer-brand-name{font-family:var(--font-display);font-size:2rem;font-weight:800;color:var(--white);margin-bottom:1rem}
.footer-brand-name span{color:var(--crimson-bright)}
.footer-desc{color:var(--text-muted);font-size:.9rem;line-height:1.8;margin-bottom:2rem;max-width:300px}
.footer-socials{display:flex;gap:1rem}
.footer-soc{width:40px;height:40px;border:1px solid var(--border);border-radius:50%;display:flex;align-items:center;justify-content:center;color:var(--text-muted);transition:all .3s}
.footer-soc:hover{border-color:var(--crimson-bright);color:var(--crimson-bright);transform:translateY(-3px)}
.footer-col h4{font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:var(--white);margin-bottom:1.5rem}
.footer-col a{display:block;font-size:.9rem;color:var(--text-muted);padding:.4rem 0;transition:all .3s}
.footer-col a:hover{color:var(--gold);padding-left:.5rem}
.footer-bottom{border-top:1px solid var(--border);padding-top:2rem;display:flex;justify-content:space-between;color:var(--text-muted);font-size:.8rem}

/* --- Toast --- */
.toast{position:fixed;bottom:2rem;right:2rem;background:var(--surface-2);color:var(--white);padding:1.2rem 2rem;border-left:4px solid var(--crimson-bright);font-size:.9rem;transform:translateX(150%);transition:transform .5s cubic-bezier(.34,1.56,.64,1);z-index:9999;box-shadow:0 20px 50px rgba(0,0,0,.5)}
.toast.show{transform:translateX(0)}

/* --- Responsive --- */
@media(max-width:1024px){
  .mag-grid{grid-template-columns:1fr 1fr}
  .mag-card.tall{grid-row:span 1}
  .mag-card.wide{grid-column:span 1}
  .products-grid{grid-template-columns:repeat(3,1fr)}
  .features-grid{grid-template-columns:repeat(2,1fr)}
  .nav-links{display:none}
  .mobile-menu-btn{display:flex}
}
@media(max-width:768px){
  .products-grid{grid-template-columns:1fr 1fr}
  .reviews-grid{grid-template-columns:1fr}
  .features-grid{grid-template-columns:1fr}
  .footer-grid{grid-template-columns:1fr}
  .footer-bottom{flex-direction:column;gap:1rem;text-align:center}
  .lookbook-inner{padding:0 2rem}
}
@media(max-width:480px){
  .products-grid{grid-template-columns:1fr}
}
</style>
</head>
<body>

<!-- Dynamic Liquid Background -->
<div class="dynamic-bg">
  <div class="blob blob-1"></div>
  <div class="blob blob-2"></div>
</div>

<!-- Mouse Spotlight -->
<div class="cursor-spotlight" id="spotlight"></div>

<!-- Entrance: Glitch Text -->
<div id="theEntrance">
  <div class="glitch-wrapper">
    <div class="glitch" data-text="ACT4">ACT4</div>
  </div>
  <div class="entrance-sub">Where Fashion Breathes</div>
  <button id="skipEntrance">Skip Intro <i class="fas fa-arrow-right" style="margin-left:.5rem;font-size:.6rem"></i></button>
</div>

<!-- Main Content -->
<div id="mainContent">

  <nav id="mainNav">
    <div class="nav-inner">
      <a href="<?= $base_url ?>" class="nav-logo">ACT<span>4</span></a>
      <div class="nav-links">
        <a href="#collections">Collections</a>
        <a href="#products">New In</a>
        <a href="#editorial">Editorial</a>
        <a href="#reviews">Reviews</a>
      </div>
      <div class="nav-icons">
        <a href="#" class="nav-icon"><i class="fas fa-search"></i></a>
        <a href="#" class="nav-icon"><i class="far fa-heart"></i></a>
        <a href="#" class="nav-icon" id="cartIcon">
          <i class="fas fa-shopping-bag"></i>
          <span class="cart-badge" id="cartBadge">0</span>
        </a>
        <button class="mobile-menu-btn" id="mobileBtn">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>
  </nav>

  <!-- Hero: Kinetic Typography -->
  <section class="hero" id="hero">
    <div class="hero-bg">
      <img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1920&h=1080&fit=crop&q=80" alt="Fashion Background">
    </div>
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <div class="hero-tag"><i class="fas fa-fire" style="margin-right:.8rem;color:var(--crimson-bright)"></i> New Season 2025</div>
      <h1 class="hero-title" id="heroTitle">Define Your Signature Style</h1>
      <p class="hero-desc">Curated fashion from global runways, delivered to your doorstep across Cameroon. Premium quality, transparent pricing, zero stress.</p>
      <div class="hero-cta">
        <a href="#collections" class="btn-primary">Shop Women</a>
        <a href="#collections" class="btn-outline">Shop Men</a>
      </div>
    </div>
  </section>

  <!-- Marquee -->
  <div class="marquee">
    <div class="marquee-inner">
      <?php for($i=0; $i<2; $i++): ?>
        <span class="marquee-item">New Arrivals</span>
        <span class="marquee-item">Free Nationwide Delivery</span>
        <span class="marquee-item">Premium Quality</span>
        <span class="marquee-item">ACT4 Fashion</span>
        <span class="marquee-item">Secure Payments</span>
        <span class="marquee-item">MTN MoMo & Orange Money</span>
      <?php endfor; ?>
    </div>
  </div>

  <!-- Collections: Asymmetric Editorial Grid -->
  <section class="editorial-section" id="collections">
    <div class="section-label">Explore</div>
    <h2 class="section-title">Shop by <em>Collection</em></h2>
    
    <div class="mag-grid">
      <?php 
      $ci = 0;
      foreach ($categories as $cat):
        $ci++;
        $img = get_cat_img($cat, $base_url);
        $count = isset($cat['prod_count']) ? (int)$cat['prod_count'] : 0;
        
        // Asymmetric classes logic
        $classes = [];
        if ($ci == 1) $classes[] = 'tall'; // First card is tall
        if ($ci == 2 || $ci == 3) $classes[] = 'wide'; // 2nd and 3rd are wide
      ?>
      <a href="<?= $base_url ?>/category/<?= urlencode($cat['slug']) ?>" class="mag-card <?= implode(' ', $classes) ?>" data-mag-card>
        <div class="mag-img-wrap">
          <div class="mag-img-mask"></div>
          <img class="mag-img-reveal" src="<?= htmlspecialchars($img) ?>" alt="<?= htmlspecialchars($cat['name']) ?>" loading="lazy">
        </div>
        <div class="mag-content">
          <div class="mag-name"><?= htmlspecialchars($cat['name']) ?></div>
          <div class="mag-count"><?= $count ?> Items</div>
        </div>
        <div class="mag-arrow"><i class="fas fa-arrow-right"></i></div>
      </a>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Products: Glitch Reveal -->
  <section class="products-section" id="products">
    <div class="products-header">
      <div>
        <div class="section-label">Just Dropped</div>
        <h2 class="section-title">Latest <em>Arrivals</em></h2>
      </div>
      <a href="<?= $base_url ?>/categories.php" class="btn-outline" style="height:fit-content">View All</a>
    </div>

    <?php if (empty($products)): ?>
      <p style="text-align:center;color:var(--text-muted)">New products arriving soon. Stay tuned for the drop!</p>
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
          $badge_html = '<span class="prod-tag">Sale</span>';
        } elseif (!empty($prod['is_featured']) || !empty($prod['featured'])) {
          $badge_html = '<span class="prod-tag" style="background:var(--gold);color:var(--void)">Trending</span>';
        }
        $display_price = $has_sale ? number_format((float)$prod['sale_price'], 0) : number_format((float)$prod['price'], 0);
        $old_price = $has_sale ? '<span class="prod-old">' . number_format((float)$prod['price'], 0) . '</span>' : '';
        $slug = !empty($prod['slug']) ? $prod['slug'] : $prod['id'];
        $cat_name = !empty($prod['cat_name']) ? htmlspecialchars($prod['cat_name']) : '';
      ?>
      <div class="prod-card" data-prod-card>
        <div class="prod-img-wrap">
          <?= $badge_html ?>
          <img src="<?= htmlspecialchars($img) ?>" alt="<?= htmlspecialchars($prod['name']) ?>" loading="lazy">
          <div class="prod-overlay">
            <button class="prod-btn" onclick="event.preventDefault(); addToCart('<?= addslashes(htmlspecialchars($prod['name'])) ?>')"><i class="fas fa-shopping-bag"></i></button>
            <a href="<?= $base_url ?>/product/<?= urlencode($slug) ?>" class="prod-btn"><i class="fas fa-expand"></i></a>
            <button class="prod-btn" onclick="event.preventDefault(); toggleWish(this)"><i class="far fa-heart"></i></button>
          </div>
        </div>
        <div class="prod-cat"><?= $cat_name ?></div>
        <div class="prod-name"><?= htmlspecialchars($prod['name']) ?></div>
        <div class="prod-price"><?= $display_price ?> XAF <?= $old_price ?></div>
      </div>
      <?php endforeach; ?>
    </div>
    <?php endif; ?>
  </section>

  <!-- Lookbook: Fullscreen Cinematic -->
  <section class="lookbook" id="editorial" data-lookbook>
    <div class="lookbook-bg">
      <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1920&h=1080&fit=crop&q=80" alt="Editorial">
    </div>
    <div class="lookbook-fade"></div>
    <div class="lookbook-inner">
      <div class="lookbook-quote">"Fashion is the armor to survive the reality of everyday life."</div>
      <div class="lookbook-line"></div>
      <p class="lookbook-text">Explore our curated editorial selection — pieces that transition effortlessly from day to night, making every moment a statement.</p>
      <a href="#products" class="btn-primary">Explore Collection</a>
    </div>
  </section>

  <!-- Features -->
  <section class="features">
    <div class="features-grid">
      <div class="feat-item" data-feat>
        <div class="feat-icon"><i class="fas fa-truck-fast"></i></div>
        <div class="feat-title">Fast Delivery</div>
        <div class="feat-desc">Nationwide delivery to all 10 regions. Track your order in real-time.</div>
      </div>
      <div class="feat-item" data-feat>
        <div class="feat-icon"><i class="fas fa-shield-halved"></i></div>
        <div class="feat-title">Secure Payment</div>
        <div class="feat-desc">MTN MoMo, Orange Money, or Bank Transfer. 100% secure transactions.</div>
      </div>
      <div class="feat-item" data-feat>
        <div class="feat-icon"><i class="fas fa-gem"></i></div>
        <div class="feat-title">Premium Quality</div>
        <div class="feat-desc">Sourced from trusted international retailers. Zero compromises.</div>
      </div>
      <div class="feat-item" data-feat>
        <div class="feat-icon"><i class="fas fa-headset"></i></div>
        <div class="feat-title">24/7 Support</div>
        <div class="feat-desc">Our team is always here to help via WhatsApp or phone.</div>
      </div>
    </div>
  </section>

  <!-- Reviews -->
  <section class="reviews" id="reviews">
    <div style="text-align:center;margin-bottom:4rem">
      <div class="section-label">Testimonials</div>
      <h2 class="section-title">What Our <em>Clients Say</em></h2>
    </div>
    <div class="reviews-grid">
      <?php
      $reviews = [
        ['text'=>'The quality exceeded my expectations. Delivery to Douala was faster than I imagined. ACT4 is my go-to.','stars'=>5,'name'=>'Ambe T.','loc'=>'Douala'],
        ['text'=>'Sneakers arrived in perfect condition with original packaging. The tracking updates made me feel secure.','stars'=>4,'name'=>'Sarah M.','loc'=>'Buea'],
        ['text'=>'Support helped me find the perfect blazer. The fit was impeccable. Will definitely order more.','stars'=>5,'name'=>'Jean Paul K.','loc'=>'Yaoundé'],
      ];
      foreach ($reviews as $r):
        $stars = str_repeat('<i class="fas fa-star"></i>', $r['stars']) . str_repeat('<i class="far fa-star"></i>', 5 - $r['stars']);
      ?>
      <div class="review-card" data-review>
        <div class="review-q">"</div>
        <div class="review-stars"><?= $stars ?></div>
        <p class="review-text">"<?= htmlspecialchars($r['text']) ?>"</p>
        <div class="review-author"><?= htmlspecialchars($r['name']) ?></div>
        <div class="review-loc"><i class="fas fa-map-marker-alt" style="margin-right:.3rem"></i><?= htmlspecialchars($r['loc']) ?></div>
      </div>
      <?php endforeach; ?>
    </div>
  </section>

  <!-- Footer -->
  <footer>
    <div class="footer-inner">
      <div class="footer-grid">
        <div>
          <div class="footer-brand-name">ACT<span>4</span></div>
          <p class="footer-desc">Cameroon's trusted fashion destination. Premium imports, fast delivery, exceptional style.</p>
          <div class="footer-socials">
            <a href="#" class="footer-soc"><i class="fab fa-whatsapp"></i></a>
            <a href="#" class="footer-soc"><i class="fab fa-instagram"></i></a>
            <a href="#" class="footer-soc"><i class="fab fa-facebook-f"></i></a>
            <a href="#" class="footer-soc"><i class="fab fa-tiktok"></i></a>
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
        </div>
        <div class="footer-col">
          <h4>Legal</h4>
          <a href="<?= $base_url ?>/privacy.php">Privacy Policy</a>
          <a href="<?= $base_url ?>/terms.php">Terms of Service</a>
        </div>
      </div>
      <div class="footer-bottom">
        <p>&copy; <?= date('Y') ?> ACT4. All rights reserved.</p>
        <p>Designed with <i class="fas fa-heart" style="color:var(--crimson-bright);margin:0 .3rem"></i> in Cameroon</p>
      </div>
    </div>
  </footer>
</div>

<!-- Toast -->
<div class="toast" id="toast"><span id="toastMsg"></span></div>

<script>
let cartCount = 0;

// 1. SPOTLIGHT FOLLOW
const spotlight = document.getElementById('spotlight');
document.addEventListener('mousemove', (e) => {
  spotlight.style.left = e.clientX + 'px';
  spotlight.style.top = e.clientY + 'px';
});

// 2. KINETIC TYPOGRAPHY (Hero Letters)
function splitTextToChars() {
  const title = document.getElementById('heroTitle');
  const text = title.innerHTML; // "Define Your Signature Style"
  // Split by words but wrap every letter
  let html = '';
  const words = text.split(' ');
  words.forEach((word, wIdx) => {
    word.split('').forEach((char, cIdx) => {
      html += `<span class="hero-char" style="transition-delay: ${wIdx * 0.1 + cIdx * 0.03}s">${char}</span>`;
    });
    if (wIdx < words.length - 1) html += '<span class="word-break"> </span>';
  });
  title.innerHTML = html;
}

// 3. ENTRANCE LOGIC
function initEntrance() {
  const entrance = document.getElementById('theEntrance');
  const main = document.getElementById('mainContent');
  
  function reveal() {
    entrance.classList.add('dead');
    setTimeout(() => {
      main.classList.add('visible');
      document.getElementById('hero').classList.add('visible');
      initScrollObservers();
    }, 800);
    setTimeout(() => entrance.remove(), 1500);
  }

  setTimeout(reveal, 3500);
  document.getElementById('skipEntrance').addEventListener('click', reveal);
}

// 4. SCROLL OBSERVERS (Unmasking & Glitching)
function initScrollObservers() {
  // Magazine Cards
  const magObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting) {
        e.target.classList.add('in-view');
        magObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('[data-mag-card]').forEach(el => magObs.observe(el));

  // Product Cards
  let prodDelay = 0;
  const prodObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting) {
        setTimeout(() => {
          e.target.classList.add('in-view', 'glitch-in');
        }, prodDelay);
        prodDelay += 100; // Stagger
        prodObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  document.querySelectorAll('[data-prod-card]').forEach(el => prodObs.observe(el));

  // Lookbook
  const lookObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting) {
        e.target.classList.add('in-view');
        lookObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });
  document.querySelectorAll('[data-lookbook]').forEach(el => lookObs.observe(el));

  // Features
  const featObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting) {
        e.target.classList.add('in-view');
        featObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('[data-feat]').forEach(el => featObs.observe(el));

  // Reviews
  const revObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if(e.isIntersecting) {
        e.target.classList.add('in-view');
        revObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll('[data-review]').forEach(el => revObs.observe(el));
}

// 5. NAV SCROLL
window.addEventListener('scroll', () => {
  document.getElementById('mainNav').classList.toggle('scrolled', window.scrollY > 50);
});

// 6. CART & WISHLIST
function addToCart(name) {
  cartCount++;
  const badge = document.getElementById('cartBadge');
  badge.style.display = 'flex';
  badge.innerText = cartCount;
  showToast(name + ' added to bag!');
}

function toggleWish(btn) {
  const icon = btn.querySelector('i');
  if(icon.classList.contains('far')) {
    icon.classList.replace('far', 'fas');
    icon.style.color = '#DC143C';
    showToast('Added to wishlist!');
  } else {
    icon.classList.replace('fas', 'far');
    icon.style.color = '';
    showToast('Removed from wishlist');
  }
}

function showToast(msg) {
  const toast = document.getElementById('toast');
  document.getElementById('toastMsg').innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3000);
}

// INIT
document.addEventListener('DOMContentLoaded', () => {
  splitTextToChars();
  
  if (sessionStorage.getItem('act4_skip_entrance')) {
    document.getElementById('theEntrance').remove();
    document.getElementById('mainContent').classList.add('visible');
    document.getElementById('hero').classList.add('visible');
    setTimeout(initScrollObservers, 100);
  } else {
    initEntrance();
    sessionStorage.setItem('act4_skip_entrance', '1');
  }
});
</script>

<?php include 'includes/footer.php'; ?>