<?php
// ===========================
// CART.PHP - Fully Integrated (ACT4 Theme)
// ===========================

// 1. Start Output Buffering & Session
ob_start();
session_start();

// 2. Database Connection
require 'includes/db_connect.php';

// 3. BASE URL
 $base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443 ? "https://" : "http://") . $_SERVER['HTTP_HOST'] . "/";

// ============================================================
// PART 1: HANDLE CART ACTIONS (GET REQUESTS)
// ============================================================

 $action = $_GET['action'] ?? '';
 $product_id = $_GET['id'] ?? '';

// --- ADD TO CART ---
if ($action == 'add' && $product_id) {
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$product_id]);
    $product = $stmt->fetch();

    if ($product) {
        if (!empty($product['stock']) && $product['stock'] <= 0) {
            $_SESSION['flash_error'] = "Sorry, {$product['name']} is out of stock.";
        } else {
            $_SESSION['cart'][$product_id] = ($_SESSION['cart'][$product_id] ?? 0) + 1;
        }
    }
    header("Location: " . $base_url . "cart.php");
    exit;
}

// --- UPDATE QUANTITY ---
if ($action == 'update' && $product_id && isset($_GET['qty'])) {
    $qty = max(1, min(10, (int)$_GET['qty']));
    if (isset($_SESSION['cart'][$product_id])) {
        $_SESSION['cart'][$product_id] = $qty;
    }
    header("Location: " . $base_url . "cart.php");
    exit;
}

// --- REMOVE FROM CART ---
if ($action == 'remove' && $product_id) {
    if (isset($_SESSION['cart'][$product_id])) {
        unset($_SESSION['cart'][$product_id]);
    }
    header("Location: " . $base_url . "cart.php");
    exit;
}

// --- EMPTY CART ---
if ($action == 'empty') {
    unset($_SESSION['cart']);
    header("Location: " . $base_url . "cart.php");
    exit;
}

// ============================================================
// PART 2: HANDLE CHECKOUT (POST REQUESTS)
// ============================================================

 $checkout_success = false;
 $error_msg = "";
 $order_id = "";
 $checkout_name = "";

if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_POST['checkout'])) {
    
    if (!isset($_SESSION['customer_logged_in'])) {
        $error_msg = "Please login to place an order.";
    } elseif (empty($_POST['name']) || empty($_POST['phone'])) {
        $error_msg = "Please fill in your name and phone number.";
    } else {
        try {
            $pdo->beginTransaction();
            
            $user_id = $_SESSION['customer_id'];
            $total_amount = $_POST['total'];
            $name = $_POST['name'];
            $phone = $_POST['phone'];
            $checkout_name = $name;
            
            $stmt = $pdo->prepare("INSERT INTO orders (user_id, customer_name, customer_phone, total_amount, order_status) VALUES (?, ?, ?, ?, ?)");
            $stmt->execute([$user_id, $name, $phone, $total_amount, 'Pending']);
            $order_id = $pdo->lastInsertId();
            
            if (isset($_SESSION['cart']) && !empty($_SESSION['cart'])) {
                $stmt_item = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
                
                foreach ($_SESSION['cart'] as $pid => $qty) {
                    $p_stmt = $pdo->prepare("SELECT price FROM products WHERE id = ?");
                    $p_stmt->execute([$pid]);
                    $product = $p_stmt->fetch();
                    
                    if ($product) {
                        $stmt_item->execute([$order_id, $pid, $qty, $product['price']]);
                    }
                }
            }
        
            $pdo->commit();
            
            if (file_exists('includes/send_order_email.php')) {
                require 'includes/send_order_email.php';
                try {
                    sendOrderNotification($order_id, $name, $total_amount);
                } catch (Exception $e) {}
            }
            
            unset($_SESSION['cart']);
            $checkout_success = true;
            
        } catch (Exception $e) {
            $pdo->rollBack();
            $error_msg = "System Error: " . $e->getMessage();
        }
    }
}

// Calculate cart count
 $cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

 $page_title = "Shopping Cart — ACT4";
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= htmlspecialchars($page_title) ?></title>
<meta name="description" content="Review your cart and checkout at ACT4 — Cameroon's premier fashion destination.">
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

/* AMBIENT */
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
.page-hero::before{content:'';position:absolute;top:-40%;left:50%;transform:translateX(-50%);width:600px;height:600px;background:radial-gradient(circle,rgba(167,139,250,0.12) 0%,transparent 60%);pointer-events:none}
.page-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-light),transparent)}
.container{max-width:1400px;margin:auto;padding:0 2rem;position:relative;z-index:1}
.page-content{text-align:center;max-width:600px;margin:0 auto}
.page-tag{font-size:.65rem;letter-spacing:.4em;text-transform:uppercase;color:var(--holo-cyan);font-weight:700;margin-bottom:1rem}
.page-title{font-family:var(--font-h);font-size:clamp(2rem,4.5vw,3.2rem);font-weight:500;color:var(--white);line-height:1.1}
.page-title span{color:var(--holo-violet);font-style:italic}

/* MAIN CONTENT */
.cart-main{padding:2rem 0 5rem}

/* CART GRID */
.cart-layout{display:grid;grid-template-columns:1fr 420px;gap:30px;align-items:start}

/* CART ITEMS */
.cart-items{display:flex;flex-direction:column;gap:12px}
.cart-item{display:grid;grid-template-columns:90px 1fr auto auto auto;gap:16px;align-items:center;background:var(--surface);border:1px solid var(--border);padding:1rem 1.2rem;transition:all .4s var(--ee)}
.cart-item:hover{border-color:var(--border-light);box-shadow:0 10px 30px rgba(0,0,0,.2)}
.cart-item-img{width:90px;height:110px;background:var(--surface-2);overflow:hidden;border:1px solid var(--border)}
.cart-item-img img{width:100%;height:100%;object-fit:cover;transition:transform .5s var(--ee)}
.cart-item:hover .cart-item-img img{transform:scale(1.05)}
.cart-item-info{min-width:0}
.cart-item-name{font-size:.88rem;font-weight:600;color:var(--white);line-height:1.4;margin-bottom:.3rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cart-item-name a{color:inherit;transition:color .3s}
.cart-item-name a:hover{color:var(--holo-violet)}
.cart-item-price{font-size:.8rem;color:var(--text-muted)}
.cart-item-subtotal{font-size:.95rem;font-weight:700;color:var(--white);min-width:100px;text-align:right}

/* QUANTITY CONTROLS */
.qty-control{display:flex;align-items:center;gap:0;border:1px solid var(--border);overflow:hidden}
.qty-btn{width:36px;height:36px;background:var(--surface-2);border:none;color:var(--text-muted);font-size:.9rem;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .3s}
.qty-btn:hover{background:var(--holo-violet);color:#fff}
.qty-btn:disabled{opacity:.3;cursor:not-allowed}
.qty-btn:disabled:hover{background:var(--surface-2);color:var(--text-muted)}
.qty-value{width:40px;height:36px;background:var(--surface);border:none;border-left:1px solid var(--border);border-right:1px solid var(--border);color:var(--white);font-family:var(--font-b);font-size:.8rem;font-weight:700;text-align:center}

/* REMOVE BUTTON */
.cart-remove{width:36px;height:36px;background:none;border:1px solid transparent;color:var(--text-muted);font-size:.8rem;cursor:pointer;display:flex;align-items:center;justify-content:center;border-radius:2px;transition:all .3s}
.cart-remove:hover{border-color:rgba(249,168,212,0.3);color:var(--holo-pink);background:rgba(249,168,212,0.08)}

/* CART SUMMARY */
.cart-summary{position:sticky;top:calc(var(--header-h) + 1.5rem);background:var(--surface);border:1px solid var(--border);overflow:hidden}
.summary-header{padding:1.2rem 1.5rem;background:linear-gradient(135deg,rgba(167,139,250,0.1),rgba(96,165,250,0.05));border-bottom:1px solid var(--border)}
.summary-header h3{font-family:var(--font-d);font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white);display:flex;align-items:center;gap:.6rem}
.summary-header h3 i{color:var(--holo-violet)}
.summary-body{padding:1.5rem}
.summary-row{display:flex;justify-content:space-between;align-items:center;padding:.5rem 0;font-size:.85rem}
.summary-row .label{color:var(--text-muted)}
.summary-row .value{color:var(--text);font-weight:500}
.summary-divider{height:1px;background:var(--border);margin:.8rem 0}
.summary-total{display:flex;justify-content:space-between;align-items:center;padding:.8rem 0}
.summary-total .label{font-size:.8rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white)}
.summary-total .value{font-family:var(--font-d);font-size:1.4rem;font-weight:800;color:var(--holo-cyan)}
.summary-note{font-size:.72rem;color:var(--text-muted);line-height:1.6;margin-bottom:1.2rem;display:flex;align-items:flex-start;gap:.5rem}
.summary-note i{color:var(--holo-violet);margin-top:2px}

/* CHECKOUT BUTTON */
.checkout-btn{display:flex;align-items:center;justify-content:center;gap:.7rem;width:100%;padding:1rem 1.5rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:all .4s var(--ee);position:relative;overflow:hidden;margin-bottom:.8rem}
.checkout-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--holo-blue),var(--holo-cyan));opacity:0;transition:opacity .4s}
.checkout-btn:hover::before{opacity:1}
.checkout-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--holo-glow)}
.checkout-btn span,.checkout-btn i{position:relative;z-index:1}

.clear-btn{display:flex;align-items:center;justify-content:center;gap:.5rem;width:100%;padding:.7rem;background:none;border:1px solid var(--border);color:var(--text-muted);font-family:var(--font-b);font-size:.7rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;cursor:pointer;transition:all .3s}
.clear-btn:hover{border-color:rgba(249,168,212,0.3);color:var(--holo-pink)}

/* CONTINUE SHOPPING */
.continue-link{display:inline-flex;align-items:center;gap:.5rem;font-size:.72rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);transition:all .3s;margin-bottom:1.5rem}
.continue-link:hover{color:var(--holo-violet);gap:.8rem}
.continue-link i{font-size:.6rem}

/* LOGIN PROMPT */
.login-prompt{text-align:center;padding:1.5rem;background:var(--surface-2);border:1px solid var(--border);margin-bottom:1.2rem}
.login-prompt h4{font-family:var(--font-h);font-size:1rem;color:var(--white);margin-bottom:.4rem}
.login-prompt p{font-size:.8rem;color:var(--text-muted);margin-bottom:1rem}
.login-btns{display:flex;gap:.8rem;justify-content:center}
.login-btn{padding:.7rem 1.5rem;font-size:.72rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;border:none;cursor:pointer;transition:all .3s var(--ee);display:inline-flex;align-items:center;gap:.4rem}
.login-btn.primary{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff}
.login-btn.primary:hover{box-shadow:0 8px 25px var(--holo-glow);transform:translateY(-2px)}
.login-btn.outline{background:none;border:1px solid var(--border-light);color:var(--text)}
.login-btn.outline:hover{border-color:var(--holo-cyan);color:var(--holo-cyan)}

/* CHECKOUT FORM */
.checkout-form{margin-top:1.2rem}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1rem}
.form-group{margin-bottom:1rem}
.form-label{display:block;font-size:.68rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);margin-bottom:.4rem}
.form-input{width:100%;padding:.8rem 1rem;background:var(--surface-2);border:1px solid var(--border);color:var(--white);font-family:var(--font-b);font-size:.85rem;outline:none;transition:all .4s var(--ee)}
.form-input::placeholder{color:var(--text-muted);opacity:.5}
.form-input:focus{border-color:var(--holo-violet);box-shadow:0 0 0 3px var(--holo-deep)}
.form-input[readonly]{opacity:.6;cursor:not-allowed}
.user-badge{display:flex;align-items:center;gap:.6rem;padding:.8rem 1rem;background:var(--surface-2);border:1px solid var(--border);margin-bottom:1.2rem;font-size:.8rem;color:var(--text-muted)}
.user-badge i{color:var(--holo-cyan)}
.user-badge strong{color:var(--white)}

/* SUCCESS STATE */
.success-overlay{position:fixed;inset:0;z-index:200;background:rgba(5,5,9,.95);display:flex;align-items:center;justify-content:center;animation:fadeIn .5s ease}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.success-card{text-align:center;max-width:480px;padding:3rem;animation:popIn .6s var(--ee)}
@keyframes popIn{from{opacity:0;transform:scale(.8) translateY(20px)}to{opacity:1;transform:scale(1) translateY(0)}}
.success-icon{width:100px;height:100px;margin:0 auto 1.5rem;border-radius:50%;background:linear-gradient(135deg,rgba(34,211,238,0.15),rgba(167,139,250,0.1));border:2px solid rgba(34,211,238,0.3);display:flex;align-items:center;justify-content:center;font-size:2.5rem;color:var(--holo-cyan);animation:successPulse 2s ease-in-out infinite}
@keyframes successPulse{0%,100%{box-shadow:0 0 0 0 rgba(34,211,238,0.2)}50%{box-shadow:0 0 0 20px rgba(34,211,238,0)}}
.success-title{font-family:var(--font-h);font-size:1.8rem;color:var(--white);margin-bottom:.5rem}
.success-msg{font-size:.9rem;color:var(--text-muted);line-height:1.7;margin-bottom:.5rem}
.success-order{display:inline-block;padding:.5rem 1.2rem;background:var(--surface-2);border:1px solid var(--border-light);font-family:var(--font-d);font-size:.85rem;font-weight:700;color:var(--holo-cyan);letter-spacing:.05em;margin:1rem 0 2rem}
.success-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
.success-btn{padding:.9rem 2rem;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border:none;cursor:pointer;transition:all .4s var(--ee);display:inline-flex;align-items:center;gap:.5rem}
.success-btn.primary{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff}
.success-btn.primary:hover{box-shadow:0 8px 30px var(--holo-glow);transform:translateY(-2px)}
.success-btn.outline{background:none;border:1px solid var(--border-light);color:var(--text)}
.success-btn.outline:hover{border-color:var(--holo-cyan);color:var(--holo-cyan)}

/* EMPTY STATE */
.empty-state{text-align:center;padding:5rem 2rem}
.empty-icon{width:120px;height:120px;margin:0 auto 2rem;border-radius:50%;background:var(--surface);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:3rem;color:var(--border-light)}
.empty-title{font-family:var(--font-h);font-size:1.5rem;color:var(--white);margin-bottom:.5rem}
.empty-desc{font-size:.9rem;color:var(--text-muted);margin-bottom:2rem;max-width:400px;margin-left:auto;margin-right:auto;line-height:1.7}
.empty-btn{display:inline-flex;align-items:center;gap:.6rem;padding:1rem 2.5rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:all .4s var(--ee)}
.empty-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--holo-glow)}

/* STATUS MESSAGES */
.status-msg{padding:1rem 1.2rem;margin-bottom:1.5rem;font-size:.82rem;font-weight:600;display:flex;align-items:center;gap:.7rem;animation:statusIn .5s var(--ee)}
@keyframes statusIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
.status-msg.error{background:rgba(249,168,212,0.08);border:1px solid rgba(249,168,212,0.2);color:var(--holo-pink)}
.status-msg i{font-size:.9rem;flex-shrink:0}

/* FOOTER */
.site-footer{background:var(--void);color:var(--text-muted);padding:2.5rem 0 1.5rem;border-top:1px solid var(--border);position:relative;z-index:1}
.footer-inner{max-width:1400px;margin:auto;padding:0 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-inner p{font-size:.72rem}

/* RESPONSIVE */
@media(max-width:1024px){.cart-layout{grid-template-columns:1fr}.cart-summary{position:static}.hdr-nav{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){.cart-item{grid-template-columns:70px 1fr;gap:12px;padding:.8rem}.cart-item-price{grid-column:1/-1;margin-top:-.3rem}.cart-item-subtotal{grid-column:2;text-align:left}.qty-control{grid-column:2}.cart-remove{grid-column:2;justify-content:flex-start;margin-top:-.5rem}.form-row{grid-template-columns:1fr}.page-hero{padding:calc(var(--header-h) + 2.5rem) 0 2rem}}
@media(max-width:480px){.container{padding:0 1rem}.cart-item-img{width:70px;height:90px}.summary-body{padding:1.2rem}.success-card{padding:2rem 1.5rem}.success-btns{flex-direction:column}}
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
      <a href="<?= $base_url ?>cart.php" style="color:var(--holo-cyan)">Cart</a>
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon"><i class="far fa-heart"></i></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon"><i class="fas fa-shopping-bag"></i><span class="hdr-cart-badge <?= $cart_count > 0 ? 'visible' : '' ?>"><?= $cart_count ?></span></a>
      <button class="hdr-burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<!-- PAGE HERO -->
<section class="page-hero">
  <div class="container">
    <div class="page-content">
      <p class="page-tag"><i class="fas fa-shopping-bag" style="margin-right:.5rem"></i> Your Selection</p>
      <h1 class="page-title">Shopping <span>Cart</span></h1>
    </div>
  </div>
</section>

<!-- MAIN CONTENT -->
<section class="cart-main">
  <div class="container">

    <?php if ($checkout_success): ?>
    <!-- SUCCESS STATE -->
    <div class="success-overlay">
      <div class="success-card">
        <div class="success-icon"><i class="fas fa-check"></i></div>
        <h2 class="success-title">Order Placed!</h2>
        <p class="success-msg">Thank you, <?= htmlspecialchars($checkout_name) ?>. Your order has been received and is being processed.</p>
        <div class="success-order">Order #<?= str_pad($order_id, 5, '0', STR_PAD_LEFT) ?></div>
        <p class="success-msg" style="font-size:.8rem">You'll receive a confirmation via WhatsApp or email shortly.</p>
        <div class="success-btns">
          <a href="<?= $base_url ?>dashboard.php" class="success-btn primary"><i class="fas fa-box"></i> <span>View Orders</span></a>
          <a href="<?= $base_url ?>" class="success-btn outline"><i class="fas fa-arrow-left" style="font-size:.6rem"></i> <span>Continue Shopping</span></a>
        </div>
      </div>
    </div>

    <?php elseif (isset($_SESSION['flash_error'])): ?>
    <!-- FLASH ERROR -->
    <div class="status-msg error">
      <i class="fas fa-exclamation-circle"></i>
      <?= $_SESSION['flash_error'] ?>
      <?php unset($_SESSION['flash_error']); ?>
    </div>

    <?php elseif (empty($_SESSION['cart'])): ?>
    <!-- EMPTY STATE -->
    <div class="empty-state">
      <div class="empty-icon"><i class="fas fa-shopping-bag"></i></div>
      <h2 class="empty-title">Your Cart is Empty</h2>
      <p class="empty-desc">Looks like you haven't added any items yet. Explore our collections and find something you love.</p>
      <a href="<?= $base_url ?>" class="empty-btn"><i class="fas fa-arrow-left" style="font-size:.65rem"></i> Start Shopping</a>
    </div>

    <?php else: ?>
    <!-- CART WITH ITEMS -->
    <a href="<?= $base_url ?>" class="continue-link"><i class="fas fa-arrow-left"></i> Continue Shopping</a>

    <?php if (!empty($error_msg)): ?>
      <div class="status-msg error" style="margin-bottom:1.5rem">
        <i class="fas fa-exclamation-circle"></i>
        <?= $error_msg ?>
      </div>
    <?php endif; ?>

    <div class="cart-layout">
      <!-- LEFT: CART ITEMS -->
      <div class="cart-items">
        <?php
        $ids = implode(',', array_fill(0, count($_SESSION['cart']), '?'));
        $stmt = $pdo->prepare("SELECT * FROM products WHERE id IN ($ids)");
        $stmt->execute(array_keys($_SESSION['cart']));
        $grand_total = 0;
        $item_count = 0;
        
        while ($row = $stmt->fetch()):
            $qty = $_SESSION['cart'][$row['id']];
            $subtotal = $row['price'] * $qty;
            $grand_total += $subtotal;
            $item_count += $qty;
            $img_src = !empty($row['image']) ? $base_url . 'assets/img/' . $row['image'] : 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=200&h=250&fit=crop&q=80';
        ?>
        <div class="cart-item">
          <div class="cart-item-img">
            <a href="<?= $base_url ?>product.php?slug=<?= urlencode($row['slug']) ?>">
              <img src="<?= htmlspecialchars($img_src) ?>" alt="<?= htmlspecialchars($row['name']) ?>" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=200&h=250&fit=crop&q=80'">
            </a>
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name"><a href="<?= $base_url ?>product.php?slug=<?= urlencode($row['slug']) ?>"><?= htmlspecialchars($row['name']) ?></a></div>
            <div class="cart-item-price"><?= number_format($row['price'], 0, ',', ' ') ?> XAF each</div>
          </div>
          <div class="qty-control">
            <a href="<?= $base_url ?>cart.php?action=update&id=<?= $row['id'] ?>&qty=<?= $qty - 1 ?>" class="qty-btn" <?= $qty <= 1 ? 'disabled' : '' ?>><i class="fas fa-minus" style="font-size:.6rem"></i></a>
            <div class="qty-value"><?= $qty ?></div>
            <a href="<?= $base_url ?>cart.php?action=update&id=<?= $row['id'] ?>&qty=<?= $qty + 1 ?>" class="qty-btn" <?= $qty >= 10 ? 'disabled' : '' ?>><i class="fas fa-plus" style="font-size:.6rem"></i></a>
          </div>
          <div class="cart-item-subtotal"><?= number_format($subtotal, 0, ',', ' ') ?> XAF</div>
          <button onclick="if(confirm('Remove this item?'))window.location='<?= $base_url ?>cart.php?action=remove&id=<?= $row['id'] ?>'" class="cart-remove" title="Remove"><i class="fas fa-trash-alt"></i></button>
        </div>
        <?php endwhile; ?>
      </div>

      <!-- RIGHT: SUMMARY -->
      <div class="cart-summary">
        <div class="summary-header">
          <h3><i class="fas fa-receipt"></i> Order Summary</h3>
        </div>
        <div class="summary-body">
          <div class="summary-row">
            <span class="label">Items (<?= $item_count ?>)</span>
            <span class="value"><?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
          </div>
          <div class="summary-row">
            <span class="label">Delivery</span>
            <span class="value" style="color:var(--holo-cyan)">Free</span>
          </div>
          <div class="summary-divider"></div>
          <div class="summary-total">
            <span class="label">Total</span>
            <span class="value"><?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
          </div>
          
          <div class="summary-note">
            <i class="fas fa-info-circle"></i>
            <span>Free nationwide delivery across all 10 regions. Payment via MTN MoMo or Orange Money.</span>
          </div>

          <?php if (!isset($_SESSION['customer_logged_in'])): ?>
          <!-- LOGIN PROMPT -->
          <div class="login-prompt">
            <h4>Login to Checkout</h4>
            <p>You need an account to place orders and track your history.</p>
            <div class="login-btns">
              <a href="<?= $base_url ?>login.php" class="login-btn primary"><i class="fas fa-sign-in-alt"></i> Login</a>
              <a href="<?= $base_url ?>register.php" class="login-btn outline"><i class="fas fa-user-plus"></i> Sign Up</a>
            </div>
          </div>
          <?php else: ?>
          <!-- CHECKOUT FORM -->
          <div class="user-badge">
            <i class="fas fa-user-check"></i>
            <span>Ordering as <strong><?= htmlspecialchars($_SESSION['customer_name']) ?></strong></span>
          </div>

          <form method="post" class="checkout-form">
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input type="text" name="name" class="form-input" value="<?= htmlspecialchars($_SESSION['customer_name']) ?>" readonly>
              </div>
              <div class="form-group">
                <label class="form-label">Phone Number *</label>
                <input type="tel" name="phone" class="form-input" placeholder="+237 6XX XXX XXX" required>
              </div>
            </div>
            
            <input type="hidden" name="total" value="<?= $grand_total ?>">
            
            <button type="submit" name="checkout" class="checkout-btn">
              <span>Place Order</span>
              <i class="fas fa-lock" style="font-size:.65rem"></i>
            </button>
            <a href="<?= $base_url ?>cart.php?action=empty" class="clear-btn" onclick="return confirm('Clear all items from cart?')">
              <i class="fas fa-trash-alt" style="font-size:.6rem"></i> Clear Cart
            </a>
          </form>
          <?php endif; ?>
        </div>
      </div>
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

/* ---- Mobile Burger ---- */
document.getElementById('hdrBurger').addEventListener('click',function(){
  this.classList.toggle('active');
});
</script>
<?php include 'includes/footer.php'; ?>