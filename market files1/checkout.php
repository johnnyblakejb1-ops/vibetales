<?php
// ============================================================
// CHECKOUT.PHP - Premium ACT4 Theme
// ============================================================

ob_start();
session_start();
require 'includes/db_connect.php';

 $base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443 ? "https://" : "http://") . $_SERVER['HTTP_HOST'] . "/";

// ============================================================
// SECURITY & CART CHECK
// ============================================================

if (empty($_SESSION['cart'])) {
    header("Location: " . $base_url . "cart.php");
    exit;
}

if (!isset($_SESSION['customer_logged_in'])) {
    $_SESSION['redirect_url'] = $_SERVER['REQUEST_URI'];
    header("Location: " . $base_url . "login.php");
    exit;
}

// ============================================================
// PROCESS ORDER (POST REQUEST)
// ============================================================

 $checkout_success = false;
 $error_msg = "";
 $order_id = 0;
 $checkout_name = "";
 $checkout_phone = "";

if ($_SERVER['REQUEST_METHOD'] == 'POST' && isset($_POST['checkout'])) {
    
    if (empty($_POST['name']) || empty($_POST['phone'])) {
        $error_msg = "Please fill in your name and phone number.";
    } elseif (strlen($_POST['phone']) < 9) {
        $error_msg = "Please enter a valid phone number.";
    } else {
        try {
            $pdo->beginTransaction();
            
            $user_id = $_SESSION['customer_id'];
            $total_amount = 0;
            
            // Calculate total from DB (Secure - prevents price manipulation)
            foreach ($_SESSION['cart'] as $pid => $qty) {
                $stmt_price = $pdo->prepare("SELECT price FROM products WHERE id = ?");
                $stmt_price->execute([$pid]);
                $p = $stmt_price->fetch();
                if ($p) $total_amount += $p['price'] * $qty;
            }

            $name = $_POST['name'];
            $phone = $_POST['phone'];
            $region = $_POST['region'] ?? 'Douala';
            $address = $_POST['address'] ?? '';
            $checkout_name = $name;
            $checkout_phone = $phone;
            
            // 1. Insert Order
            $stmt = $pdo->prepare("INSERT INTO orders (user_id, customer_name, customer_phone, delivery_region, delivery_address, total_amount, order_status) VALUES (?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([$user_id, $name, $phone, $region, $address, $total_amount, 'Pending']);
            $order_id = $pdo->lastInsertId();
            
            // 2. Insert Items & Update Stock
            $stmt_item = $pdo->prepare("INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)");
            $stmt_stock = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id = ?");

            foreach ($_SESSION['cart'] as $pid => $qty) {
                $p_stmt = $pdo->prepare("SELECT price FROM products WHERE id = ?");
                $p_stmt->execute([$pid]);
                $product = $p_stmt->fetch();
                
                if ($product) {
                    $stmt_item->execute([$order_id, $pid, $qty, $product['price']]);
                    $stmt_stock->execute([$qty, $pid]);
                }
            }
        
            $pdo->commit();
            
            // 4. SEND EMAIL (Optional)
            if (file_exists('includes/send_order_email.php')) {
                require 'includes/send_order_email.php';
                try { sendOrderNotification($order_id, $name, $total_amount); } catch (Exception $e) {}
            }
            
            unset($_SESSION['cart']);
            $checkout_success = true;
            
        } catch (Exception $e) {
            $pdo->rollBack();
            $error_msg = "System Error: " . $e->getMessage();
        }
    }
}

// ============================================================
// PREPARE DISPLAY DATA
// ============================================================

 $grand_total = 0;
 $products_in_cart = [];
 $item_count = 0;

if (!empty($_SESSION['cart'])) {
    $ids = implode(',', array_fill(0, count($_SESSION['cart']), '?'));
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id IN ($ids)");
    $stmt->execute(array_keys($_SESSION['cart']));
    
    while ($row = $stmt->fetch()) {
        $qty = $_SESSION['cart'][$row['id']];
        $row['qty'] = $qty;
        $row['subtotal'] = $row['price'] * $qty;
        $grand_total += $row['subtotal'];
        $item_count += $qty;
        $products_in_cart[] = $row;
    }
}

 $cameroon_regions = [
    'Douala' => 'Douala (Littoral)',
    'Yaounde' => 'Yaoundé (Centre)',
    'Buea' => 'Buea (South West)',
    'Bamenda' => 'Bamenda (North West)',
    'Limbe' => 'Limbe (South West)',
    'Bafoussam' => 'Bafoussam (West)',
    'Ngaoundere' => 'Ngaoundéré (Adamawa)',
    'Garoua' => 'Garoua (North)',
    'Maroua' => 'Maroua (Far North)',
    'Ebolowa' => 'Ebolowa (South)',
    'Other' => 'Other Region'
];

 $page_title = "Checkout — ACT4";
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= htmlspecialchars($page_title) ?></title>
<meta name="description" content="Complete your order at ACT4 — Cameroon's premier fashion destination. Secure checkout with MTN MoMo & Orange Money.">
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
  --gold:#fde68a;
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);--header-h:72px;
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:var(--void);color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;min-height:100vh}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}
::selection{background:var(--holo-violet);color:#fff}

/* AMBIENT */
#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.2}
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
.hdr-nav{display:flex;gap:2rem;align-items:center}
.hdr-nav a{font-size:.7rem;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:var(--text-muted);transition:color .4s;position:relative}
.hdr-nav a::after{content:'';position:absolute;bottom:-2px;left:0;width:0;height:1px;background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));transition:width .4s var(--ee)}
.hdr-nav a:hover{color:var(--white)}.hdr-nav a:hover::after{width:100%}
.hdr-burger{display:none;flex-direction:column;gap:5px;cursor:pointer;padding:8px;z-index:101;background:none;border:none}
.hdr-burger span{width:24px;height:2px;background:var(--white);transition:all .5s var(--ee);display:block}

/* PAGE HERO */
.page-hero{position:relative;padding:calc(var(--header-h) + 3rem) 0 2rem;overflow:hidden}
.page-hero::before{content:'';position:absolute;top:-40%;left:50%;transform:translateX(-50%);width:700px;height:700px;background:radial-gradient(circle,rgba(34,211,238,0.08) 0%,transparent 60%);pointer-events:none}
.page-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-light),transparent)}
.container{max-width:1200px;margin:auto;padding:0 2rem;position:relative;z-index:1}

/* PROGRESS STEPS */
.checkout-steps{display:flex;align-items:center;justify-content:center;gap:0;margin-bottom:2.5rem}
.step{display:flex;align-items:center;gap:.6rem;font-size:.72rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted)}
.step.active{color:var(--holo-cyan)}
.step.completed{color:var(--holo-violet)}
.step-num{width:32px;height:32px;border-radius:50%;border:1px solid var(--border);display:flex;align-items:center;justify-content:center;font-size:.7rem;font-weight:700;transition:all .4s}
.step.active .step-num{border-color:var(--holo-cyan);background:rgba(34,211,238,0.1);color:var(--holo-cyan);box-shadow:0 0 15px rgba(34,211,238,0.2)}
.step.completed .step-num{border-color:var(--holo-violet);background:var(--holo-violet);color:#fff}
.step-line{width:60px;height:1px;background:var(--border);margin:0 .8rem}
.step-line.active{background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan))}

.page-title{font-family:var(--font-h);font-size:clamp(1.8rem,4vw,2.8rem);font-weight:500;color:var(--white);text-align:center;line-height:1.1;margin-bottom:.3rem}
.page-subtitle{text-align:center;font-size:.85rem;color:var(--text-muted);margin-bottom:2rem}

/* MAIN LAYOUT */
.checkout-main{padding:0 0 5rem}
.checkout-layout{display:grid;grid-template-columns:1fr 440px;gap:30px;align-items:start}

/* ORDER SUMMARY */
.order-summary{background:var(--surface);border:1px solid var(--border);overflow:hidden}
.summary-header{padding:1.2rem 1.5rem;background:linear-gradient(135deg,rgba(167,139,250,0.08),rgba(96,165,250,0.04));border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.summary-header h3{font-family:var(--font-d);font-size:.78rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white);display:flex;align-items:center;gap:.5rem}
.summary-header h3 i{color:var(--holo-violet)}
.summary-count{font-size:.7rem;color:var(--text-muted);background:var(--surface-2);padding:.3rem .7rem;border-radius:2px}
.summary-items{max-height:400px;overflow-y:auto}
.summary-item{display:flex;gap:12px;padding:1rem 1.5rem;border-bottom:1px solid var(--border);transition:background .3s}
.summary-item:last-child{border-bottom:none}
.summary-item:hover{background:var(--glass)}
.summary-item-img{width:64px;height:80px;background:var(--surface-2);overflow:hidden;border:1px solid var(--border);flex-shrink:0}
.summary-item-img img{width:100%;height:100%;object-fit:cover}
.summary-item-info{flex:1;min-width:0}
.summary-item-name{font-size:.82rem;font-weight:600;color:var(--white);line-height:1.3;margin-bottom:.2rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.summary-item-meta{font-size:.72rem;color:var(--text-muted);display:flex;gap:.8rem}
.summary-item-price{font-size:.85rem;font-weight:700;color:var(--holo-cyan);text-align:right;white-space:nowrap}

/* TOTALS */
.summary-totals{padding:1.2rem 1.5rem;border-top:1px solid var(--border);background:var(--surface-2)}
.total-row{display:flex;justify-content:space-between;align-items:center;padding:.4rem 0;font-size:.82rem}
.total-row .label{color:var(--text-muted)}
.total-row .value{color:var(--text);font-weight:500}
.total-row.free .value{color:var(--holo-cyan)}
.total-divider{height:1px;background:var(--border);margin:.6rem 0}
.total-grand{display:flex;justify-content:space-between;align-items:center;padding:.6rem 0}
.total-grand .label{font-size:.75rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white)}
.total-grand .value{font-family:var(--font-d);font-size:1.5rem;font-weight:800;background:linear-gradient(90deg,var(--holo-cyan),var(--holo-blue));-webkit-background-clip:text;background-clip:text;color:transparent}

/* CHECKOUT FORM */
.checkout-panel{background:var(--surface);border:1px solid var(--border);overflow:hidden;position:sticky;top:calc(var(--header-h) + 1rem)}
.checkout-panel-header{padding:1.2rem 1.5rem;background:linear-gradient(135deg,rgba(34,211,238,0.08),rgba(167,139,250,0.04));border-bottom:1px solid var(--border)}
.checkout-panel-header h3{font-family:var(--font-d);font-size:.78rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white);display:flex;align-items:center;gap:.5rem}
.checkout-panel-header h3 i{color:var(--holo-cyan)}
.checkout-panel-body{padding:1.5rem}

/* USER BADGE */
.user-badge{display:flex;align-items:center;gap:.8rem;padding:.8rem 1rem;background:var(--surface-2);border:1px solid var(--border);margin-bottom:1.5rem}
.user-avatar{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));display:flex;align-items:center;justify-content:center;font-size:.8rem;font-weight:700;color:#fff}
.user-info{font-size:.8rem;color:var(--text-muted)}
.user-info strong{color:var(--white);display:block}

/* FORM */
.form-section{margin-bottom:1.5rem}
.form-section-title{font-size:.68rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--holo-violet);margin-bottom:1rem;display:flex;align-items:center;gap:.5rem}
.form-section-title::after{content:'';flex:1;height:1px;background:var(--border)}
.form-group{margin-bottom:1rem}
.form-label{display:block;font-size:.7rem;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted);margin-bottom:.4rem}
.form-label .req{color:var(--holo-pink)}
.form-input,.form-select{width:100%;padding:.85rem 1rem;background:var(--surface-2);border:1px solid var(--border);color:var(--white);font-family:var(--font-b);font-size:.85rem;outline:none;transition:all .4s var(--ee);appearance:none}
.form-input::placeholder{color:var(--text-muted);opacity:.4}
.form-input:focus,.form-select:focus{border-color:var(--holo-violet);box-shadow:0 0 0 3px var(--holo-deep)}
.form-select{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%238888a8' d='M6 8L1 3h10z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 1rem center;padding-right:2.5rem;cursor:pointer}
.form-select option{background:var(--surface-2);color:var(--text)}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}

/* PAYMENT METHODS */
.payment-methods{display:grid;grid-template-columns:1fr 1fr;gap:.8rem;margin-bottom:1.5rem}
.payment-method{position:relative;padding:1rem;background:var(--surface-2);border:1px solid var(--border);cursor:pointer;transition:all .3s;text-align:center}
.payment-method:hover{border-color:var(--border-light)}
.payment-method.active{border-color:var(--holo-cyan);background:rgba(34,211,238,0.05)}
.payment-method input{position:absolute;opacity:0}
.payment-method-icon{font-size:1.8rem;margin-bottom:.4rem}
.payment-method-name{font-size:.72rem;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--white)}
.payment-method-tag{font-size:.6rem;color:var(--text-muted);margin-top:.2rem}
.mtn-color{color:#FFC107}.orange-color{color:#FF6600}

/* TRUST BADGES */
.trust-badges{display:flex;justify-content:center;gap:1.2rem;margin-bottom:1.5rem;padding:1rem;background:var(--surface-2);border:1px solid var(--border)}
.trust-badge{text-align:center}
.trust-badge i{font-size:.9rem;color:var(--holo-violet);margin-bottom:.3rem;display:block}
.trust-badge span{font-size:.6rem;color:var(--text-muted);letter-spacing:.05em;text-transform:uppercase;display:block}

/* PLACE ORDER BUTTON */
.place-order-btn{display:flex;align-items:center;justify-content:center;gap:.7rem;width:100%;padding:1.1rem 1.5rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.82rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:all .4s var(--ee);position:relative;overflow:hidden}
.place-order-btn::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--holo-blue),var(--holo-cyan));opacity:0;transition:opacity .4s}
.place-order-btn:hover::before{opacity:1}
.place-order-btn:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--holo-glow)}
.place-order-btn span,.place-order-btn i{position:relative;z-index:1}
.place-order-btn .btn-amount{opacity:.7;font-weight:500;font-size:.75rem}

/* BACK LINK */
.back-link{display:inline-flex;align-items:center;gap:.5rem;font-size:.72rem;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);transition:all .3s;margin-bottom:1.5rem}
.back-link:hover{color:var(--holo-violet);gap:.8rem}

/* ERROR */
.status-msg{padding:1rem 1.2rem;margin-bottom:1.2rem;font-size:.82rem;font-weight:600;display:flex;align-items:center;gap:.7rem;animation:statusIn .5s var(--ee);background:rgba(249,168,212,0.08);border:1px solid rgba(249,168,212,0.2);color:var(--holo-pink)}
@keyframes statusIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
.status-msg i{font-size:.9rem;flex-shrink:0}

/* SUCCESS OVERLAY */
.success-overlay{position:fixed;inset:0;z-index:200;background:rgba(5,5,9,.97);display:flex;align-items:center;justify-content:center;animation:fadeIn .6s ease}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.success-card{text-align:center;max-width:520px;padding:3rem 2.5rem;animation:popIn .7s var(--ee)}
@keyframes popIn{from{opacity:0;transform:scale(.8) translateY(30px)}to{opacity:1;transform:scale(1) translateY(0)}}
.success-icon-wrap{position:relative;width:120px;height:120px;margin:0 auto 2rem}
.success-icon-ring{position:absolute;inset:0;border-radius:50%;border:2px solid transparent;border-top-color:var(--holo-cyan);animation:spin 1.5s linear infinite}
.success-icon-ring:nth-child(2){inset:10px;border-top-color:var(--holo-violet);animation-duration:2s;animation-direction:reverse}
@keyframes spin{to{transform:rotate(360deg)}}
.success-icon{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.success-icon-inner{width:80px;height:80px;border-radius:50%;background:linear-gradient(135deg,rgba(34,211,238,0.15),rgba(167,139,250,0.1));border:2px solid rgba(34,211,238,0.3);display:flex;align-items:center;justify-content:center;font-size:2rem;color:var(--holo-cyan);animation:successPulse 2s ease-in-out infinite}
@keyframes successPulse{0%,100%{box-shadow:0 0 0 0 rgba(34,211,238,0.2)}50%{box-shadow:0 0 0 20px rgba(34,211,238,0)}}
.success-title{font-family:var(--font-h);font-size:2rem;color:var(--white);margin-bottom:.5rem}
.success-subtitle{font-size:.9rem;color:var(--text-muted);margin-bottom:1.5rem;line-height:1.7}
.success-order-id{display:inline-block;padding:.6rem 1.5rem;background:var(--surface-2);border:1px solid var(--border-light);font-family:var(--font-d);font-size:.9rem;font-weight:700;color:var(--holo-cyan);letter-spacing:.05em;margin-bottom:1.5rem}
.success-details{background:var(--surface);border:1px solid var(--border);padding:1.2rem;margin-bottom:2rem;text-align:left}
.success-detail-row{display:flex;justify-content:space-between;align-items:center;padding:.4rem 0;font-size:.82rem}
.success-detail-row:not(:last-child){border-bottom:1px solid var(--border)}
.success-detail-row .label{color:var(--text-muted)}
.success-detail-row .value{color:var(--white);font-weight:600}
.success-note{font-size:.78rem;color:var(--text-muted);line-height:1.6;margin-bottom:2rem;display:flex;align-items:flex-start;gap:.6rem}
.success-note i{color:var(--holo-violet);margin-top:3px}
.success-btns{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap}
.success-btn{padding:.9rem 2rem;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border:none;cursor:pointer;transition:all .4s var(--ee);display:inline-flex;align-items:center;gap:.5rem}
.success-btn.primary{background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff}
.success-btn.primary:hover{box-shadow:0 8px 30px var(--holo-glow);transform:translateY(-2px)}
.success-btn.outline{background:none;border:1px solid var(--border-light);color:var(--text)}
.success-btn.outline:hover{border-color:var(--holo-cyan);color:var(--holo-cyan)}

/* CONFETTI PARTICLES */
.confetti-container{position:fixed;inset:0;pointer-events:none;z-index:201;overflow:hidden}
.confetti{position:absolute;width:10px;height:10px;top:-20px;animation:confettiFall linear forwards}
@keyframes confettiFall{to{top:110vh;transform:rotate(720deg)}}

/* FOOTER */
.site-footer{background:var(--void);color:var(--text-muted);padding:2rem 0 1.5rem;border-top:1px solid var(--border);position:relative;z-index:1;margin-top:3rem}
.footer-inner{max-width:1200px;margin:auto;padding:0 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-inner p{font-size:.72rem}

/* RESPONSIVE */
@media(max-width:1024px){.checkout-layout{grid-template-columns:1fr}.checkout-panel{position:static}.hdr-nav{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){.checkout-steps{gap:0}.step-label{display:none}.step-line{width:40px}.payment-methods{grid-template-columns:1fr}.form-row{grid-template-columns:1fr}.trust-badges{flex-wrap:wrap;gap:.8rem}.page-hero{padding:calc(var(--header-h) + 2rem) 0 1.5rem}.summary-items{max-height:250px}}
@media(max-width:480px){.container{padding:0 1rem}.checkout-panel-body{padding:1.2rem}.success-card{padding:2rem 1.5rem}.success-btns{flex-direction:column}.success-details{padding:1rem}}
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
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon"><i class="far fa-heart"></i></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon"><i class="fas fa-shopping-bag"></i></a>
      <button class="hdr-burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<?php if ($checkout_success): ?>
<!-- ============ SUCCESS STATE ============ -->
<div class="success-overlay">
  <div class="confetti-container" id="confettiContainer"></div>
  <div class="success-card">
    <div class="success-icon-wrap">
      <div class="success-icon-ring"></div>
      <div class="success-icon-ring"></div>
      <div class="success-icon"><div class="success-icon-inner"><i class="fas fa-check"></i></div></div>
    </div>
    <h2 class="success-title">Order Confirmed!</h2>
    <p class="success-subtitle">Thank you, <?= htmlspecialchars($checkout_name) ?>. Your order has been received and is being prepared.</p>
    <div class="success-order-id">Order #<?= str_pad($order_id, 6, '0', STR_PAD_LEFT) ?></div>
    
    <div class="success-details">
      <div class="success-detail-row">
        <span class="label">Total Amount</span>
        <span class="value"><?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
      </div>
      <div class="success-detail-row">
        <span class="label">Payment Method</span>
        <span class="value"><?= htmlspecialchars($_POST['payment_method'] ?? 'Mobile Money') ?></span>
      </div>
      <div class="success-detail-row">
        <span class="label">Delivery To</span>
        <span class="value"><?= htmlspecialchars($_POST['region'] ?? 'Douala') ?></span>
      </div>
      <div class="success-detail-row">
        <span class="label">Phone</span>
        <span class="value"><?= htmlspecialchars($checkout_phone) ?></span>
      </div>
    </div>

    <div class="success-note">
      <i class="fas fa-info-circle"></i>
      <span>You'll receive a confirmation message on WhatsApp shortly. Our team will contact you to confirm delivery details.</span>
    </div>

    <div class="success-btns">
      <a href="<?= $base_url ?>dashboard.php" class="success-btn primary"><i class="fas fa-box"></i> <span>View My Orders</span></a>
      <a href="<?= $base_url ?>" class="success-btn outline"><i class="fas fa-arrow-left" style="font-size:.6rem"></i> <span>Continue Shopping</span></a>
    </div>
  </div>
</div>

<?php else: ?>
<!-- ============ CHECKOUT FORM ============ -->
<section class="page-hero">
  <div class="container">
    <!-- Progress Steps -->
    <div class="checkout-steps">
      <div class="step completed">
        <div class="step-num"><i class="fas fa-check" style="font-size:.55rem"></i></div>
        <span class="step-label">Cart</span>
      </div>
      <div class="step-line active"></div>
      <div class="step active">
        <div class="step-num">2</div>
        <span class="step-label">Checkout</span>
      </div>
      <div class="step-line"></div>
      <div class="step">
        <div class="step-num">3</div>
        <span class="step-label">Confirmed</span>
      </div>
    </div>

    <h1 class="page-title">Complete Your <em style="font-family:var(--font-h);font-style:italic;background:linear-gradient(90deg,var(--holo-cyan),var(--holo-blue));-webkit-background-clip:text;background-clip:text;color:transparent">Order</em></h1>
    <p class="page-subtitle">Review your items and provide delivery details below</p>
  </div>
</section>

<section class="checkout-main">
  <div class="container">
    <?php if (!empty($error_msg)): ?>
      <div class="status-msg">
        <i class="fas fa-exclamation-circle"></i>
        <?= $error_msg ?>
      </div>
    <?php endif; ?>

    <a href="<?= $base_url ?>cart.php" class="back-link"><i class="fas fa-arrow-left" style="font-size:.6rem"></i> Back to Cart</a>

    <div class="checkout-layout">
      <!-- LEFT: ORDER SUMMARY -->
      <div class="order-summary">
        <div class="summary-header">
          <h3><i class="fas fa-shopping-bag"></i> Order Summary</h3>
          <span class="summary-count"><?= $item_count ?> item<?= $item_count > 1 ? 's' : '' ?></span>
        </div>
        <div class="summary-items">
          <?php foreach ($products_in_cart as $item):
            $img_src = !empty($item['image']) ? $base_url . 'assets/img/' . $item['image'] : 'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=150&h=190&fit=crop&q=80';
          ?>
          <div class="summary-item">
            <div class="summary-item-img">
              <img src="<?= htmlspecialchars($img_src) ?>" alt="<?= htmlspecialchars($item['name']) ?>" onerror="this.src='https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=150&h=190&fit=crop&q=80'">
            </div>
            <div class="summary-item-info">
              <div class="summary-item-name"><?= htmlspecialchars($item['name']) ?></div>
              <div class="summary-item-meta">
                <span><?= number_format($item['price'], 0, ',', ' ') ?> XAF</span>
                <span>× <?= $item['qty'] ?></span>
              </div>
            </div>
            <div class="summary-item-price"><?= number_format($item['subtotal'], 0, ',', ' ') ?> XAF</div>
          </div>
          <?php endforeach; ?>
        </div>
        <div class="summary-totals">
          <div class="total-row">
            <span class="label">Subtotal</span>
            <span class="value"><?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
          </div>
          <div class="total-row free">
            <span class="label">Delivery</span>
            <span class="value"><i class="fas fa-check-circle" style="margin-right:.3rem;font-size:.7rem"></i> Free</span>
          </div>
          <div class="total-divider"></div>
          <div class="total-grand">
            <span class="label">Total</span>
            <span class="value"><?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
          </div>
        </div>
      </div>

      <!-- RIGHT: CHECKOUT FORM -->
      <div class="checkout-panel">
        <div class="checkout-panel-header">
          <h3><i class="fas fa-truck-fast"></i> Delivery & Payment</h3>
        </div>
        <div class="checkout-panel-body">
          
          <!-- User Badge -->
          <div class="user-badge">
            <div class="user-avatar"><?= strtoupper(substr($_SESSION['customer_name'], 0, 1)) ?></div>
            <div class="user-info">
              <strong><?= htmlspecialchars($_SESSION['customer_name']) ?></strong>
              <span>Logged in</span>
            </div>
          </div>

          <form method="post" id="checkoutForm">
            <!-- Contact Info -->
            <div class="form-section">
              <div class="form-section-title">Contact Information</div>
              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Full Name <span class="req">*</span></label>
                  <input type="text" name="name" class="form-input" value="<?= htmlspecialchars($_SESSION['customer_name']) ?>" required>
                </div>
                <div class="form-group">
                  <label class="form-label">Phone Number <span class="req">*</span></label>
                  <input type="tel" name="phone" class="form-input" placeholder="+237 6XX XXX XXX" required>
                </div>
              </div>
            </div>

            <!-- Delivery Info -->
            <div class="form-section">
              <div class="form-section-title">Delivery Location</div>
              <div class="form-group">
                <label class="form-label">Region <span class="req">*</span></label>
                <select name="region" class="form-select" required>
                  <option value="" disabled selected>Select your region</option>
                  <?php foreach ($cameroon_regions as $key => $label): ?>
                  <option value="<?= $key ?>" <?= (isset($_POST['region']) && $_POST['region'] == $key) ? 'selected' : '' ?>><?= $label ?></option>
                  <?php endforeach; ?>
                </select>
              </div>
              <div class="form-group">
                <label class="form-label">Delivery Address</label>
                <input type="text" name="address" class="form-input" placeholder="Quartier, landmark, etc. (optional)">
              </div>
            </div>

            <!-- Payment Method -->
            <div class="form-section">
              <div class="form-section-title">Payment Method</div>
              <div class="payment-methods">
                <label class="payment-method active">
                  <input type="radio" name="payment_method" value="MTN MoMo" checked>
                  <div class="payment-method-icon mtn-color"><i class="fas fa-mobile-screen-button"></i></div>
                  <div class="payment-method-name">MTN MoMo</div>
                  <div class="payment-method-tag">Recommended</div>
                </label>
                <label class="payment-method">
                  <input type="radio" name="payment_method" value="Orange Money">
                  <div class="payment-method-icon orange-color"><i class="fas fa-mobile-screen-button"></i></div>
                  <div class="payment-method-name">Orange Money</div>
                  <div class="payment-method-tag">Also available</div>
                </label>
              </div>
            </div>

            <!-- Trust Badges -->
            <div class="trust-badges">
              <div class="trust-badge">
                <i class="fas fa-shield-halved"></i>
                <span>Secure</span>
              </div>
              <div class="trust-badge">
                <i class="fas fa-truck-fast"></i>
                <span>Free Delivery</span>
              </div>
              <div class="trust-badge">
                <i class="fas fa-rotate-left"></i>
                <span>7-Day Return</span>
              </div>
            </div>

            <!-- Hidden Total -->
            <input type="hidden" name="total" value="<?= $grand_total ?>">

            <!-- Submit -->
            <button type="submit" name="checkout" class="place-order-btn">
              <i class="fas fa-lock" style="font-size:.7rem"></i>
              <span>Place Order</span>
              <span class="btn-amount">— <?= number_format($grand_total, 0, ',', ' ') ?> XAF</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</section>
<?php endif; ?>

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
  var dots=[],n=innerWidth>768?30:12;
  for(var i=0;i<n;i++){
    var cols=['167,139,250','34,211,238','249,168,212','96,165,250'];
    dots.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.2+.2,vy:-(Math.random()*.1+.03),vx:(Math.random()-.5)*.05,o:Math.random()*.25+.05,c:cols[Math.floor(Math.random()*cols.length)]})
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

/* ---- Payment Method Selection ---- */
document.querySelectorAll('.payment-method').forEach(function(method){
  method.addEventListener('click',function(){
    document.querySelectorAll('.payment-method').forEach(function(m){m.classList.remove('active')});
    this.classList.add('active');
  });
});

/* ---- Confetti Effect ---- */
function createConfetti(){
  var container=document.getElementById('confettiContainer');
  if(!container)return;
  var colors=['#a78bfa','#22d3ee','#f9a8d4','#60a5fa','#fde68a'];
  for(var i=0;i<80;i++){
    var confetti=document.createElement('div');
    confetti.className='confetti';
    confetti.style.left=Math.random()*100+'%';
    confetti.style.background=colors[Math.floor(Math.random()*colors.length)];
    confetti.style.width=Math.random()*8+4+'px';
    confetti.style.height=Math.random()*8+4+'px';
    confetti.style.borderRadius=Math.random()>.5?'50%':'2px';
    confetti.style.animationDuration=Math.random()*3+2+'s';
    confetti.style.animationDelay=Math.random()*2+'s';
    confetti.style.opacity=Math.random()*.7+.3;
    container.appendChild(confetti);
  }
}

/* ---- Mobile Burger ---- */
document.getElementById('hdrBurger').addEventListener('click',function(){
  this.classList.toggle('active');
});

/* ---- Trigger confetti on load if success ---- */
<?php if($checkout_success): ?>
document.addEventListener('DOMContentLoaded',createConfetti);
<?php endif; ?>
</script>
<?php include 'includes/footer.php'; ?>