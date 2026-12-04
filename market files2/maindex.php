<?php
/* ================================================================
   ACT4 — HOLOGRAPHIC HIGH-FASHION INDEX (Fixed Images + Logo)
   ================================================================ */
error_reporting(0);
ini_set('display_errors', 0);

ob_start();
require 'includes/db_connect.php';
ob_end_clean();

 $page_title = "ACT4 - Premium Fashion & Wear | Cameroon's #1 Online Boutique";
 $page_desc  = "Shop curated fashion at ACT4. Women's & men's wear, sneakers, bags & accessories. Free nationwide delivery across Cameroon.";

 $protocol    = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $base_url    = $protocol . $_SERVER['HTTP_HOST'] . "/";
 $current_url = $protocol . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI'];
 $current_page = basename($_SERVER['PHP_SELF']);
 $cart_count  = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

 $categories = array();
 $products = array();

try {
    if (isset($pdo)) {
        $parent_stmt = $pdo->query("SELECT id FROM categories WHERE (slug LIKE '%fashion%' OR name LIKE '%fashion%' OR name LIKE '%wear%') AND parent_id IS NULL LIMIT 1");
        $fashion_parent = $parent_stmt ? $parent_stmt->fetch(PDO::FETCH_ASSOC) : false;

        if ($fashion_parent) {
            $cat_stmt = $pdo->prepare("SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS prod_count FROM categories c WHERE c.parent_id = ? AND c.name NOT LIKE '%traditional%' AND c.name NOT LIKE '%traditionnel%' ORDER BY c.name ASC");
            $cat_stmt->execute(array($fashion_parent['id']));
            $categories = $cat_stmt->fetchAll(PDO::FETCH_ASSOC);
            $sub_ids = array_column($categories, 'id');
            if (!empty($sub_ids)) {
                $in = implode(',', array_fill(0, count($sub_ids), '?'));
                $p_stmt = $pdo->prepare("SELECT p.*, c.slug AS cat_slug, c.name AS cat_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.category_id IN ($in) ORDER BY p.id DESC LIMIT 8");
                $p_stmt->execute($sub_ids);
                $products = $p_stmt->fetchAll(PDO::FETCH_ASSOC);
            }
        } else {
            $cat_stmt = $pdo->query("SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS prod_count FROM categories c WHERE parent_id IS NOT NULL AND c.name NOT LIKE '%traditional%' AND c.name NOT LIKE '%traditionnel%' ORDER BY c.name ASC");
            $categories = $cat_stmt ? $cat_stmt->fetchAll(PDO::FETCH_ASSOC) : array();
            $p_stmt = $pdo->query("SELECT p.*, c.slug AS cat_slug, c.name AS cat_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.id DESC LIMIT 8");
            $products = $p_stmt ? $p_stmt->fetchAll(PDO::FETCH_ASSOC) : array();
        }
    }
} catch (Exception $e) {
    $categories = array();
    $products = array();
}

if (empty($categories)) {
    $categories = array(
        array('id'=>1,'name'=>"Women's Wear",'slug'=>'women-wear','image'=>'','description'=>'','prod_count'=>0),
        array('id'=>2,'name'=>"Men's Wear",'slug'=>'men-wear','image'=>'','description'=>'','prod_count'=>0),
        array('id'=>3,'name'=>"Shoes & Sneakers",'slug'=>'shoes-sneakers','image'=>'','description'=>'','prod_count'=>0),
        array('id'=>4,'name'=>"Bags & Purses",'slug'=>'bags-purses','image'=>'','description'=>'','prod_count'=>0),
        array('id'=>5,'name'=>"Accessories",'slug'=>'accessories','image'=>'','description'=>'','prod_count'=>0),
        array('id'=>6,'name'=>"Digital Electronics",'slug'=>'digital-electronics','image'=>'','description'=>'','prod_count'=>0),
    );
}
if (empty($products)) $products = array();

/* ---- SEO descriptions for categories ---- */
 $cat_seo = array(
    'women-wear' => 'Shop women\'s dresses, tops, jeans & more. Trendy fashion for Cameroonian women.',
    'men-wear' => 'Discover men\'s shirts, trousers, suits & casual wear. Quality men\'s fashion in Cameroon.',
    'shoes-sneakers' => 'Buy sneakers, heels, boots & sandals. Authentic shoes delivered nationwide.',
    'bags-purses' => 'Find handbags, clutches, backpacks & wallets. Premium bags at best prices.',
    'accessories' => 'Shop watches, jewelry, sunglasses & belts. Complete your outfit with style.',
    'digital-electronics' => 'Get phones, earphones, gadgets & tech accessories. Latest electronics in Cameroon.',
    'default' => 'Browse our curated collection. Quality products at affordable prices.'
);

/* ---- Category images with SEO alt text ---- */
 $cat_images_config = array(
    'women' => array(
        'src' => 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Women\'s fashion collection - Dresses, tops and stylish outfits available at ACT4 Cameroon',
        'pos' => '42% center'
    ),
    'men' => array(
        'src' => 'https://images.unsplash.com/photo-1617137968427-85924c800a22?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Men\'s fashion wear - Shirts, trousers and casual outfits for men in Cameroon',
        'pos' => 'center 18%'
    ),
    'shoe' => array(
        'src' => 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Sneakers and shoes collection - Buy authentic sneakers at ACT4 Cameroon',
        'pos' => 'center 45%'
    ),
    'bag' => array(
        'src' => 'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Handbags and purses - Premium bags and purses collection at ACT4 Cameroon',
        'pos' => 'center 42%'
    ),
    'accessori' => array(
        'src' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Watches and accessories - Complete your outfit with quality accessories from ACT4',
        'pos' => 'center center'
    ),
    'digital' => array(
        'src' => 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Digital electronics - Phones, earphones and gadgets available at ACT4 Cameroon',
        'pos' => 'center center'
    ),
    'kid' => array(
        'src' => 'https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=800&h=1000&fit=crop&q=80',
        'alt' => 'Kids fashion - Children clothing and outfits at ACT4 Cameroon',
        'pos' => 'center 28%'
    ),
);
 $cat_fallback = array(
    'src' => 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=1000&fit=crop&q=80',
    'alt' => 'ACT4 Fashion collection - Premium fashion and wear in Cameroon',
    'pos' => 'center center'
);

function get_cat_img($cat, $base) {
    if (!empty($cat['image'])) {
        return array('url' => $base.'/assets/img/'.$cat['image'], 'alt' => htmlspecialchars($cat['name']).' at ACT4 Cameroon', 'pos' => 'center center');
    }
    global $cat_images_config, $cat_fallback;
    $slug = strtolower($cat['slug']);
    foreach ($cat_images_config as $key => $cfg) {
        if (strpos($slug, $key) !== false) return $cfg;
    }
    return $cat_fallback;
}

function get_cat_seo($slug) {
    global $cat_seo;
    return isset($cat_seo[$slug]) ? $cat_seo[$slug] : $cat_seo['default'];
}

 $prod_images = array(
    array('src'=>'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=700&h=940&fit=crop&q=80','pos'=>'center top','alt'=>'Fashion product available at ACT4 Cameroon'),
    array('src'=>'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=700&h=940&fit=crop&q=80','pos'=>'center top','alt'=>'Trending fashion item at ACT4'),
    array('src'=>'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700&h=940&fit=crop&q=80','pos'=>'center 35%','alt'=>'Premium quality product from ACT4'),
    array('src'=>'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=700&h=940&fit=crop&q=80','pos'=>'center top','alt'=>'New arrival fashion at ACT4 Cameroon'),
    array('src'=>'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=700&h=940&fit=crop&q=80','pos'=>'center 38%','alt'=>'Stylish product from ACT4 collection'),
    array('src'=>'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=700&h=940&fit=crop&q=80','pos'=>'center top','alt'=>'Fashion wear delivered in Cameroon'),
    array('src'=>'https://images.unsplash.com/photo-1577900232427-18219b9166a0?w=700&h=940&fit=crop&q=80','pos'=>'center 35%','alt'=>'Quality clothing from ACT4 online shop'),
    array('src'=>'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=700&h=940&fit=crop&q=80','pos'=>'center top','alt'=>'Buy fashion online at ACT4 Cameroon'),
);
function get_prod_img($prod, $base, $i) {
    if (!empty($prod['image'])) {
        return array('url'=>$base.'/assets/img/'.$prod['image'], 'alt'=>htmlspecialchars($prod['name']).' - Buy at ACT4 Cameroon', 'pos'=>'center center');
    }
    global $prod_images;
    return isset($prod_images[$i % count($prod_images)]) ? $prod_images[$i % count($prod_images)] : $prod_images[0];
}

 $total_cats = count($categories);
 $viewer_counts  = array(3,7,12,5,9,2,8,4);
 $added_recently = array(24,47,18,33,56,11,29,41);
 $stock_left     = array(3,7,2,5,null,null,4,null);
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
  --void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;--surface-4:#242430;
  --white:#f0f0f8;--text:#d8d8e8;--text-muted:#8888a8;
  --holo-pink:#f9a8d4;--holo-violet:#a78bfa;--holo-blue:#60a5fa;--holo-cyan:#22d3ee;
  --holo-glow:rgba(167,139,250,0.4);--holo-deep:rgba(96,165,250,0.1);
  --border:rgba(167,139,250,0.08);--border-light:rgba(167,139,250,0.15);
  --glass:rgba(255,255,255,0.03);
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);--eb:cubic-bezier(.34,1.56,.64,1);--header-h:72px;
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:#050509;color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;cursor:none;min-height:100vh}
a{color:inherit;text-decoration:none;cursor:none}img{display:block;max-width:100%;height:auto}
::selection{background:var(--holo-violet);color:#fff}button,input{cursor:none}ul{list-style:none}

#bgSpotlight{position:fixed;left:0;top:0;width:800px;height:800px;margin-left:-400px;margin-top:-400px;border-radius:50%;pointer-events:none;z-index:0;background:radial-gradient(circle,rgba(167,139,250,0.07)0%,transparent 70%);transform:translate(0,0);will-change:transform}
#scrollProgress{position:fixed;top:0;left:0;height:3px;z-index:100000;width:0;background:linear-gradient(90deg,var(--holo-pink),var(--holo-violet),var(--holo-blue),var(--holo-cyan));background-size:300% 100%;animation:progressShimmer 4s linear infinite;box-shadow:0 0 15px var(--holo-glow)}
@keyframes progressShimmer{to{background-position:300% 0}}

.cursor{position:fixed;top:0;left:0;width:20px;height:20px;border:1.5px solid var(--holo-violet);border-radius:50%;pointer-events:none;z-index:99999;transform:translate(-50%,-50%);transition:width .35s var(--ee),height .35s var(--ee),border-color .3s,background .3s,opacity .3s;mix-blend-mode:difference;opacity:0}
.cursor.active{opacity:1}.cursor.hover{width:54px;height:54px;border-color:var(--holo-cyan);background:rgba(34,211,238,0.1)}
.cursor-dot{position:fixed;top:0;left:0;width:5px;height:5px;background:var(--holo-cyan);border-radius:50%;pointer-events:none;z-index:100000;transform:translate(-50%,-50%);opacity:0;transition:opacity .3s;box-shadow:0 0 10px var(--holo-glow)}
.cursor-dot.active{opacity:1}

body::before{content:'';position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:.015;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-repeat:repeat;background-size:150px}
#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.4}

/* INTRO */
#intro{position:fixed;inset:0;z-index:9999;background:var(--void);display:flex;align-items:center;justify-content:center;overflow:hidden}
#intro.done{opacity:0;pointer-events:none;transition:opacity .6s ease}
#particles-canvas{position:absolute;inset:0;z-index:0}
#intro-content{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:1;transition:opacity .8s ease}
#intro-content.hide{opacity:0}
#intro-content svg{width:min(82vw,440px);height:min(82vw,440px)}
.tri-stroke{fill:none;stroke:var(--holo-violet);stroke-width:1.5;stroke-linejoin:round;stroke-dasharray:1100;stroke-dashoffset:1100;animation:drawLine 2s ease forwards .3s;filter:drop-shadow(0 0 12px var(--holo-violet)) drop-shadow(0 0 35px var(--holo-glow))}
@keyframes drawLine{to{stroke-dashoffset:0}}
.edge-txt{font-family:var(--font-h);font-size:clamp(12px,3.5vw,17px);letter-spacing:.15em;fill:var(--holo-cyan);opacity:0;filter:drop-shadow(0 0 8px var(--holo-cyan));animation:fadeUp 1s ease forwards}
.edge-txt.t1{animation-delay:1.6s}.edge-txt.t2{animation-delay:1.9s}.edge-txt.t3{animation-delay:2.2s}
@keyframes fadeUp{to{opacity:1}}
.center-4{font-family:var(--font-h);font-size:clamp(80px,22vw,130px);font-weight:700;fill:var(--white);text-anchor:middle;opacity:0;animation:popIn 1s var(--eb) forwards 2.6s;filter:drop-shadow(0 0 20px var(--holo-pink)) drop-shadow(0 0 60px var(--holo-glow))}
@keyframes popIn{from{opacity:0;transform:scale(.3) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}}
.glow-circle{fill:none;stroke:var(--holo-violet);stroke-width:.5;opacity:0;animation:glowPulse 2s ease-in-out infinite 3s}
@keyframes glowPulse{0%,100%{opacity:.15;r:70}50%{opacity:.6;r:85}}
.serpent{fill:none;stroke:url(#sg);stroke-width:2.5;stroke-linecap:round;stroke-dasharray:450;stroke-dashoffset:450;animation:drawLine 1.8s ease forwards 3.2s;filter:drop-shadow(0 0 8px var(--holo-cyan))}
.serpent-head{fill:var(--holo-cyan);opacity:0;animation:fadeUp .5s ease forwards 4.8s;filter:drop-shadow(0 0 6px var(--holo-cyan))}
.vertex-dot{fill:var(--holo-cyan);opacity:0;animation:fadeUp .4s ease forwards 1.2s;filter:drop-shadow(0 0 12px var(--holo-glow))}
#introCounter{font-size:.7rem;letter-spacing:.3em;color:var(--text-muted);margin-top:2rem;opacity:0;animation:fadeUp .6s ease forwards 1s}
#introCounter span{color:var(--holo-violet);font-weight:700;font-variant-numeric:tabular-nums}

#doors{position:absolute;inset:0;z-index:2;perspective:1400px;opacity:0;transition:opacity .5s ease}
#doors.show{opacity:1}
.door{position:absolute;top:0;width:50%;height:100%;background:linear-gradient(180deg,#08080f,#111119 30%,#0a0a12 70%,#08080f);transition:transform 1.6s cubic-bezier(.77,0,.175,1);overflow:hidden}
.door-l{left:0;transform-origin:left center;border-right:1.5px solid rgba(167,139,250,0.3)}
.door-r{right:0;transform-origin:right center;border-left:1.5px solid rgba(167,139,250,0.3)}
#doors.open .door-l{transform:rotateY(-110deg)}
#doors.open .door-r{transform:rotateY(110deg)}
.door-panel{position:absolute;left:12%;width:76%;border:1px solid rgba(167,139,250,0.1);border-radius:2px}
.door-panel.tp{top:18%;height:22%}.door-panel.bt{bottom:18%;height:22%}
.door-handle{position:absolute;top:50%;transform:translateY(-50%);width:8px;height:36px;background:linear-gradient(180deg,var(--holo-cyan),var(--holo-blue));border-radius:4px;box-shadow:0 0 25px var(--holo-glow)}
.door-l .door-handle{right:18px}.door-r .door-handle{left:18px}
.door-logo{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);font-family:var(--font-d);font-size:2rem;color:rgba(167,139,250,0.06);letter-spacing:.2em}
#skip-intro{position:absolute;bottom:28px;left:50%;transform:translateX(-50%);z-index:10;color:rgba(255,255,255,.2);font-size:.72rem;letter-spacing:.15em;cursor:none;transition:color .3s;text-transform:uppercase}
#skip-intro:hover{color:rgba(255,255,255,.5)}

#mallEntrance{position:fixed;inset:0;z-index:9998;background:var(--void);display:flex;flex-direction:column;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity 1.2s ease}
#mallEntrance.active{opacity:1;pointer-events:all}
#mallEntrance.fade-out{opacity:0;transition:opacity 1s ease 0.2s}
.mall-spotlight{position:absolute;width:0;height:0;border-radius:50%;background:radial-gradient(circle,rgba(167,139,250,0.4)0%,rgba(96,165,250,0.2)40%,transparent 70%);filter:blur(60px);transform:translate(-50%,-50%);transition:all 1.8s cubic-bezier(.16,1,.3,1);top:50%;left:50%}
#mallEntrance.active .mall-spotlight{width:150vw;height:150vw}
.mall-text{position:relative;z-index:2;font-family:var(--font-h);font-weight:400;font-size:clamp(2rem,8vw,7rem);color:transparent;background:linear-gradient(90deg,var(--holo-pink),var(--holo-violet),var(--holo-blue),var(--holo-cyan));background-size:300% 100%;-webkit-background-clip:text;background-clip:text;letter-spacing:0.2em;opacity:0;transform:scale(0.9);transition:all 1.2s var(--ee) 0.5s;text-shadow:0 0 80px var(--holo-glow);animation:holoShift 4s ease infinite}
#mallEntrance.active .mall-text{opacity:1;transform:scale(1)}
@keyframes holoShift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
.mall-sub{position:relative;z-index:2;font-size:.8rem;letter-spacing:.5em;color:var(--text-muted);text-transform:uppercase;margin-top:2rem;opacity:0;transform:translateY(20px);transition:all 1s ease 1s}
#mallEntrance.active .mall-sub{opacity:1;transform:translateY(0)}
.mall-line{position:absolute;bottom:30%;left:50%;width:0;height:1px;background:linear-gradient(90deg,transparent,var(--holo-violet),transparent);transform:translateX(-50%);transition:width 1.5s var(--ee) 0.8s;box-shadow:0 0 20px var(--holo-glow)}
#mallEntrance.active .mall-line{width:300px}

#main-shop{opacity:0;transition:opacity 1s ease}
#main-shop.visible{opacity:1}

/* ============================================================
   HEADER — LOGO WITH OWNER PHOTO
   ============================================================ */
#mainHeader{position:fixed;top:0;left:0;right:0;z-index:100;background:transparent;transition:all .4s}
#mainHeader.scrolled{background:rgba(5,5,9,.92);backdrop-filter:blur(40px);border-bottom:1px solid var(--border);box-shadow:0 4px 30px rgba(0,0,0,.3)}
.hdr-inner{max-width:1400px;margin:0 auto;padding:0 2rem;height:var(--header-h);display:flex;align-items:center;justify-content:space-between}

/* LOGO — ACT + Owner Photo */
.hdr-logo{display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0;transition:all .5s var(--ee)}
.hdr-logo:hover{transform:scale(1.03)}
.hdr-logo-act{font-family:var(--font-h);font-size:1.3rem;font-weight:600;color:var(--white);letter-spacing:.1em;transition:all .5s var(--ee)}
.hdr-logo:hover .hdr-logo-act{letter-spacing:.14em}
.hdr-logo-avatar{width:42px;height:42px;border-radius:50%;object-fit:cover;border:2px solid var(--holo-violet);transition:all .5s var(--ee);box-shadow:0 0 15px var(--holo-glow),0 0 30px rgba(167,139,250,.15);background:var(--surface-2)}
.hdr-logo:hover .hdr-logo-avatar{border-color:var(--holo-cyan);box-shadow:0 0 25px rgba(34,211,238,.3),0 0 50px rgba(34,211,238,.15);transform:scale(1.08)}

.hdr-nav{display:flex;gap:2rem;align-items:center}
.hdr-nav a{font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);position:relative;padding:6px 0;transition:color .4s}
.hdr-nav a::after{content:'';position:absolute;bottom:-1px;left:50%;width:0;height:1px;background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));transition:all .5s var(--ee);transform:translateX(-50%);box-shadow:0 0 12px var(--holo-glow)}
.hdr-nav a:hover{color:var(--white)}.hdr-nav a:hover::after{width:100%}
.hdr-right{display:flex;align-items:center;gap:.5rem}
.hdr-icon{position:relative;color:var(--text-muted);font-size:.95rem;transition:all .4s var(--ee);display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:50%;border:none;background:none}
.hdr-icon::before{content:'';position:absolute;inset:-4px;border-radius:50%;background:radial-gradient(circle,var(--holo-glow)0%,transparent 70%);opacity:0;transition:opacity .4s;transform:scale(.7)}
.hdr-icon:hover{color:var(--holo-cyan)}.hdr-icon:hover::before{opacity:1;transform:scale(1)}
.hdr-cart-badge{position:absolute;top:1px;right:0;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;font-size:.5rem;font-weight:800;min-width:18px;height:18px;border-radius:50%;display:none;align-items:center;justify-content:center;line-height:1;padding:0 4px;box-shadow:0 0 16px var(--holo-glow);transition:transform .4s var(--ee)}
.hdr-cart-badge.visible{display:flex}.hdr-cart-badge.bump{transform:scale(1.5)}
.hdr-sep{width:1px;height:24px;background:linear-gradient(180deg,transparent,var(--border-light),transparent);margin:0 .5rem}

/* About link (smaller avatar, no ACT text) */
.hdr-profile{display:flex;align-items:center;text-decoration:none;position:relative;transition:all .4s var(--ee)}
.hdr-avatar{width:34px;height:34px;border-radius:50%;object-fit:cover;border:1.5px solid var(--border-light);transition:all .5s var(--ee);display:block;background:var(--surface-2)}
.hdr-profile:hover .hdr-avatar{border-color:var(--holo-violet);box-shadow:0 0 20px var(--holo-glow);transform:scale(1.08)}
.hdr-profile-label{font-size:.55rem;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted);margin-left:.5rem;transition:color .4s}
.hdr-profile:hover .hdr-profile-label{color:var(--holo-violet)}

.hdr-burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;z-index:101;background:none;border:none}
.hdr-burger span{width:24px;height:2px;background:var(--white);transition:all .5s var(--ee);transform-origin:center;display:block}
.hdr-burger.active span:nth-child(1){transform:translateY(6.5px) rotate(45deg);background:var(--holo-violet)}
.hdr-burger.active span:nth-child(2){opacity:0;transform:scaleX(0)}
.hdr-burger.active span:nth-child(3){transform:translateY(-6.5px) rotate(-45deg);background:var(--holo-violet)}
#mobileMenuOverlay{position:fixed;inset:0;z-index:99;background:var(--void);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2rem;opacity:0;pointer-events:none;transition:opacity .5s}
#mobileMenuOverlay.open{opacity:1;pointer-events:all}
#mobileMenuOverlay a{font-family:var(--font-h);font-size:2rem;color:var(--text-muted);transition:all .5s var(--ee)}
#mobileMenuOverlay a:hover{color:var(--white);transform:translateX(16px)}
.mob-close{position:absolute;top:2rem;right:2rem;font-size:1.5rem;color:var(--text-muted);background:none;border:none;cursor:none}

/* Mobile menu logo */
.mob-logo{position:absolute;top:2.5rem;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:6px;text-decoration:none;opacity:0;transition:opacity .6s .05s}
#mobileMenuOverlay.open .mob-logo{opacity:1}
.mob-logo-act{font-family:var(--font-h);font-size:1.2rem;font-weight:600;color:var(--white);letter-spacing:.1em}
.mob-logo-avatar{width:38px;height:38px;border-radius:50%;object-fit:cover;border:2px solid var(--holo-violet);box-shadow:0 0 15px var(--holo-glow);background:var(--surface-2)}

/* HERO */
.hero{height:100vh;min-height:680px;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden;background:var(--surface)}
.hero .img-wrap{position:absolute;inset:0}
.hero .img-wrap img{width:100%;height:100%;object-fit:cover;object-position:center 30%;filter:brightness(.55) saturate(.8) contrast(1.1);transform:scale(1.1);transition:filter 1.5s ease;will-change:transform}
.hero .img-wrap.loaded img{filter:brightness(.95) saturate(1.1) contrast(1.05)}
.hero-overlay{position:absolute;inset:0;z-index:1;background:linear-gradient(180deg,rgba(5,5,9,.2)0%,rgba(5,5,9,.05)25%,rgba(5,5,9,.1)50%,rgba(5,5,9,.5)78%,rgba(5,5,9,.95)100%)}
.hero-content{position:relative;z-index:2;text-align:center;color:var(--white);max-width:750px;padding:0 2rem}
.hero-tag{font-size:.7rem;letter-spacing:.4em;text-transform:uppercase;color:var(--holo-cyan);margin-bottom:1.8rem;font-weight:600;overflow:hidden}
.hero-tag-inner{display:inline-block;transform:translateY(120%);opacity:0}
.hero-tag-inner.show{transform:translateY(0);opacity:1;transition:transform .9s var(--ee),opacity .9s ease}
.hero-title{font-family:var(--font-d);font-size:clamp(3rem,7.5vw,6rem);font-weight:800;line-height:1.02;margin-bottom:1.5rem;overflow:hidden}
.hero-title-inner{display:block;transform:translateY(110%);opacity:0}
.hero-title-inner.show{transform:translateY(0);opacity:1;transition:transform 1.1s var(--ee),opacity 1.1s ease}
.hero-title em{font-family:var(--font-h);font-style:italic;font-weight:400;background:linear-gradient(90deg,var(--holo-pink),var(--holo-violet),var(--holo-blue));-webkit-background-clip:text;background-clip:text;color:transparent;animation:holoShift 4s ease infinite}
.hero-desc{font-size:clamp(.88rem,1.6vw,1.05rem);color:rgba(240,240,248,.5);line-height:1.85;margin-bottom:3rem;font-weight:300;overflow:hidden}
.hero-desc-inner{display:block;transform:translateY(110%);opacity:0}
.hero-desc-inner.show{transform:translateY(0);opacity:1;transition:transform 1.1s var(--ee) .1s,opacity 1.1s ease .1s}
.hero-btns{display:flex;gap:1.2rem;justify-content:center;flex-wrap:wrap;overflow:hidden}
.hero-btns-inner{display:flex;gap:1.2rem;justify-content:center;flex-wrap:wrap;transform:translateY(110%);opacity:0}
.hero-btns-inner.show{transform:translateY(0);opacity:1;transition:transform 1.1s var(--ee) .2s,opacity 1.1s ease .2s}
.mag-btn{position:relative;display:inline-flex;align-items:center;gap:.6rem}
.mag-btn-inner{display:inline-flex;align-items:center;gap:.6rem;padding:1.05rem 2.8rem;font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;transition:all .4s var(--ee);position:relative;overflow:hidden}
.btn-primary .mag-btn-inner{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);box-shadow:0 4px 20px var(--holo-glow)}
.btn-primary:hover .mag-btn-inner{box-shadow:0 12px 45px var(--holo-glow);transform:translateY(-2px)}
.btn-outline .mag-btn-inner{background:var(--glass);color:var(--white);border:1px solid var(--border-light);font-family:var(--font-b);backdrop-filter:blur(8px)}
.btn-outline:hover .mag-btn-inner{border-color:var(--holo-cyan);color:var(--holo-cyan);box-shadow:0 0 30px var(--holo-deep)}
.scroll-ind{position:absolute;bottom:2.5rem;left:50%;transform:translateX(-50%);z-index:2;color:rgba(240,240,248,.25);animation:bounce 2.5s infinite}
@keyframes bounce{0%,100%{transform:translateX(-50%) translateY(0)}50%{transform:translateX(-50%) translateY(8px)}}

.marquee{background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border);color:var(--holo-cyan);padding:1rem 0;overflow:hidden;white-space:nowrap}
.marquee-track{display:inline-flex;animation:marqueeScroll 40s linear infinite}
.marquee-item{font-size:.7rem;font-weight:600;letter-spacing:.25em;text-transform:uppercase;padding:0 2.2rem;opacity:.6}
.marquee-item .dot{color:var(--holo-violet);margin:0 1.5rem;font-size:.4rem}
@keyframes marqueeScroll{to{transform:translateX(-50%)}}

.section{padding:7rem 0;position:relative}
.container{max-width:1400px;margin:auto;padding:0 2rem}
.section-header{text-align:center;margin-bottom:4rem}
.section-tag{font-size:.65rem;letter-spacing:.35em;text-transform:uppercase;color:var(--holo-violet);font-weight:700;margin-bottom:.8rem;display:inline-block;position:relative}
.section-tag::before,.section-tag::after{content:'';position:absolute;top:50%;width:30px;height:1px;background:linear-gradient(90deg,var(--holo-violet),transparent)}
.section-tag::before{right:calc(100% + 12px)}.section-tag::after{left:calc(100% + 12px);background:linear-gradient(270deg,var(--holo-violet),transparent)}
.section-title{font-family:var(--font-h);font-size:clamp(1.9rem,4.2vw,3rem);font-weight:500;line-height:1.12;color:var(--white)}
.section-line{width:50px;height:1px;background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));margin:1.2rem auto 0;box-shadow:0 0 15px var(--holo-glow)}
.section+.section{border-top:1px solid var(--border)}

/* ============================================================
   CATEGORY CARDS — FIXED FOR MOBILE VISIBILITY
   ============================================================ */
.cat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;position:relative;z-index:1}
.cat-card{position:relative;overflow:hidden;cursor:none;background:var(--surface-2);border:1px solid var(--border);aspect-ratio:3/4;transition:all .6s var(--ee)}
.cat-card .img-wrap{position:absolute;inset:0;background:var(--surface-2)}
.cat-card .img-wrap img{width:100%;height:100%;object-fit:cover;transform:scale(1.05);filter:brightness(.75) saturate(.85);transition:transform 1.6s var(--ee),filter .8s ease;will-change:transform}
.cat-card:hover .img-wrap img{transform:scale(1.1);filter:brightness(.9) saturate(1)}
.cat-card:hover{border-color:var(--border-light);box-shadow:0 20px 40px rgba(0,0,0,.4)}

/* DARK OVERLAY — ensures text is ALWAYS readable */
.cat-card-over{position:absolute;inset:0;z-index:3;background:linear-gradient(to top,rgba(5,5,9,.95)0%,rgba(5,5,9,.7)40%,rgba(5,5,9,.3)70%,transparent);display:flex;flex-direction:column;justify-content:flex-end;padding:clamp(1rem,2.5vw,1.8rem);transition:background .6s}
.cat-card:hover .cat-card-over{background:linear-gradient(to top,rgba(5,5,9,.98)0%,rgba(5,5,9,.5)50%,transparent)}

/* TEXT — bright and visible */
.cat-card-name{font-family:var(--font-h);font-size:clamp(1rem,2vw,1.5rem);color:#fff;font-weight:600;text-shadow:0 2px 15px rgba(0,0,0,.8);margin-bottom:.3rem;transition:transform .6s var(--ee)}
.cat-card:hover .cat-card-name{transform:translateY(-3px)}
.cat-card-seo{font-size:clamp(.65rem,1.2vw,.78rem);color:rgba(240,240,248,.7);line-height:1.5;margin-bottom:.5rem;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cat-card-count{font-size:.65rem;color:var(--holo-cyan);letter-spacing:.12em;text-transform:uppercase;font-weight:700;margin-bottom:.4rem;display:flex;align-items:center;gap:.4rem;opacity:0;transform:translateY(8px);transition:all .5s var(--ee) .05s}
.cat-card:hover .cat-card-count{opacity:1;transform:translateY(0)}
.cat-card-count i{font-size:.55rem}
.cat-card-arrow{display:inline-flex;align-items:center;gap:.5rem;color:var(--holo-cyan);font-size:.62rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;opacity:0;transform:translateY(8px);transition:all .5s var(--ee) .1s}
.cat-card:hover .cat-card-arrow{opacity:1;transform:translateY(0);gap:1rem;color:var(--holo-pink)}

/* PRODUCT CARDS */
.prod-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;position:relative;z-index:1}
.prod-card{position:relative;cursor:none;background:var(--surface);border:1px solid var(--border);overflow:hidden;transition:all .5s var(--ee)}
.prod-card:hover{border-color:var(--border-light);transform:translateY(-5px);box-shadow:0 20px 50px rgba(0,0,0,.5)}
.prod-card-img{position:relative;overflow:hidden;aspect-ratio:3/4;background:var(--surface-2)}
.prod-card-img .img-wrap{position:absolute;inset:0;background:var(--surface-2)}
.prod-card-img .img-wrap img{width:100%;height:100%;object-fit:cover;transform:scale(1.02);filter:brightness(.9);transition:transform 1s var(--ee),filter .7s ease;will-change:transform}
.prod-card:hover .prod-card-img .img-wrap img{transform:scale(1.08);filter:brightness(1)}
.prod-badge{position:absolute;top:10px;left:10px;padding:.3rem .7rem;font-size:.6rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;z-index:5}
.prod-badge.new{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;box-shadow:0 4px 18px var(--holo-glow)}
.prod-badge.hot{background:rgba(10,10,18,.9);color:var(--holo-cyan);border:1px solid var(--holo-deep);backdrop-filter:blur(10px)}
.prod-badge.sale{background:linear-gradient(135deg,var(--holo-pink),var(--holo-violet));color:#fff}
.prod-actions{position:absolute;right:10px;top:10px;display:flex;flex-direction:column;gap:8px;opacity:0;transform:translateX(12px);transition:all .45s var(--ee);z-index:5}
.prod-card:hover .prod-actions{opacity:1;transform:translateX(0)}
.prod-act-btn{width:36px;height:36px;background:rgba(5,5,9,.85);backdrop-filter:blur(14px);border:1px solid var(--border-light);border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:none;font-size:.78rem;color:var(--text);transition:all .3s var(--ee)}
.prod-act-btn:hover{background:var(--holo-violet);border-color:var(--holo-violet);color:#fff;transform:scale(1.15);box-shadow:0 4px 22px var(--holo-glow)}
.prod-add-cart{position:absolute;bottom:0;left:0;right:0;z-index:4;background:rgba(5,5,9,.92);backdrop-filter:blur(18px);color:var(--white);text-align:center;padding:.85rem;font-size:.7rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;transform:translateY(100%);transition:transform .45s var(--ee);cursor:none;border-top:1px solid rgba(240,240,248,.05)}
.prod-card:hover .prod-add-cart{transform:translateY(0)}
.prod-add-cart:hover{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));box-shadow:0 4px 20px var(--holo-glow)}
.prod-social-proof{padding:.5rem .5rem 0;display:flex;align-items:center;gap:.6rem}
.prod-viewers{display:flex;align-items:center;gap:.35rem;font-size:.6rem;color:var(--text-muted)}
.prod-viewers .live-dot{width:5px;height:5px;border-radius:50%;background:var(--holo-cyan);animation:livePulse 1.5s ease-in-out infinite;flex-shrink:0}
@keyframes livePulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.7)}}
.prod-added-recently{font-size:.58rem;color:var(--holo-violet);margin-left:auto;opacity:.7}
.prod-stock-warn{font-size:.58rem;color:var(--holo-pink);font-weight:600;animation:stockPulse 2s ease-in-out infinite}
@keyframes stockPulse{0%,100%{opacity:1}50%{opacity:.5}}
.prod-info{padding:.6rem .5rem .5rem}
.prod-cat-label{font-size:.6rem;color:var(--text-muted);letter-spacing:.14em;text-transform:uppercase;margin-bottom:.25rem}
.prod-name{font-size:.86rem;font-weight:600;color:var(--text);margin-bottom:.35rem;transition:color .3s;line-height:1.35}
.prod-card:hover .prod-name{color:var(--white)}
.prod-price{font-size:.92rem;font-weight:700;color:var(--white);letter-spacing:.02em}
.prod-price .old{font-size:.76rem;color:var(--text-muted);text-decoration:line-through;font-weight:400;margin-left:.5rem;font-family:var(--font-b)}

.faq-list{max-width:780px;margin:0 auto;position:relative;z-index:1}
.faq-item{border-bottom:1px solid var(--border);overflow:hidden}
.faq-q{display:flex;justify-content:space-between;align-items:center;padding:1.4rem 0;cursor:none;font-weight:600;font-size:.92rem;color:var(--white);transition:color .3s;gap:1rem}
.faq-q:hover{color:var(--holo-violet)}
.faq-q i{font-size:.7rem;color:var(--text-muted);transition:transform .4s var(--ee),color .3s;flex-shrink:0}
.faq-item.open .faq-q i{transform:rotate(180deg);color:var(--holo-violet)}
.faq-a{max-height:0;overflow:hidden;transition:max-height .5s var(--ee)}
.faq-a-inner{padding:0 0 1.4rem;font-size:.85rem;color:var(--text-muted);line-height:1.85}
.faq-item.open .faq-a{max-height:200px}

.lookbook{position:relative;overflow:hidden;height:90vh;min-height:580px;background:var(--surface)}
.lookbook .img-wrap{position:absolute;inset:0}
.lookbook .img-wrap img{width:100%;height:100%;object-fit:cover;object-position:center 20%;filter:brightness(.7) saturate(.85);transform:scale(1.08);will-change:transform}
.lookbook-over{position:absolute;inset:0;z-index:2;background:linear-gradient(105deg,rgba(5,5,9,.94)0%,rgba(5,5,9,.6)35%,rgba(5,5,9,.1)60%,transparent 80%);display:flex;align-items:center}
.lookbook-content{max-width:520px;padding:0 clamp(2.5rem,6vw,7rem);color:var(--white)}
.lookbook-tag{font-size:.65rem;letter-spacing:.35em;text-transform:uppercase;color:var(--holo-cyan);font-weight:600;margin-bottom:1.2rem}
.lookbook-title{font-family:var(--font-h);font-size:clamp(2.2rem,5vw,3.8rem);font-weight:500;line-height:1.06;margin-bottom:1.2rem}
.lookbook-desc{font-size:.9rem;color:rgba(240,240,248,.5);line-height:1.85;margin-bottom:2.5rem;font-weight:300}
.feat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border)}
.feat-item{background:var(--surface);padding:3rem 2rem;text-align:center;transition:all .5s var(--ee);position:relative;overflow:hidden}
.feat-item::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% -20%,var(--holo-glow)0%,transparent 70%);opacity:0;transition:opacity .5s}
.feat-item:hover::before{opacity:1}.feat-item:hover{background:var(--surface-2)}
.feat-icon{font-size:1.4rem;color:var(--holo-violet);margin-bottom:1.1rem;position:relative;transition:transform .4s var(--ee)}
.feat-item:hover .feat-icon{transform:translateY(-3px) scale(1.1)}
.feat-title{font-size:.8rem;font-weight:700;margin-bottom:.5rem;text-transform:uppercase;letter-spacing:.1em;color:var(--white);position:relative}
.feat-desc{font-size:.78rem;color:var(--text-muted);line-height:1.75;position:relative}
.rev-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;position:relative;z-index:1}
.rev-card{background:var(--surface);border:1px solid var(--border);padding:2.4rem;position:relative;transition:all .5s var(--ee);overflow:hidden}
.rev-card::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--holo-violet),var(--holo-cyan),transparent);opacity:0;transition:opacity .5s}
.rev-card:hover::before{opacity:.6}
.rev-card:hover{border-color:var(--border-light);transform:translateY(-4px);box-shadow:0 20px 40px rgba(0,0,0,.2)}
.rev-card::after{content:'\201C';font-family:var(--font-h);font-size:4.5rem;color:rgba(167,139,250,0.08);position:absolute;top:.4rem;right:1.5rem;line-height:1}
.rev-stars{color:var(--holo-cyan);font-size:.72rem;margin-bottom:1.1rem;letter-spacing:3px}
.rev-text{font-size:.88rem;color:var(--text-muted);line-height:1.75;margin-bottom:1.5rem;font-style:italic}
.rev-author{font-weight:700;font-size:.84rem;color:var(--white)}
.rev-loc{font-size:.72rem;color:var(--text-muted);margin-top:.15rem}
.nl-section{background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding:5.5rem 0;color:var(--white);text-align:center;position:relative;overflow:hidden}
.nl-section::before{content:'';position:absolute;top:-60%;left:50%;transform:translateX(-50%);width:700px;height:700px;background:radial-gradient(circle,var(--holo-glow)0%,transparent 65%);opacity:.3}
.nl-title{font-family:var(--font-h);font-size:clamp(1.6rem,3.2vw,2.4rem);font-weight:500;margin-bottom:.7rem;position:relative}
.nl-desc{color:var(--text-muted);font-size:.88rem;margin-bottom:2.2rem;position:relative}
.nl-form{display:flex;max-width:500px;margin:0 auto;position:relative}
.nl-form input{flex:1;padding:1.05rem 1.4rem;border:1px solid var(--border-light);background:var(--surface-2);color:var(--white);font-family:var(--font-b);font-size:.84rem;outline:none;transition:all .4s}
.nl-form input::placeholder{color:var(--text-muted)}
.nl-form input:focus{border-color:var(--holo-violet);box-shadow:0 0 25px var(--holo-glow)}
.nl-form button{padding:1.05rem 2.2rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.76rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:none;transition:all .4s var(--ee)}
.nl-form button:hover{box-shadow:0 8px 35px var(--holo-glow);transform:translateY(-2px)}
.toast{position:fixed;bottom:2rem;right:2rem;z-index:99998;background:var(--surface-3);color:var(--white);padding:1.1rem 1.6rem;border:1px solid var(--border-light);border-left:3px solid var(--holo-violet);font-size:.82rem;display:flex;align-items:center;gap:.7rem;transform:translateX(130%);transition:transform .5s var(--ee);box-shadow:0 20px 50px rgba(0,0,0,.6);backdrop-filter:blur(16px)}
.toast.show{transform:translateX(0)}
.reveal{opacity:0;transform:translateY(40px);transition:opacity 1s ease,transform 1s var(--ee)}
.reveal.visible{opacity:1;transform:translateY(0)}
.reveal-d1{transition-delay:.1s}.reveal-d2{transition-delay:.2s}.reveal-d3{transition-delay:.3s}.reveal-d4{transition-delay:.4s}

/* RESPONSIVE — Category visibility fixes */
@media(max-width:1024px){.prod-grid{grid-template-columns:repeat(3,1fr)}.feat-grid{grid-template-columns:repeat(2,1fr)}.hdr-nav{display:none}.hdr-profile-label{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){
  body{cursor:auto}.cursor,.cursor-dot{display:none!important}
  .cat-grid{grid-template-columns:1fr 1fr}
  .prod-grid{grid-template-columns:repeat(2,1fr);gap:12px}
  .rev-grid{grid-template-columns:1fr}.feat-grid{grid-template-columns:1fr}
  .nl-form{flex-direction:column;gap:.5rem}.hero-btns,.hero-btns-inner{flex-direction:column;align-items:center}
  .lookbook{height:70vh;min-height:420px}.lookbook-over{background:linear-gradient(180deg,rgba(5,5,9,.2)0%,rgba(5,5,9,.4)50%,rgba(5,5,9,.95)100%)}
  .lookbook-content{max-width:100%;text-align:center;padding:0 1.5rem}
  button,input{cursor:auto}
  /* MOBILE: Smaller logo avatar */
  .hdr-logo-act{font-size:1.1rem}
  .hdr-logo-avatar{width:36px;height:36px}
  .hdr-sep{display:none}.hdr-icon{width:34px;height:34px;font-size:.8rem}
  .hdr-avatar{width:30px;height:30px}
}
@media(max-width:480px){
  .cat-grid{grid-template-columns:1fr}
  .prod-grid{grid-template-columns:1fr}
  .prod-actions{opacity:1;transform:none}.prod-add-cart{transform:none}
  .lookbook{height:60vh;min-height:360px}
  .section{padding:4.5rem 0}.section-tag::before,.section-tag::after{display:none}
  .hdr-profile{display:none}
  .hdr-logo-act{font-size:1rem}
  .hdr-logo-avatar{width:32px;height:32px}
  /* MOBILE: Ensure card text is very readable */
  .cat-card-name{font-size:1.1rem;text-shadow:0 2px 20px rgba(0,0,0,.9)}
  .cat-card-seo{font-size:.72rem;color:rgba(240,240,248,.8)}
  .cat-card-over{background:linear-gradient(to top,rgba(5,5,9,.97)0%,rgba(5,5,9,.6)50%,transparent)}
}
</style>
</head>
<body>
<div id="bgSpotlight"></div>
<div id="scrollProgress"></div>
<div id="intro">
  <canvas id="particles-canvas"></canvas>
  <div id="intro-content">
    <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#a78bfa"/><stop offset="50%" stop-color="#22d3ee"/><stop offset="100%" stop-color="#f9a8d4"/></linearGradient>
        <filter id="glow"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx="250" cy="275" r="72" class="glow-circle" filter="url(#glow)"/>
      <path d="M250,52 L48,408 L452,408 Z" class="tri-stroke" filter="url(#glow)"/>
      <circle cx="250" cy="52" r="4" class="vertex-dot"/><circle cx="48" cy="408" r="4" class="vertex-dot"/><circle cx="452" cy="408" r="4" class="vertex-dot"/>
      <path id="eL" d="M248,80 L68,388" fill="none"/><path id="eB" d="M82,398 L418,398" fill="none"/><path id="eR" d="M432,388 L252,80" fill="none"/>
      <text class="edge-txt t1"><textPath href="#eL" startOffset="50%" text-anchor="middle">WELCOME</textPath></text>
      <text class="edge-txt t2"><textPath href="#eB" startOffset="50%" text-anchor="middle">TO</textPath></text>
      <text class="edge-txt t3"><textPath href="#eR" startOffset="50%" text-anchor="middle">ACT</textPath></text>
      <path class="serpent" d="M188,230 C200,208 225,198 245,210 C265,222 282,238 284,262 C286,286 268,296 250,298 C232,300 218,312 216,332 C214,352 204,342 200,322 C196,302 204,278 218,260 C232,242 214,232 188,230"/>
      <ellipse cx="188" cy="230" rx="5" ry="4" class="serpent-head"/>
      <circle cx="186" cy="228" r="1.2" fill="#050509" class="serpent-head"/>
      <text x="250" y="315" class="center-4">4</text>
    </svg>
    <div id="introCounter">LOADING <span id="introNum">0</span>%</div>
  </div>
  <div id="doors">
    <div class="door door-l"><div class="door-panel tp"></div><div class="door-panel bt"></div><div class="door-handle"></div><div class="door-logo">ACT4</div></div>
    <div class="door door-r"><div class="door-panel tp"></div><div class="door-panel bt"></div><div class="door-handle"></div><div class="door-logo">ACT4</div></div>
  </div>
  <div id="skip-intro">Skip &rarr;</div>
</div>
<div id="mallEntrance"><div class="mall-spotlight"></div><div class="mall-text">WELCOME TO ACT4</div><div class="mall-sub">Cameroon's Premier Destination</div><div class="mall-line"></div></div>
<div class="cursor" id="cursor"></div>
<div class="cursor-dot" id="cursorDot"></div>
<canvas id="ambientCanvas"></canvas>

<nav id="mainHeader">
  <div class="hdr-inner">
    <!-- ★ LOGO: ACT + Owner Photo ★ -->
    <a href="<?= $base_url ?>" class="hdr-logo" data-cursor="hover" aria-label="ACT4 Home">
      <span class="hdr-logo-act">ACT</span>
      <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="hdr-logo-avatar"
           onerror="this.style.background='linear-gradient(135deg,var(--holo-violet),var(--holo-blue))'">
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
      <!-- About Me link -->
      <a href="<?= $base_url ?>about-me.php" class="hdr-profile" data-cursor="hover">
        <img src="<?= $base_url ?>assets/img/owner.jpg" alt="About ACT4" class="hdr-avatar"
             onerror="this.style.background='var(--surface-2)'">
        <span class="hdr-profile-label">About</span>
      </a>
      <button class="hdr-burger" id="hdrBurger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<div id="mobileMenuOverlay">
  <a href="<?= $base_url ?>" class="mob-logo" onclick="closeMobileMenu()">
    <span class="mob-logo-act">ACT</span>
    <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="mob-logo-avatar"
         onerror="this.style.background='linear-gradient(135deg,var(--holo-violet),var(--holo-blue))'">
  </a>
  <a href="<?= $base_url ?>" class="mob-link" onclick="closeMobileMenu()">Home</a>
  <a href="<?= $base_url ?>#categories" class="mob-link" onclick="closeMobileMenu()">Shop</a>
  <a href="<?= $base_url ?>contact.php" class="mob-link" onclick="closeMobileMenu()">Contact</a>
  <a href="<?= $base_url ?>#faq" class="mob-link" onclick="closeMobileMenu()">FAQ</a>
  <a href="<?= $base_url ?>about-me.php" class="mob-link" onclick="closeMobileMenu()">About Me</a>
  <a href="<?= $base_url ?>cart.php" class="mob-link" onclick="closeMobileMenu()">Bag</a>
  <button class="mob-close" id="mobClose"><i class="fas fa-times"></i></button>
</div>

<div id="main-shop">
  <!-- HERO -->
  <section class="hero">
    <div class="img-wrap" id="heroImgWrap"><img src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1920&h=1280&fit=crop&q=85" alt="ACT4 Fashion - Premium clothing and wear in Cameroon" id="heroImg"></div>
    <div class="hero-overlay"></div>
    <div class="hero-content">
      <p class="hero-tag"><span class="hero-tag-inner">Cameroon's Fashion Destination</span></p>
      <h1 class="hero-title"><span class="hero-title-inner">Define Your <em>Style</em></span></h1>
      <p class="hero-desc"><span class="hero-desc-inner">Curated fashion from global runways, delivered to your doorstep. Premium quality, transparent pricing, zero stress.</span></p>
      <div class="hero-btns"><div class="hero-btns-inner">
        <a href="<?= $base_url ?>#categories" class="mag-btn btn-primary" data-cursor="hover"><span class="mag-btn-inner">Shop Women <i class="fas fa-arrow-right" style="font-size:.65rem"></i></span></a>
        <a href="<?= $base_url ?>#categories" class="mag-btn btn-outline" data-cursor="hover"><span class="mag-btn-inner">Shop Men</span></a>
      </div></div>
    </div>
    <div class="scroll-ind"><i class="fas fa-chevron-down"></i></div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-track">
    <span class="marquee-item">New Arrivals<span class="dot">&bull;</span></span><span class="marquee-item">Free Nationwide Delivery<span class="dot">&bull;</span></span><span class="marquee-item">Premium Quality<span class="dot">&bull;</span></span><span class="marquee-item">ACT4 Fashion<span class="dot">&bull;</span></span><span class="marquee-item">Secure Payments<span class="dot">&bull;</span></span><span class="marquee-item">MTN MoMo &amp; Orange Money<span class="dot">&bull;</span></span>
    <span class="marquee-item">New Arrivals<span class="dot">&bull;</span></span><span class="marquee-item">Free Nationwide Delivery<span class="dot">&bull;</span></span><span class="marquee-item">Premium Quality<span class="dot">&bull;</span></span><span class="marquee-item">ACT4 Fashion<span class="dot">&bull;</span></span><span class="marquee-item">Secure Payments<span class="dot">&bull;</span></span><span class="marquee-item">MTN MoMo &amp; Orange Money<span class="dot">&bull;</span></span>
  </div></div>

  <!-- CATEGORIES WITH SEO TEXT -->
  <section class="section" id="categories">
    <div class="container">
      <div class="section-header reveal"><span class="section-tag">Collections</span><h2 class="section-title">Shop by Category</h2><div class="section-line"></div></div>
      <div class="cat-grid">
        <?php
          $ci = 0;
          foreach ($categories as $cat):
            $ci++;
            $img = get_cat_img($cat, $base_url);
            $count = isset($cat['prod_count']) ? (int)$cat['prod_count'] : 0;
            $seo = get_cat_seo($cat['slug']);
            $delay = 'reveal-d' . (($ci - 1) % 4 + 1);
        ?>
        <a href="<?= $base_url ?>/category.php?slug=<?= urlencode($cat['slug']) ?>"
           class="cat-card reveal <?= $delay ?>"
           data-cursor="hover"
           aria-label="<?= htmlspecialchars($cat['name']) ?> - <?= $seo ?>">
          <div class="img-wrap">
            <img src="<?= htmlspecialchars($img['src']) ?>"
                 alt="<?= htmlspecialchars($img['alt']) ?>"
                 loading="eager"
                 style="object-position:<?= $img['pos'] ?>"
                 onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=1000&fit=crop&q=80';this.style.opacity='.6'">
          </div>
          <div class="cat-card-over">
            <div class="cat-card-name"><?= htmlspecialchars($cat['name']) ?></div>
            <div class="cat-card-seo"><?= htmlspecialchars($seo) ?></div>
            <?php if ($count > 0): ?>
            <div class="cat-card-count"><i class="fas fa-bag-shopping"></i> <?= $count ?> Items</div>
            <?php endif; ?>
            <div class="cat-card-arrow">Explore <i class="fas fa-arrow-right" style="font-size:.6rem"></i></div>
          </div>
        </a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- PRODUCTS -->
  <section class="section" id="products" style="background:var(--surface)">
    <div class="container">
      <div class="section-header reveal"><span class="section-tag">Just Dropped</span><h2 class="section-title">Latest Arrivals</h2><div class="section-line"></div></div>
      <?php if(empty($products)): ?>
      <p class="text-center reveal" style="color:var(--text-muted);padding:4rem 0">New products coming soon.</p>
      <?php else: ?>
      <div class="prod-grid">
        <?php
          $pi = 0;
          foreach ($products as $prod):
            $pi++;
            $img = get_prod_img($prod, $base_url, $pi - 1);
            $delay = 'reveal-d' . (($pi - 1) % 4 + 1);
            $badge_html = '';
            $has_sale = (!empty($prod['sale_price']) && (float)$prod['sale_price'] < (float)$prod['price']);
            if ($has_sale) $badge_html = '<span class="prod-badge sale">Sale</span>';
            elseif (!empty($prod['is_featured']) || !empty($prod['featured'])) $badge_html = '<span class="prod-badge hot">Trending</span>';
            elseif (!empty($prod['created_at']) && (time() - strtotime($prod['created_at'])) < 604800) $badge_html = '<span class="prod-badge new">New</span>';
            $display_price = $has_sale ? number_format((float)$prod['sale_price'], 0) : number_format((float)$prod['price'], 0);
            $old_price = $has_sale ? '<span class="old">' . number_format((float)$prod['price'], 0) . '</span>' : '';
            $slug = !empty($prod['slug']) ? $prod['slug'] : $prod['id'];
            $cat_name = !empty($prod['cat_name']) ? htmlspecialchars($prod['cat_name']) : '';
            $vc = $viewer_counts[($pi - 1) % 8];
            $ar = $added_recently[($pi - 1) % 8];
            $sl = $stock_left[($pi - 1) % 8];
        ?>
        <article class="prod-card reveal <?= $delay ?>" data-cursor="hover">
          <div class="prod-card-img"><?= $badge_html ?><div class="img-wrap"><img src="<?= htmlspecialchars($img['src']) ?>" alt="<?= htmlspecialchars($img['alt']) ?>" loading="lazy" style="object-position:<?= $img['pos'] ?>" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=700&h=940&fit=crop&q=80'"></div>
            <div class="prod-actions"><button class="prod-act-btn" onclick="event.stopPropagation();toggleWishlist(this)" title="Wishlist"><i class="far fa-heart"></i></button><a href="<?= $base_url ?>/product.php?slug=<?= urlencode($slug) ?>" class="prod-act-btn" title="View"><i class="far fa-eye"></i></a></div>
            <div class="prod-add-cart" onclick="addToCart('<?= addslashes(htmlspecialchars($prod['name'])) ?>')"><i class="fas fa-shopping-bag" style="margin-right:.5rem"></i> Add to Bag</div>
          </div>
          <div class="prod-social-proof"><span class="prod-viewers"><span class="live-dot"></span> <?= $vc ?> viewing</span><?php if($sl!==null&&$sl<=5): ?><span class="prod-stock-warn">Only <?= $sl ?> left</span><?php else: ?><span class="prod-added-recently"><?= $ar ?> added</span><?php endif; ?></div>
          <div class="prod-info"><?php if($cat_name):?><div class="prod-cat-label"><?= $cat_name ?></div><?php endif;?><div class="prod-name"><?= htmlspecialchars($prod['name']) ?></div><div class="prod-price"><?= $display_price ?> XAF <?= $old_price ?></div></div>
        </article>
        <?php endforeach; ?>
      </div>
      <?php endif; ?>
    </div>
  </section>

  <!-- LOOKBOOK -->
  <section class="lookbook clip-reveal" id="lookbook"><div class="img-wrap"><img src="https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=1800&h=1100&fit=crop&q=85" alt="ACT4 Lookbook - Spring Summer 2025 Fashion Editorial" onload="this.parentElement.classList.add('loaded')"></div><div class="lookbook-over"><div class="lookbook-content"><p class="lookbook-tag">Spring / Summer 2025</p><h2 class="lookbook-title">The Editorial</h2><p class="lookbook-desc">Bold silhouettes meet timeless elegance.</p><a href="#products" class="mag-btn btn-primary" data-cursor="hover"><span class="mag-btn-inner">Explore <i class="fas fa-arrow-right" style="font-size:.65rem"></i></span></a></div></div></section>

  <!-- FEATURES -->
  <section style="padding:0"><div class="feat-grid reveal">
    <div class="feat-item" data-cursor="hover"><div class="feat-icon"><i class="fas fa-truck-fast"></i></div><div class="feat-title">Fast Delivery</div><div class="feat-desc">Nationwide to all 10 regions.</div></div>
    <div class="feat-item" data-cursor="hover"><div class="feat-icon"><i class="fas fa-shield-halved"></i></div><div class="feat-title">Secure Payment</div><div class="feat-desc">MTN MoMo, Orange Money.</div></div>
    <div class="feat-item" data-cursor="hover"><div class="feat-icon"><i class="fas fa-gem"></i></div><div class="feat-title">Premium Quality</div><div class="feat-desc">No compromises.</div></div>
    <div class="feat-item" data-cursor="hover"><div class="feat-icon"><i class="fas fa-headset"></i></div><div class="feat-title">24/7 Support</div><div class="feat-desc">Via WhatsApp or phone.</div></div>
  </div></section>

  <!-- FAQ -->
  <section class="section" id="faq">
    <div class="container">
      <div class="section-header reveal"><span class="section-tag">Help Centre</span><h2 class="section-title">Frequently Asked Questions</h2><div class="section-line"></div></div>
      <div class="faq-list reveal">
        <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)" data-cursor="hover">How long does delivery take? <i class="fas fa-chevron-down"></i></div><div class="faq-a"><div class="faq-a-inner">2-5 business days. Douala and Yaounde within 48 hours with real-time tracking.</div></div></div>
        <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)" data-cursor="hover">What payment methods? <i class="fas fa-chevron-down"></i></div><div class="faq-a"><div class="faq-a-inner">MTN Mobile Money, Orange Money, and bank transfers. All 100% secure.</div></div></div>
        <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)" data-cursor="hover">Can I return items? <i class="fas fa-chevron-down"></i></div><div class="faq-a"><div class="faq-a-inner">Yes, within 7 days if unworn with tags attached. Contact us via WhatsApp.</div></div></div>
        <div class="faq-item"><div class="faq-q" onclick="toggleFaq(this)" data-cursor="hover">Do you deliver outside Cameroon? <i class="fas fa-chevron-down"></i></div><div class="faq-a"><div class="faq-a-inner">Currently nationwide across all 10 regions. International shipping coming soon.</div></div></div>
      </div>
    </div>
  </section>

  <!-- REVIEWS -->
  <section class="section" id="reviews"><div class="container">
    <div class="section-header reveal"><span class="section-tag">Testimonials</span><h2 class="section-title">Client Reviews</h2><div class="section-line"></div></div>
    <div class="rev-grid">
      <?php $reviews=array(array('text'=>'Quality exceeded expectations. Delivery to Douala was fast.','stars'=>5,'name'=>'Ambe T.','loc'=>'Douala'),array('text'=>'Sneakers arrived perfectly. Tracking updates were great.','stars'=>5,'name'=>'Sarah M.','loc'=>'Buea'),array('text'=>'Found the perfect blazer. Impeccable fit.','stars'=>5,'name'=>'Jean Paul K.','loc'=>'Yaounde')); $ri=0; foreach($reviews as $r): $ri++; $s=str_repeat('<i class="fas fa-star"></i>',$r['stars']); ?>
      <div class="rev-card reveal reveal-d<?= $ri ?>" data-cursor="hover"><div class="rev-stars"><?= $s ?></div><p class="rev-text">"<?= htmlspecialchars($r['text']) ?>"</p><div class="rev-author"><?= htmlspecialchars($r['name']) ?></div><div class="rev-loc"><?= htmlspecialchars($r['loc']) ?></div></div>
      <?php endforeach; ?>
    </div>
  </div></section>

  <!-- NEWSLETTER -->
  <section class="nl-section reveal"><div class="container"><h3 class="nl-title">Stay in the Loop</h3><p class="nl-desc">Get early access to drops and deals.</p><form class="nl-form" onsubmit="return handleNewsletter(event)"><input type="email" placeholder="Enter your email" required><button type="submit">Subscribe</button></form></div></section>

  <!-- FOOTER -->
  <footer class="site-footer"><div class="container">
    <div class="footer-grid">
      <div class="footer-brand">
        <a href="<?= $base_url ?>" class="hdr-logo" style="margin-bottom:1rem" data-cursor="hover">
          <span class="hdr-logo-act">ACT</span>
          <img src="<?= $base_url ?>assets/img/owner.jpg" alt="ACT4" class="hdr-logo-avatar" style="width:50px;height:50px" onerror="this.style.background='linear-gradient(135deg,var(--holo-violet),var(--holo-blue))'">
        </a>
        <p>Cameroon's trusted fashion destination.</p>
      </div>
      <div class="footer-col"><h4>Shop</h4><?php foreach(array_slice($categories,0,5) as $fc): ?><a href="<?= $base_url ?>/category.php?slug=<?= urlencode($fc['slug']) ?>" data-cursor="hover"><?= htmlspecialchars($fc['name']) ?></a><?php endforeach; ?></div>
      <div class="footer-col"><h4>Help</h4><a href="<?= $base_url ?>contact.php" data-cursor="hover">Contact</a><a href="<?= $base_url ?>#faq" data-cursor="hover">FAQ</a></div>
      <div class="footer-col"><h4>Legal</h4><a href="<?= $base_url ?>privacy.php" data-cursor="hover">Privacy</a><a href="<?= $base_url ?>terms.php" data-cursor="hover">Terms</a></div>
    </div>
    <div class="footer-bottom"><p>&copy; <?= date('Y') ?> ACT4.</p><div class="footer-social"><a href="#" data-cursor="hover"><i class="fab fa-whatsapp"></i></a><a href="#" data-cursor="hover"><i class="fab fa-instagram"></i></a><a href="#" data-cursor="hover"><i class="fab fa-facebook-f"></i></a></div></div>
  </div></footer>
</div>

<div class="toast" id="toast" role="status"><i class="fas fa-check-circle" style="color:var(--holo-violet)"></i><span id="toastMsg"></span></div>
<script>
(function(){
  var isMobile='ontouchstart' in window||navigator.maxTouchPoints>0;
  var cursor=document.getElementById('cursor'),dot=document.getElementById('cursorDot'),spotlight=document.getElementById('bgSpotlight'),mallEntrance=document.getElementById('mallEntrance');
  if(!isMobile){document.addEventListener('mousemove',function(e){spotlight.style.transform='translate('+e.clientX+'px, '+e.clientY+'px)'});}
  if(!isMobile){var mx=0,my=0,cx=0,cy=0;document.addEventListener('mousemove',function(e){mx=e.clientX;my=e.clientY});(function ac(){cx+=(mx-cx)*.12;cy+=(my-cy)*.12;cursor.style.left=cx+'px';cursor.style.top=cy+'px';dot.style.left=mx+'px';dot.style.top=my+'px';requestAnimationFrame(ac)})();setTimeout(function(){cursor.classList.add('active');dot.classList.add('active')},100);document.querySelectorAll('[data-cursor="hover"]').forEach(function(el){el.addEventListener('mouseenter',function(){cursor.classList.add('hover')});el.addEventListener('mouseleave',function(){cursor.classList.remove('hover')})});}
  var canvas=document.getElementById('ambientCanvas'),ctx=canvas.getContext('2d'),W,H;function resize(){W=canvas.width=window.innerWidth;H=canvas.height=window.innerHeight}resize();window.addEventListener('resize',resize);var dots=[],dCount=isMobile?25:55;for(var i=0;i<dCount;i++){var colors=['167,139,250','34,211,238','249,168,212','96,165,250'];dots.push({x:Math.random()*W,y:Math.random()*H*4,r:Math.random()*1.5+.3,vy:-(Math.random()*.18+.05),vx:(Math.random()-.5)*.1,o:Math.random()*.4+.05,c:colors[Math.floor(Math.random()*colors.length)]})}var scrollY=0;window.addEventListener('scroll',function(){scrollY=window.scrollY},{passive:true});(function drawAmbient(){ctx.clearRect(0,0,W,H);dots.forEach(function(d){d.y+=d.vy;d.x+=d.vx;var sy=d.y-(scrollY*.15);if(sy<-20){d.y=scrollY*.15+H+20;d.x=Math.random()*W}ctx.beginPath();ctx.arc(d.x,sy,d.r,0,Math.PI*2);ctx.fillStyle='rgba('+d.c+','+d.o+')';ctx.shadowBlur=6;ctx.shadowColor='rgba('+d.c+',0.3)';ctx.fill();ctx.shadowBlur=0});requestAnimationFrame(drawAmbient)})();
  var progBar=document.getElementById('scrollProgress');window.addEventListener('scroll',function(){var docH=document.documentElement.scrollHeight-window.innerHeight;progBar.style.width=Math.min((window.scrollY/(docH||1))*100,100)+'%'},{passive:true});
  window.revealHero=function(){var els=document.querySelectorAll('.hero-tag-inner,.hero-title-inner,.hero-desc-inner,.hero-btns-inner');els.forEach(function(el,i){setTimeout(function(){el.classList.add('show')},200+i*150)})};
  window.initParallax=function(){var hi=document.getElementById('heroImg');var t=false;function u(){var s=window.scrollY,w=window.innerHeight;if(hi&&s<w)hi.style.transform='scale(1.1) translateY('+(s*.2)+'px)';t=false}window.addEventListener('scroll',function(){if(!t){requestAnimationFrame(u);t=true}},{passive:true})};
  window.initImageLoader=function(){var w=document.getElementById('heroImgWrap'),im=document.getElementById('heroImg');if(im&&im.complete)w.classList.add('loaded');else if(im)im.addEventListener('load',function(){w.classList.add('loaded')})};
  var revealObs=new IntersectionObserver(function(entries){entries.forEach(function(el){if(el.isIntersecting){el.target.classList.add('visible');revealObs.unobserve(el.target)}})},{threshold:0.05,rootMargin:'0px 0px -15px 0px'});
  window.observeReveals=function(){document.querySelectorAll('.reveal,.clip-reveal').forEach(function(el){revealObs.observe(el)})};
  function initParticles(){var c=document.getElementById('particles-canvas'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;var ps=[],n=Math.min(50,innerWidth/25);function P(){this.rs=function(init){this.x=Math.random()*c.width;this.y=init?Math.random()*c.height:c.height+10;this.s=Math.random()*1.8+.4;this.vy=Math.random()*1+.3;this.vx=(Math.random()-.5)*.3;this.o=Math.random()*.5+.15;this.c=Math.random()>.5?'#a78bfa':'#22d3ee'};this.rs(true)}P.prototype.up=function(){this.y-=this.vy;this.x+=this.vx;this.o-=.0015;if(this.o<=0||this.y<-10)this.rs(false)};P.prototype.dw=function(){x.beginPath();x.arc(this.x,this.y,this.s,0,Math.PI*2);x.fillStyle=this.c;x.globalAlpha=this.o;x.fill()};for(var i=0;i<n;i++)ps.push(new P());var run=true;(function a(){if(!run)return;x.clearRect(0,0,c.width,c.height);ps.forEach(function(p){p.up();p.dw()});x.globalAlpha=1;requestAnimationFrame(a)})();window.addEventListener('resize',function(){c.width=innerWidth;c.height=innerHeight});return function(){run=false}}
  function runIntro(){var stop=initParticles();var intro=document.getElementById('intro');var content=document.getElementById('intro-content');var doors=document.getElementById('doors');var shop=document.getElementById('main-shop');var header=document.getElementById('mainHeader');var numEl=document.getElementById('introNum');var done=false;var count=0;var ci=setInterval(function(){count+=Math.floor(Math.random()*8)+3;if(count>100)count=100;if(numEl)numEl.textContent=count;if(count>=100)clearInterval(ci)},80);function complete(){if(done)return;done=true;clearInterval(ci);if(numEl)numEl.textContent='100';content.classList.add('hide');setTimeout(function(){doors.classList.add('show')},400);setTimeout(function(){doors.classList.add('open');setTimeout(function(){mallEntrance.classList.add('active')},600)},1000);setTimeout(function(){mallEntrance.classList.add('fade-out');shop.classList.add('visible');header.classList.add('ready');observeReveals();initParallax();initImageLoader();revealHero()},3500);setTimeout(function(){intro.classList.add('done');stop();setTimeout(function(){intro.remove();mallEntrance.remove()},800)},4500)}var timer=setTimeout(complete,5500);document.getElementById('skip-intro').addEventListener('click',function(){clearTimeout(timer);complete()})}
  document.addEventListener('DOMContentLoaded',function(){if(sessionStorage.getItem('act4_intro_seen')){var intro=document.getElementById('intro');if(intro)intro.remove();if(mallEntrance)mallEntrance.remove();document.getElementById('main-shop').classList.add('visible');document.getElementById('mainHeader').classList.add('ready');setTimeout(function(){observeReveals();initParallax();initImageLoader();revealHero()},100)}else{runIntro();sessionStorage.setItem('act4_intro_seen','1')}})
})();
var cartCount=0;function addToCart(n){cartCount++;var b=document.getElementById('hdrCartBadge');if(b){var c=parseInt(b.textContent)||0;b.textContent=c+1;b.classList.add('visible');b.classList.add('bump');setTimeout(function(){b.classList.remove('bump')},400)}showToast(n+' added to bag')}
function toggleWishlist(btn){var i=btn.querySelector('i');if(i.classList.contains('far')){i.classList.replace('far','fas');i.style.color='#a78bfa';showToast('Added to wishlist')}else{i.classList.replace('fas','far');i.style.color='';showToast('Removed from wishlist')}}
function showToast(m){var t=document.getElementById('toast');document.getElementById('toastMsg').textContent=m;t.classList.add('show');setTimeout(function(){t.classList.remove('show')},2800)}
function handleNewsletter(e){e.preventDefault();showToast('Subscribed!');e.target.querySelector('input').value='';return false}
function toggleFaq(el){var item=el.parentElement;var wasOpen=item.classList.contains('open');document.querySelectorAll('.faq-item.open').forEach(function(fi){fi.classList.remove('open')});if(!wasOpen)item.classList.add('open')}
function closeMobileMenu(){document.getElementById('mobileMenuOverlay').classList.remove('open');document.getElementById('hdrBurger').classList.remove('active');document.body.style.overflow=''}
(function(){var header=document.getElementById('mainHeader');var burger=document.getElementById('hdrBurger');var mobMenu=document.getElementById('mobileMenuOverlay');var ticking=false;window.addEventListener('scroll',function(){if(!ticking){requestAnimationFrame(function(){header.classList.toggle('scrolled',window.scrollY>50);ticking=false});ticking=true}},{passive:true});burger.addEventListener('click',function(){if(mobMenu.classList.contains('open'))closeMobileMenu();else{mobMenu.classList.add('open');burger.classList.add('active');document.body.style.overflow='hidden'}})})();
(function(){if('ontouchstart' in window)return;setInterval(function(){document.querySelectorAll('.prod-viewers').forEach(function(v){var n=parseInt(v.textContent)||3;n+=Math.random()>.5?1:-1;if(n<1)n=1;if(n>20)n=20;v.innerHTML='<span class="live-dot"></span> '+n+' viewing'})},4000)})();
</script>
<?php include 'includes/footer.php'; ?>