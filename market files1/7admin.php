<?php
/* ================================================================
   ACT4 — ADMIN PANEL (Emerald Holographic)
   Login: admin / admin123
   ================================================================ */
session_start();

 $ADMIN_USER = 'admin';
 $ADMIN_PASS = 'admin123';
 $SITE_NAME  = 'ACT4';
 $IMG_DIR    = __DIR__ . '/assets/img/';
 $IMG_URL    = 'assets/img/';

// ==================== DB CONNECT ====================
 $db_ok = false;
 $db_error = '';
 $pdo = null;
if (file_exists(__DIR__ . '/includes/db_connect.php')) {
    require __DIR__ . '/includes/db_connect.php';
    $db_ok = (isset($pdo) && $pdo instanceof PDO);
    if (!$db_ok) $db_error = 'db_connect.php did not set $pdo';
} else {
    $db_error = 'includes/db_connect.php not found';
}

 $base = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . '/';

// ==================== IMAGE UPLOAD ====================
function upload_image($file, $old_image = null) {
    global $IMG_DIR;
    if (!isset($file) || $file['error'] === UPLOAD_ERR_NO_FILE) {
        return $old_image !== null ? $old_image : '';
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        return ['error' => 'Upload failed (error ' . $file['error'] . ')'];
    }
    $allowed = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    if (!in_array($ext, $allowed)) return ['error' => 'Only JPG, PNG, WebP, GIF allowed'];
    if ($file['size'] > 5 * 1024 * 1024) return ['error' => 'Max file size is 5MB'];
    if (!is_dir($IMG_DIR)) mkdir($IMG_DIR, 0755, true);
    $name = 'prod_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $dest = $IMG_DIR . $name;
    if (!move_uploaded_file($file['tmp_name'], $dest)) return ['error' => 'Could not save file — check permissions'];
    if ($old_image && file_exists($IMG_DIR . $old_image)) unlink($IMG_DIR . $old_image);
    return $name;
}

// ==================== LOGOUT ====================
if (isset($_GET['logout'])) {
    session_destroy();
    header("Location: " . $base . "admin.php");
    exit;
}

// ==================== LOGIN ====================
 $error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['login'])) {
    if ($_POST['user'] === $ADMIN_USER && $_POST['pass'] === $ADMIN_PASS) {
        $_SESSION['logged'] = true;
        $_SESSION['admin'] = $ADMIN_USER;
        header("Location: " . $base . "admin.php");
        exit;
    } else {
        $error = 'Wrong username or password';
    }
}

 $logged = !empty($_SESSION['logged']);
 $page   = $_GET['p'] ?? 'dashboard';
 $upload_error = '';
 $msg_text = $_GET['msg'] ?? '';
 $form_error = '';

// ==================== DATA ====================
 $stats = ['products' => 0, 'orders' => 0, 'revenue' => 0, 'pending' => 0];
 $products = $orders = $categories = [];
 $edit = null;
 $view_order = null;

if ($logged && $db_ok) {
    try {
        $stats['products'] = (int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
        $stats['orders']   = (int)$pdo->query("SELECT COUNT(*) FROM orders WHERE order_status != 'Cancelled'")->fetchColumn();
        $stats['revenue']  = (float)$pdo->query("SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE order_status != 'Cancelled'")->fetchColumn();
        $stats['pending']  = (int)$pdo->query("SELECT COUNT(*) FROM orders WHERE order_status = 'Pending'")->fetchColumn();
        $products   = $pdo->query("SELECT p.*, c.name AS cat FROM products p LEFT JOIN categories c ON p.category_id=c.id ORDER BY p.id DESC")->fetchAll();
        $orders     = $pdo->query("SELECT o.*, (SELECT COUNT(*) FROM order_items WHERE order_id=o.id) AS items FROM orders o ORDER BY o.created_at DESC")->fetchAll();
        $categories = $pdo->query("SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id=c.id) AS cnt FROM categories c ORDER BY c.name")->fetchAll();
    } catch (Exception $e) {
        $db_error = 'Query error: ' . $e->getMessage();
    }

    // Edit product
    if ($page === 'edit' && isset($_GET['id'])) {
        try {
            $s = $pdo->prepare("SELECT * FROM products WHERE id=?");
            $s->execute([$_GET['id']]);
            $edit = $s->fetch();
        } catch (Exception $e) {}
    }

    // View order
    if ($page === 'order' && isset($_GET['id'])) {
        try {
            $s = $pdo->prepare("SELECT * FROM orders WHERE id=?");
            $s->execute([$_GET['id']]);
            $view_order = $s->fetch();
            if ($view_order) {
                $s2 = $pdo->prepare("SELECT oi.*, p.name AS pname, p.image AS pimg FROM order_items oi LEFT JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?");
                $s2->execute([$_GET['id']]);
                $view_order['items'] = $s2->fetchAll();
            }
        } catch (Exception $e) {}
    }

    // ==================== POST ACTIONS ====================
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {

        // Add product
        if ($page === 'add' && isset($_POST['add'])) {
            $name  = trim($_POST['name'] ?? '');
            $price = (float)($_POST['price'] ?? 0);
            $cat   = (int)($_POST['cat'] ?? 0);
            $stock = (int)($_POST['stock'] ?? 0);
            $sale  = !empty($_POST['sale']) ? (float)$_POST['sale'] : null;
            $desc  = trim($_POST['desc'] ?? '');

            if (!$name) { $form_error = 'Product name is required.'; }
            elseif ($price <= 0) { $form_error = 'Price must be greater than 0.'; }
            elseif ($cat <= 0) { $form_error = 'Please select a category.'; }
            else {
                $img = upload_image($_FILES['image'] ?? null);
                if (is_array($img) && isset($img['error'])) {
                    $upload_error = $img['error'];
                } else {
                    try {
                        $slug = strtolower(preg_replace('/[^a-z0-9]+/', '-', $name)) . '-' . time();
                        $stmt = $pdo->prepare("INSERT INTO products (name,slug,price,sale_price,stock,category_id,description,image,created_at) VALUES (?,?,?,?,?,?,?,?,NOW())");
                        $stmt->execute([$name, $slug, $price, $sale, $stock, $cat, $desc, $img]);
                        header("Location: " . $base . "admin.php?p=products&msg=added");
                        exit;
                    } catch (Exception $e) {
                        $form_error = 'Database error: ' . $e->getMessage();
                    }
                }
            }
        }

        // Update product
        if ($page === 'edit' && isset($_POST['save']) && $edit) {
            $name  = trim($_POST['name'] ?? '');
            $price = (float)($_POST['price'] ?? 0);
            $cat   = (int)($_POST['cat'] ?? 0);

            if (!$name || $price <= 0 || $cat <= 0) {
                $form_error = 'Name, price and category are required.';
            } else {
                $img = upload_image($_FILES['image'] ?? null, $edit['image'] ?? '');
                if (is_array($img) && isset($img['error'])) {
                    $upload_error = $img['error'];
                } else {
                    try {
                        $stmt = $pdo->prepare("UPDATE products SET name=?,price=?,sale_price=?,stock=?,category_id=?,description=?,image=? WHERE id=?");
                        $stmt->execute([$name, $price, !empty($_POST['sale']) ? (float)$_POST['sale'] : null, (int)$_POST['stock'], $cat, trim($_POST['desc'] ?? ''), $img, (int)$_POST['id']]);
                        header("Location: " . $base . "admin.php?p=products&msg=updated");
                        exit;
                    } catch (Exception $e) {
                        $form_error = 'Database error: ' . $e->getMessage();
                    }
                }
            }
        }

        // Delete product
        if (isset($_POST['del'])) {
            try {
                $id = (int)$_POST['del'];
                $row = $pdo->prepare("SELECT image FROM products WHERE id=?");
                $row->execute([$id]);
                $img_file = $row->fetchColumn();
                if ($img_file && file_exists($IMG_DIR . $img_file)) unlink($IMG_DIR . $img_file);
                $pdo->prepare("DELETE FROM order_items WHERE product_id=?")->execute([$id]);
                $pdo->prepare("DELETE FROM products WHERE id=?")->execute([$id]);
                header("Location: " . $base . "admin.php?p=products&msg=deleted");
                exit;
            } catch (Exception $e) {
                $form_error = 'Delete failed: ' . $e->getMessage();
            }
        }

        // Update order status
        if ($page === 'order' && isset($_POST['status'])) {
            try {
                $pdo->prepare("UPDATE orders SET order_status=? WHERE id=?")->execute([$_POST['status'], (int)$_POST['oid']]);
                header("Location: " . $base . "admin.php?p=order&id=" . (int)$_POST['oid'] . "&msg=status");
                exit;
            } catch (Exception $e) {
                $form_error = 'Status update failed.';
            }
        }

        // Add category
        if ($page === 'categories' && isset($_POST['add_cat'])) {
            $cat_name = trim($_POST['cat_name'] ?? '');
            if ($cat_name) {
                try {
                    $slug = strtolower(preg_replace('/[^a-z0-9]+/', '-', $cat_name));
                    if (!$slug) $slug = 'cat-' . time();
                    $pdo->prepare("INSERT INTO categories (name,slug) VALUES (?,?)")->execute([$cat_name, $slug]);
                    header("Location: " . $base . "admin.php?p=categories&msg=cat_added");
                    exit;
                } catch (Exception $e) {
                    $form_error = 'Could not add category: ' . $e->getMessage();
                }
            } else {
                $form_error = 'Category name is required.';
            }
        }

        // Delete category
        if (isset($_POST['del_cat'])) {
            try {
                $cid = (int)$_POST['del_cat'];
                $cnt = (int)$pdo->prepare("SELECT COUNT(*) FROM products WHERE category_id=?")->execute([$cid]) ? $pdo->prepare("SELECT COUNT(*) FROM products WHERE category_id=?") : null;
                $pdo->prepare("DELETE FROM categories WHERE id=?")->execute([$cid]);
                header("Location: " . $base . "admin.php?p=categories&msg=cat_deleted");
                exit;
            } catch (Exception $e) {
                $form_error = 'Could not delete category.';
            }
        }
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title><?= $SITE_NAME ?> Admin</title>
<meta name="robots" content="noindex,nofollow">
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Syne:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*{margin:0;padding:0;box-sizing:border-box}
:root{
  --void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;
  --text:#d8d8e8;--muted:#8888a8;--white:#f0f0f8;
  --emerald:#34d399;--teal:#2dd4bf;--gold:#fbbf24;--lime:#a3e635;
  --glow:rgba(52,211,153,0.4);--deep:rgba(45,212,191,0.1);
  --border:rgba(52,211,153,0.08);--border-l:rgba(52,211,153,0.15);--border-ll:rgba(52,211,153,0.25);
  --glass:rgba(255,255,255,0.03);
  --red:#ef4444;--green:#22c55e;--yellow:#eab308;--blue:#3b82f6;--cyan:#06b6d4;
  --radius:8px;--font:'Inter',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1)
}
body{font-family:var(--font);background:var(--void);color:var(--text);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}
button,input,textarea,select{font-family:var(--font);font-size:14px}
input:focus,textarea:focus,select:focus{outline:none;border-color:var(--emerald)!important;box-shadow:0 0 0 3px rgba(52,211,153,.15)}
::selection{background:var(--emerald);color:#fff}

/* NOISE OVERLAY */
body::before{content:'';position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:.01;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-repeat:repeat;background-size:150px}

/* SCROLLBAR */
::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:var(--void)}::-webkit-scrollbar-thumb{background:var(--surface-3);border-radius:3px}::-webkit-scrollbar-thumb:hover{background:var(--border-l)}

/* ===== LOGIN ===== */
.login-page{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;position:relative;overflow:hidden}
.login-page::before{content:'';position:absolute;top:-40%;left:50%;transform:translateX(-50%);width:600px;height:600px;background:radial-gradient(circle,var(--glow)0%,transparent 65%);opacity:.15;filter:blur(80px)}
.login-box{width:100%;max-width:400px;background:var(--surface);border:1px solid var(--border-l);padding:44px 36px;border-radius:12px;position:relative;backdrop-filter:blur(20px)}
.login-logo{display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:6px}
.login-logo span{font-family:var(--font-d);font-size:1.6rem;font-weight:700;color:var(--white)}
.login-logo .dot{width:10px;height:10px;border-radius:50%;background:var(--emerald);box-shadow:0 0 20px var(--glow)}
.login-box .sub{text-align:center;color:var(--muted);font-size:13px;margin-bottom:32px}
.field{margin-bottom:18px}
.field label{display:block;font-size:11px;font-weight:600;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.08em}
.field input{width:100%;padding:11px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);transition:all .3s}
.btn{display:inline-flex;align-items:center;gap:7px;padding:10px 20px;border:none;border-radius:var(--radius);font-size:13px;font-weight:600;cursor:pointer;transition:all .3s var(--ee)}
.btn-primary{background:linear-gradient(135deg,var(--emerald),var(--teal));color:#fff;width:100%;justify-content:center;box-shadow:0 4px 20px var(--glow)}
.btn-primary:hover{box-shadow:0 8px 35px var(--glow);transform:translateY(-1px)}
.btn-ghost{background:var(--glass);color:var(--muted);border:1px solid var(--border-l);backdrop-filter:blur(8px)}
.btn-ghost:hover{color:var(--white);border-color:var(--border-ll);background:var(--surface-2)}
.btn-sm{padding:7px 14px;font-size:12px;border-radius:6px}
.btn-danger{background:transparent;color:var(--red);border:1px solid rgba(239,68,68,.25)}
.btn-danger:hover{background:var(--red);color:#fff}
.btn-emerald{background:linear-gradient(135deg,var(--emerald),var(--teal));color:#fff;box-shadow:0 4px 20px var(--glow)}
.btn-emerald:hover{box-shadow:0 8px 35px var(--glow);transform:translateY(-1px)}
.alert{padding:11px 16px;border-radius:var(--radius);font-size:13px;margin-bottom:16px;display:flex;align-items:center;gap:8px}
.alert-err{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);color:var(--red)}
.alert-ok{background:rgba(52,211,153,.08);border:1px solid rgba(52,211,153,.2);color:var(--emerald)}

/* ===== LAYOUT ===== */
.layout{display:flex;min-height:100vh}

/* SIDEBAR */
.sidebar{width:250px;background:var(--surface);border-right:1px solid var(--border);position:fixed;top:0;bottom:0;left:0;display:flex;flex-direction:column;z-index:50;transition:transform .4s var(--ee)}
.sidebar-head{padding:20px 22px;border-bottom:1px solid var(--border);display:flex;align-items:center;gap:10px}
.sidebar-head span{font-family:var(--font-d);font-size:1.2rem;font-weight:700;color:var(--white)}
.sidebar-head .dot{width:8px;height:8px;border-radius:50%;background:var(--emerald);box-shadow:0 0 14px var(--glow);animation:pulse 2s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.sidebar-nav{flex:1;padding:14px;overflow-y:auto}
.nav-group{margin-bottom:24px}
.nav-group-title{font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.12em;padding:0 10px;margin-bottom:8px}
.nav-link{display:flex;align-items:center;gap:10px;padding:9px 12px;color:var(--muted);font-size:13px;font-weight:500;border-radius:8px;transition:all .25s var(--ee);border:none;background:none;width:100%;text-align:left;cursor:pointer;position:relative}
.nav-link:hover{color:var(--text);background:var(--deep)}
.nav-link.active{color:var(--emerald);background:rgba(52,211,153,.08);font-weight:600}
.nav-link.active::before{content:'';position:absolute;left:0;top:50%;transform:translateY(-50%);width:3px;height:20px;background:var(--emerald);border-radius:0 3px 3px 0;box-shadow:0 0 10px var(--glow)}
.nav-link i{width:18px;text-align:center;font-size:13px}
.nav-link .count{margin-left:auto;background:var(--surface-3);color:var(--emerald);font-size:10px;font-weight:700;padding:2px 8px;border-radius:10px;border:1px solid var(--border)}
.sidebar-foot{padding:16px 14px;border-top:1px solid var(--border)}
.sidebar-foot .user{display:flex;align-items:center;gap:10px;margin-bottom:12px;padding:8px 10px;border-radius:8px;background:var(--surface-2)}
.avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--emerald),var(--teal));display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700;box-shadow:0 0 12px var(--glow)}
.uname{font-size:13px;font-weight:600;color:var(--white)}
.urole{font-size:11px;color:var(--muted)}
.foot-link{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);padding:8px 10px;border-radius:8px;transition:all .25s}
.foot-link:hover{color:var(--text);background:var(--deep)}

/* MAIN */
.main{flex:1;margin-left:250px;min-height:100vh}
.topbar{height:58px;background:rgba(10,10,18,.8);backdrop-filter:blur(30px);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:0 28px;position:sticky;top:0;z-index:40}
.topbar h2{font-size:14px;font-weight:700;color:var(--white);display:flex;align-items:center;gap:8px}
.topbar h2 i{color:var(--emerald);font-size:13px}
.topbar-actions{display:flex;gap:6px}
.top-btn{width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:none;border:1px solid var(--border);color:var(--muted);border-radius:8px;cursor:pointer;font-size:13px;transition:all .3s}
.top-btn:hover{color:var(--emerald);border-color:var(--border-l);box-shadow:0 0 15px var(--deep)}
.content{padding:28px}

/* STATS */
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px}
.stat{background:var(--surface);border:1px solid var(--border);padding:20px;border-radius:10px;position:relative;overflow:hidden;transition:all .4s var(--ee)}
.stat:hover{border-color:var(--border-l);transform:translateY(-2px);box-shadow:0 12px 30px rgba(0,0,0,.3)}
.stat::after{content:'';position:absolute;top:-30px;right:-30px;width:80px;height:80px;border-radius:50%;opacity:.06;transition:opacity .4s}
.stat:hover::after{opacity:.12}
.stat:nth-child(1)::after{background:var(--emerald)}
.stat:nth-child(2)::after{background:var(--gold)}
.stat:nth-child(3)::after{background:var(--yellow)}
.stat:nth-child(4)::after{background:var(--teal)}
.stat-icon{width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;margin-bottom:12px}
.stat:nth-child(1) .stat-icon{background:rgba(52,211,153,.1);color:var(--emerald)}
.stat:nth-child(2) .stat-icon{background:rgba(251,191,36,.1);color:var(--gold)}
.stat:nth-child(3) .stat-icon{background:rgba(234,179,8,.1);color:var(--yellow)}
.stat:nth-child(4) .stat-icon{background:rgba(45,212,191,.1);color:var(--teal)}
.stat-label{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
.stat-val{font-size:26px;font-weight:700;color:var(--white);font-variant-numeric:tabular-nums}
.stat-val.gold{color:var(--gold)}
.stat-val.yellow{color:var(--yellow)}

/* TABLE */
.table-wrap{background:var(--surface);border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-bottom:20px}
.table-head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid var(--border)}
.table-head h3{font-size:14px;font-weight:700;color:var(--white);display:flex;align-items:center;gap:8px}
.table-head h3 i{color:var(--emerald);font-size:13px}
table{width:100%;border-collapse:collapse}
thead{background:var(--surface-2)}
th{padding:11px 16px;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;text-align:left;border-bottom:1px solid var(--border)}
td{padding:11px 16px;border-bottom:1px solid var(--border);vertical-align:middle;font-size:13px}
tr:last-child td{border-bottom:none}
tbody tr{transition:background .2s}
tbody tr:hover{background:var(--deep)}
.thumb{width:38px;height:38px;border-radius:8px;object-fit:cover;background:var(--surface-2);border:1px solid var(--border)}
.td-name{font-weight:600;color:var(--white);max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.td-name:hover{color:var(--emerald)}
.td-price{color:var(--teal);font-weight:600;font-variant-numeric:tabular-nums}
.td-link{color:var(--emerald);font-weight:600}
.td-link:hover{text-decoration:underline}
.badge{display:inline-block;padding:3px 10px;font-size:11px;font-weight:600;border-radius:4px;letter-spacing:.02em}
.badge-pending{background:rgba(234,179,8,.1);color:var(--yellow);border:1px solid rgba(234,179,8,.15)}
.badge-confirmed{background:rgba(34,197,94,.1);color:var(--green);border:1px solid rgba(34,197,94,.15)}
.badge-shipped{background:rgba(59,130,246,.1);color:var(--blue);border:1px solid rgba(59,130,246,.15)}
.badge-delivered{background:rgba(6,182,212,.1);color:var(--cyan);border:1px solid rgba(6,182,212,.15)}
.badge-cancelled{background:rgba(239,68,68,.1);color:var(--red);border:1px solid rgba(239,68,68,.15)}
.actions{display:flex;gap:4px}
.act{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);background:none;color:var(--muted);border-radius:6px;cursor:pointer;font-size:12px;transition:all .25s}
.act:hover{color:var(--white);border-color:var(--border-l);background:var(--surface-2)}
.act.del:hover{color:var(--red);border-color:rgba(239,68,68,.3);background:rgba(239,68,68,.08)}
.empty{text-align:center;padding:52px 20px;color:var(--muted)}
.empty i{font-size:32px;color:var(--surface-3);margin-bottom:12px;display:block}

/* FORM */
.form-card{background:var(--surface);border:1px solid var(--border);padding:28px;border-radius:10px}
.form-card h3{font-size:16px;font-weight:700;color:var(--white);margin-bottom:22px;display:flex;align-items:center;gap:8px}
.form-card h3 i{color:var(--emerald)}
.row{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:0}
.fg{margin-bottom:16px}
.fg label{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.fg input,.fg textarea,.fg select{width:100%;padding:10px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);transition:all .3s}
.fg textarea{resize:vertical;min-height:80px}
.fg select{cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238888a8' viewBox='0 0 16 16'%3E%3Cpath d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:36px}
.form-btns{display:flex;gap:10px;margin-top:22px}

/* IMAGE UPLOAD */
.img-upload{border:2px dashed var(--border-l);border-radius:var(--radius);padding:28px;text-align:center;cursor:pointer;transition:all .3s;position:relative;overflow:hidden;background:var(--surface-2)}
.img-upload:hover{border-color:var(--emerald);background:var(--deep)}
.img-upload input[type="file"]{position:absolute;inset:0;opacity:0;cursor:pointer}
.img-upload-icon{font-size:30px;color:var(--muted);margin-bottom:8px;transition:color .3s}
.img-upload:hover .img-upload-icon{color:var(--emerald)}
.img-upload-text{font-size:13px;color:var(--muted)}
.img-upload-text strong{color:var(--emerald)}
.img-upload-hint{font-size:11px;color:var(--surface-3);margin-top:4px}
.img-preview{display:flex;align-items:center;gap:14px;margin-bottom:14px;padding:12px;background:var(--surface-2);border:1px solid var(--border-l);border-radius:var(--radius)}
.img-preview img{width:70px;height:70px;border-radius:8px;object-fit:cover;border:1px solid var(--border)}
.img-preview-info{flex:1}
.img-preview-info .name{font-size:12px;font-weight:600;color:var(--white);word-break:break-all}
.img-preview-info .size{font-size:11px;color:var(--muted);margin-top:2px}
.img-remove{background:none;border:1px solid rgba(239,68,68,.25);color:var(--red);padding:5px 12px;border-radius:6px;font-size:11px;cursor:pointer;font-weight:600;transition:all .2s}
.img-remove:hover{background:var(--red);color:#fff}

/* ORDER VIEW */
.order-card{background:var(--surface);border:1px solid var(--border);padding:28px;border-radius:10px}
.order-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border)}
.order-top h3{color:var(--teal);font-size:20px;font-family:var(--font-d)}
.order-date{font-size:12px;color:var(--muted)}
.meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:22px}
.meta-item{background:var(--surface-2);padding:12px 16px;border-radius:var(--radius);border:1px solid var(--border)}
.meta-item .ml{font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}
.meta-item .mv{font-size:14px;font-weight:600;color:var(--white);margin-top:3px}
.oi-row{display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--border)}
.oi-row:last-child{border-bottom:none}
.oi-img{width:46px;height:46px;border-radius:8px;object-fit:cover;background:var(--surface-2);border:1px solid var(--border)}
.oi-name{flex:1;font-weight:500;color:var(--white)}
.oi-qty{color:var(--muted);font-size:12px;min-width:30px}
.oi-price{color:var(--teal);font-weight:600;font-variant-numeric:tabular-nums;min-width:100px;text-align:right}
.order-total{display:flex;justify-content:space-between;padding:14px 18px;background:var(--surface-2);border-radius:var(--radius);border:1px solid var(--border-l)}
.order-total span:first-child{font-weight:600;color:var(--muted)}
.order-total span:last-child{color:var(--teal);font-size:18px;font-weight:700}

/* CATEGORY ADD FORM INLINE */
.cat-add-row{display:flex;gap:10px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border);background:var(--surface-2)}
.cat-add-row input{flex:1;padding:8px 12px;background:var(--surface-3);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);font-size:13px}

.menu-btn{display:none;position:fixed;top:12px;left:12px;z-index:60;width:38px;height:38px;background:var(--surface);border:1px solid var(--border-l);border-radius:8px;align-items:center;justify-content:center;color:var(--text);font-size:16px;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,.4)}
.sidebar-overlay{display:none;position:fixed;inset:0;background:rgba(5,5,9,.7);z-index:45;backdrop-filter:blur(4px)}
.sidebar-overlay.show{display:block}

@media(max-width:1024px){
  .sidebar{transform:translateX(-100%)}
  .sidebar.open{transform:translateX(0)}
  .main{margin-left:0}
  .menu-btn{display:flex}
  .stats{grid-template-columns:1fr 1fr}
  .row{grid-template-columns:1fr}
  .hide-m{display:none}
}
@media(max-width:640px){
  .content{padding:16px}
  .hide-s{display:none}
  .stats{gap:10px}
  .stat{padding:16px}
  .stat-val{font-size:22px}
  .meta-grid{grid-template-columns:1fr}
}
</style>
</head>
<body>

<?php if (!$logged): ?>
<!-- ===== LOGIN ===== -->
<div class="login-page">
  <div class="login-box">
    <div class="login-logo"><span>ACT</span><div class="dot"></div></div>
    <p class="sub">Admin panel sign in</p>
    <?php if ($error): ?><div class="alert alert-err"><i class="fas fa-exclamation-circle"></i> <?= htmlspecialchars($error) ?></div><?php endif; ?>
    <?php if (!$db_ok): ?><div class="alert alert-err"><i class="fas fa-database"></i> <?= htmlspecialchars($db_error) ?></div><?php endif; ?>
    <form method="post">
      <div class="field"><label>Username</label><input type="text" name="user" required autofocus></div>
      <div class="field"><label>Password</label><input type="password" name="pass" required></div>
      <button type="submit" name="login" class="btn btn-primary"><i class="fas fa-arrow-right-to-bracket"></i> Sign In</button>
    </form>
    <div style="text-align:center;margin-top:24px"><a href="<?= $base ?>" style="font-size:12px;color:var(--muted)"><i class="fas fa-arrow-left" style="margin-right:4px"></i> Back to store</a></div>
  </div>
</div>

<?php else: ?>
<!-- ===== ADMIN LAYOUT ===== -->
<button class="menu-btn" id="menuBtn"><i class="fas fa-bars"></i></button>
<div class="sidebar-overlay" id="sidebarOverlay"></div>

<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-head"><span>ACT</span><div class="dot"></div></div>
    <nav class="sidebar-nav">
      <div class="nav-group">
        <div class="nav-group-title">Overview</div>
        <a href="<?= $base ?>admin.php?p=dashboard" class="nav-link <?= $page === 'dashboard' ? 'active' : '' ?>"><i class="fas fa-chart-pie"></i> Dashboard</a>
      </div>
      <div class="nav-group">
        <div class="nav-group-title">Manage</div>
        <a href="<?= $base ?>admin.php?p=products" class="nav-link <?= in_array($page, ['products','add','edit']) ? 'active' : '' ?>"><i class="fas fa-shirt"></i> Products <span class="count"><?= $stats['products'] ?></span></a>
        <a href="<?= $base ?>admin.php?p=orders" class="nav-link <?= in_array($page, ['orders','order']) ? 'active' : '' ?>"><i class="fas fa-box"></i> Orders <span class="count"><?= $stats['orders'] ?></span></a>
        <a href="<?= $base ?>admin.php?p=categories" class="nav-link <?= $page === 'categories' ? 'active' : '' ?>"><i class="fas fa-tags"></i> Categories</a>
      </div>
    </nav>
    <div class="sidebar-foot">
      <div class="user">
        <div class="avatar"><?= strtoupper(substr($ADMIN_USER, 0, 1)) ?></div>
        <div><div class="uname"><?= $ADMIN_USER ?></div><div class="urole">Administrator</div></div>
      </div>
      <a href="<?= $base ?>" class="foot-link"><i class="fas fa-store"></i> View Store</a>
      <a href="<?= $base ?>admin.php?logout=1" class="foot-link" style="color:var(--red)"><i class="fas fa-sign-out-alt"></i> Logout</a>
    </div>
  </aside>

  <div class="main">
    <div class="topbar">
      <h2><i class="fas fa-shield-halved"></i> <?= ['dashboard'=>'Dashboard','products'=>'Products','add'=>'Add Product','edit'=>'Edit Product','orders'=>'Orders','order'=>'Order #'.($_GET['id']??''),'categories'=>'Categories'][$page] ?? 'Admin' ?></h2>
      <div class="topbar-actions">
        <a href="<?= $base ?>" class="top-btn hide-m" title="View Store"><i class="fas fa-external-link-alt"></i></a>
        <a href="<?= $base ?>admin.php?logout=1" class="top-btn" title="Logout"><i class="fas fa-sign-out-alt"></i></a>
      </div>
    </div>

    <div class="content">
      <?php if ($msg_text): ?>
        <div class="alert alert-ok"><i class="fas fa-check-circle"></i> <?= ['added'=>'Product added successfully','updated'=>'Product updated','deleted'=>'Product deleted','status'=>'Order status updated','cat_added'=>'Category added','cat_deleted'=>'Category deleted'][$msg_text] ?? 'Done' ?></div>
      <?php endif; ?>
      <?php if ($form_error): ?>
        <div class="alert alert-err"><i class="fas fa-exclamation-triangle"></i> <?= htmlspecialchars($form_error) ?></div>
      <?php endif; ?>
      <?php if ($upload_error): ?>
        <div class="alert alert-err"><i class="fas fa-image"></i> <?= htmlspecialchars($upload_error) ?></div>
      <?php endif; ?>

      <!-- ===== DASHBOARD ===== -->
      <?php if ($page === 'dashboard'): ?>
        <div class="stats">
          <div class="stat">
            <div class="stat-icon"><i class="fas fa-shirt"></i></div>
            <div class="stat-label">Products</div>
            <div class="stat-val"><?= number_format($stats['products']) ?></div>
          </div>
          <div class="stat">
            <div class="stat-icon"><i class="fas fa-coins"></i></div>
            <div class="stat-label">Revenue</div>
            <div class="stat-val gold"><?= number_format($stats['revenue'], 0, ',', ' ') ?> <small style="font-size:11px;color:var(--muted)">XAF</small></div>
          </div>
          <div class="stat">
            <div class="stat-icon"><i class="fas fa-clock"></i></div>
            <div class="stat-label">Pending</div>
            <div class="stat-val yellow"><?= $stats['pending'] ?></div>
          </div>
          <div class="stat">
            <div class="stat-icon"><i class="fas fa-box"></i></div>
            <div class="stat-label">Total Orders</div>
            <div class="stat-val"><?= number_format($stats['orders']) ?></div>
          </div>
        </div>
        <div class="table-wrap">
          <div class="table-head">
            <h3><i class="fas fa-clock"></i> Recent Orders</h3>
            <a href="<?= $base ?>admin.php?p=orders" class="btn btn-ghost btn-sm">View All <i class="fas fa-arrow-right" style="font-size:10px"></i></a>
          </div>
          <?php if ($orders): ?>
          <div style="overflow-x:auto">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th class="hide-m">Phone</th><th>Items</th><th>Total</th><th>Status</th><th class="hide-s">Date</th></tr></thead>
            <tbody>
              <?php foreach (array_slice($orders, 0, 8) as $o): ?>
              <tr>
                <td><a href="<?= $base ?>admin.php?p=order&id=<?= $o['id'] ?>" class="td-link">#<?= str_pad($o['id'], 5, '0') ?></a></td>
                <td><?= htmlspecialchars($o['customer_name']) ?></td>
                <td class="hide-m" style="color:var(--muted)"><?= htmlspecialchars($o['customer_phone'] ?? '—') ?></td>
                <td><?= $o['items'] ?></td>
                <td class="td-price"><?= number_format($o['total_amount'], 0, ',', ' ') ?></td>
                <td><span class="badge badge-<?= strtolower($o['order_status']) ?>"><?= htmlspecialchars($o['order_status']) ?></span></td>
                <td class="hide-s" style="color:var(--muted);font-size:12px"><?= date('M j, H:i', strtotime($o['created_at'])) ?></td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
          </div>
          <?php else: ?>
          <div class="empty"><i class="fas fa-inbox"></i>No orders yet</div>
          <?php endif; ?>
        </div>

      <!-- ===== PRODUCTS ===== -->
      <?php elseif ($page === 'products'): ?>
        <div class="table-wrap">
          <div class="table-head">
            <h3><i class="fas fa-shirt"></i> Products (<?= count($products) ?>)</h3>
            <a href="<?= $base ?>admin.php?p=add" class="btn btn-emerald btn-sm"><i class="fas fa-plus"></i> Add Product</a>
          </div>
          <?php if ($products): ?>
          <div style="overflow-x:auto">
          <table>
            <thead><tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th class="hide-m">Date</th><th></th></tr></thead>
            <tbody>
              <?php foreach ($products as $p):
                $sale = !empty($p['sale_price']) && (float)$p['sale_price'] < (float)$p['price'];
                $img_src = !empty($p['image']) ? $base . $IMG_URL . $p['image'] : '';
              ?>
              <tr>
                <td>
                  <?php if ($img_src): ?>
                    <img src="<?= $img_src ?>" class="thumb" onerror="this.style.background='var(--surface-3)';this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2238%22 height=%2238%22><rect fill=%22%23111%22 width=%2238%22 height=%2238%22 rx=%228%22/><text x=%2250%%22 y=%2250%%22 fill=%22%23333%22 text-anchor=%22middle%22 dy=%22.3em%22 font-size=%2212%22>?</text></svg>'">
                  <?php else: ?>
                    <div style="width:38px;height:38px;border-radius:8px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;color:var(--surface-3);font-size:12px;border:1px solid var(--border)"><i class="fas fa-image"></i></div>
                  <?php endif; ?>
                </td>
                <td><a href="<?= $base ?>admin.php?p=edit&id=<?= $p['id'] ?>" class="td-name"><?= htmlspecialchars($p['name']) ?></a></td>
                <td style="color:var(--muted)"><?= htmlspecialchars($p['cat'] ?? '—') ?></td>
                <td class="td-price"><?= number_format((float)$p['price'], 0, ',', ' ') ?> <?php if ($sale): ?><span style="color:var(--red);font-size:11px;text-decoration:line-through;margin-left:4px;font-weight:400"><?= number_format((float)$p['sale_price'],0,',',' ') ?></span><?php endif; ?></td>
                <td><span style="color:<?= $p['stock'] > 0 ? 'var(--emerald)' : 'var(--red)' ?>;font-weight:600"><?= $p['stock'] > 0 ? $p['stock'] : 'Out' ?></span></td>
                <td class="hide-m" style="color:var(--muted);font-size:12px"><?= date('M j', strtotime($p['created_at'])) ?></td>
                <td class="actions">
                  <a href="<?= $base ?>admin.php?p=edit&id=<?= $p['id'] ?>" class="act" title="Edit"><i class="fas fa-pen"></i></a>
                  <form method="post" style="display:inline" onsubmit="return confirm('Delete this product permanently?')">
                    <button type="submit" name="del" value="<?= $p['id'] ?>" class="act del" title="Delete"><i class="fas fa-trash"></i></button>
                  </form>
                </td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
          </div>
          <?php else: ?>
          <div class="empty"><i class="fas fa-box-open"></i>No products yet. <a href="<?= $base ?>admin.php?p=add" style="color:var(--emerald);font-weight:600">Add your first product</a></div>
          <?php endif; ?>
        </div>

      <!-- ===== ADD PRODUCT ===== -->
      <?php elseif ($page === 'add'): ?>
        <div class="form-card">
          <h3><i class="fas fa-plus-circle"></i> New Product</h3>
          <form method="post" enctype="multipart/form-data">
            <input type="hidden" name="add" value="1">
            <div class="fg">
              <label>Product Image</label>
              <div class="img-upload" id="addDropZone">
                <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" id="addFileInput">
                <div id="addUploadUI">
                  <div class="img-upload-icon"><i class="fas fa-cloud-arrow-up"></i></div>
                  <div class="img-upload-text"><strong>Click to upload</strong> or drag & drop</div>
                  <div class="img-upload-hint">JPG, PNG, WebP, GIF — max 5MB (optional)</div>
                </div>
                <div class="img-preview" id="addPreview" style="display:none">
                  <img id="addPreviewImg" src="" alt="">
                  <div class="img-preview-info">
                    <div class="name" id="addPreviewName"></div>
                    <div class="size" id="addPreviewSize"></div>
                  </div>
                  <button type="button" class="img-remove" onclick="clearAddImage()"><i class="fas fa-times"></i> Remove</button>
                </div>
              </div>
            </div>
            <div class="row">
              <div class="fg"><label>Product Name *</label><input type="text" name="name" required value="<?= htmlspecialchars($_POST['name'] ?? '') ?>"></div>
              <div class="fg"><label>Price (XAF) *</label><input type="number" name="price" min="0" step="500" required value="<?= htmlspecialchars($_POST['price'] ?? '') ?>"></div>
            </div>
            <div class="row">
              <div class="fg"><label>Sale Price (optional)</label><input type="number" name="sale" min="0" step="500" placeholder="Leave empty for no sale" value="<?= htmlspecialchars($_POST['sale'] ?? '') ?>"></div>
              <div class="fg"><label>Stock Quantity</label><input type="number" name="stock" min="0" value="<?= htmlspecialchars($_POST['stock'] ?? '0') ?>"></div>
            </div>
            <div class="fg">
              <label>Category *</label>
              <select name="cat" required>
                <option value="">— Select category —</option>
                <?php foreach ($categories as $c): ?>
                <option value="<?= $c['id'] ?>" <?= (($_POST['cat'] ?? '') == $c['id']) ? 'selected' : '' ?>><?= htmlspecialchars($c['name']) ?> (<?= $c['cnt'] ?> products)</option>
                <?php endforeach; ?>
              </select>
            </div>
            <div class="fg"><label>Description</label><textarea name="desc" rows="3" placeholder="Optional product description..."><?= htmlspecialchars($_POST['desc'] ?? '') ?></textarea></div>
            <div class="form-btns">
              <button type="submit" class="btn btn-emerald"><i class="fas fa-plus"></i> Add Product</button>
              <a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost">Cancel</a>
            </div>
          </form>
        </div>

      <!-- ===== EDIT PRODUCT ===== -->
      <?php elseif ($page === 'edit' && $edit): ?>
        <?php $edit_img = !empty($edit['image']) ? $base . $IMG_URL . $edit['image'] : ''; ?>
        <div class="form-card">
          <h3><i class="fas fa-pen"></i> Edit: <?= htmlspecialchars($edit['name']) ?></h3>
          <form method="post" enctype="multipart/form-data">
            <input type="hidden" name="save" value="1">
            <input type="hidden" name="id" value="<?= $edit['id'] ?>">
            <div class="fg">
              <label>Product Image</label>
              <?php if ($edit_img): ?>
              <div class="img-preview" id="editCurrentImg" style="margin-bottom:12px">
                <img src="<?= $edit_img ?>" alt="<?= htmlspecialchars($edit['name']) ?>" onerror="this.parentElement.style.display='none'">
                <div class="img-preview-info">
                  <div class="name"><?= htmlspecialchars($edit['image']) ?></div>
                  <div class="size">Current image</div>
                </div>
              </div>
              <?php endif; ?>
              <div class="img-upload" id="editDropZone">
                <input type="file" name="image" accept="image/jpeg,image/png,image/webp,image/gif" id="editFileInput">
                <div id="editUploadUI">
                  <div class="img-upload-icon"><i class="fas fa-cloud-arrow-up"></i></div>
                  <div class="img-upload-text"><strong>Click to replace</strong> or drag & drop</div>
                  <div class="img-upload-hint">Leave empty to keep current image</div>
                </div>
                <div class="img-preview" id="editPreview" style="display:none">
                  <img id="editPreviewImg" src="" alt="">
                  <div class="img-preview-info">
                    <div class="name" id="editPreviewName"></div>
                    <div class="size" id="editPreviewSize"></div>
                  </div>
                  <button type="button" class="img-remove" onclick="clearEditImage()"><i class="fas fa-times"></i> Remove</button>
                </div>
              </div>
            </div>
            <div class="row">
              <div class="fg"><label>Product Name *</label><input type="text" name="name" value="<?= htmlspecialchars($edit['name']) ?>" required></div>
              <div class="fg"><label>Price (XAF) *</label><input type="number" name="price" value="<?= $edit['price'] ?>" min="0" step="500" required></div>
            </div>
            <div class="row">
              <div class="fg"><label>Sale Price</label><input type="number" name="sale" value="<?= !empty($edit['sale_price']) ? $edit['sale_price'] : '' ?>" min="0" step="500" placeholder="Optional"></div>
              <div class="fg"><label>Stock</label><input type="number" name="stock" value="<?= $edit['stock'] ?>" min="0"></div>
            </div>
            <div class="fg">
              <label>Category *</label>
              <select name="cat" required>
                <option value="">— Select category —</option>
                <?php foreach ($categories as $c): ?>
                <option value="<?= $c['id'] ?>" <?= $c['id'] == $edit['category_id'] ? 'selected' : '' ?>><?= htmlspecialchars($c['name']) ?></option>
                <?php endforeach; ?>
              </select>
            </div>
            <div class="fg"><label>Description</label><textarea name="desc" rows="3"><?= htmlspecialchars($edit['description'] ?? '') ?></textarea></div>
            <div class="form-btns">
              <button type="submit" class="btn btn-emerald"><i class="fas fa-save"></i> Save Changes</button>
              <a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost">Cancel</a>
            </div>
          </form>
        </div>
      <?php elseif ($page === 'edit' && !$edit): ?>
        <div class="empty"><i class="fas fa-search"></i><p>Product not found</p><a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost btn-sm" style="margin-top:16px">Back to Products</a></div>

      <!-- ===== ORDERS ===== -->
      <?php elseif ($page === 'orders'): ?>
        <div class="table-wrap">
          <div class="table-head"><h3><i class="fas fa-box"></i> All Orders (<?= count($orders) ?>)</h3></div>
          <?php if ($orders): ?>
          <div style="overflow-x:auto">
          <table>
            <thead><tr><th>Order</th><th>Customer</th><th class="hide-m">Phone</th><th>Items</th><th>Total</th><th>Status</th><th class="hide-s">Date</th><th></th></tr></thead>
            <tbody>
              <?php foreach ($orders as $o): ?>
              <tr>
                <td><a href="<?= $base ?>admin.php?p=order&id=<?= $o['id'] ?>" class="td-link">#<?= str_pad($o['id'], 5, '0') ?></a></td>
                <td><?= htmlspecialchars($o['customer_name']) ?></td>
                <td class="hide-m" style="color:var(--muted)"><?= htmlspecialchars($o['customer_phone'] ?? '—') ?></td>
                <td><?= $o['items'] ?></td>
                <td class="td-price"><?= number_format($o['total_amount'], 0, ',', ' ') ?></td>
                <td><span class="badge badge-<?= strtolower($o['order_status']) ?>"><?= htmlspecialchars($o['order_status']) ?></span></td>
                <td class="hide-s" style="color:var(--muted);font-size:12px"><?= date('M j, H:i', strtotime($o['created_at'])) ?></td>
                <td><a href="<?= $base ?>admin.php?p=order&id=<?= $o['id'] ?>" class="act" title="View"><i class="fas fa-eye"></i></a></td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
          </div>
          <?php else: ?>
          <div class="empty"><i class="fas fa-inbox"></i>No orders yet</div>
          <?php endif; ?>
        </div>

      <!-- ===== VIEW ORDER ===== -->
      <?php elseif ($page === 'order' && $view_order): ?>
        <div class="order-card">
          <div class="order-top">
            <div>
              <h3>#<?= str_pad($view_order['id'], 5, '0') ?></h3>
              <span class="badge badge-<?= strtolower($view_order['order_status']) ?>" style="margin-top:8px"><?= htmlspecialchars($view_order['order_status']) ?></span>
            </div>
            <div class="order-date"><?= date('F j, Y \a\t H:i', strtotime($view_order['created_at'])) ?></div>
          </div>
          <div class="meta-grid">
            <div class="meta-item"><div class="ml">Customer</div><div class="mv"><?= htmlspecialchars($view_order['customer_name']) ?></div></div>
            <div class="meta-item"><div class="ml">Phone</div><div class="mv"><?= htmlspecialchars($view_order['customer_phone'] ?? 'N/A') ?></div></div>
            <div class="meta-item"><div class="ml">Delivery Address</div><div class="mv"><?= htmlspecialchars($view_order['delivery_address'] ?? 'N/A') ?></div></div>
            <div class="meta-item"><div class="ml">Payment Method</div><div class="mv"><?= htmlspecialchars($view_order['payment_method'] ?? 'N/A') ?></div></div>
          </div>
          <?php if (!empty($view_order['items'])): ?>
          <div style="margin-bottom:18px">
            <div style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:10px">Order Items</div>
            <?php foreach ($view_order['items'] as $item):
              $oi_img = !empty($item['pimg']) ? $base . $IMG_URL . $item['pimg'] : '';
            ?>
            <div class="oi-row">
              <?php if ($oi_img): ?>
                <img src="<?= $oi_img ?>" class="oi-img" onerror="this.style.display='none'">
              <?php else: ?>
                <div class="oi-img" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2);color:var(--surface-3);font-size:12px"><i class="fas fa-image"></i></div>
              <?php endif; ?>
              <div class="oi-name"><?= htmlspecialchars($item['pname'] ?? 'Product #'.$item['product_id']) ?></div>
              <div class="oi-qty">&times;<?= $item['quantity'] ?></div>
              <div class="oi-price"><?= number_format($item['price'] * $item['quantity'], 0, ',', ' ') ?> XAF</div>
            </div>
            <?php endforeach; ?>
          </div>
          <?php endif; ?>
          <div class="order-total"><span>Total Amount</span><span><?= number_format($view_order['total_amount'], 0, ',', ' ') ?> XAF</span></div>
          <form method="post" style="margin-top:20px">
            <input type="hidden" name="oid" value="<?= $view_order['id'] ?>">
            <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">
              <label style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em">Update Status:</label>
              <select name="status" style="padding:9px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);min-width:160px;font-size:13px;appearance:none;background-image:url(&quot;data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238888a8' viewBox='0 0 16 16'%3E%3Cpath d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E&quot;);background-repeat:no-repeat;background-position:right 12px center;padding-right:36px;cursor:pointer">
                <?php foreach (['Pending','Confirmed','Shipped','Delivered','Cancelled'] as $st): ?>
                <option value="<?= $st ?>" <?= $view_order['order_status'] === $st ? 'selected' : '' ?>><?= $st ?></option>
                <?php endforeach; ?>
              </select>
              <button type="submit" class="btn btn-emerald btn-sm"><i class="fas fa-save"></i> Update</button>
            </div>
          </form>
        </div>
      <?php elseif ($page === 'order' && !$view_order): ?>
        <div class="empty"><i class="fas fa-search"></i><p>Order not found</p><a href="<?= $base ?>admin.php?p=orders" class="btn btn-ghost btn-sm" style="margin-top:16px">Back to Orders</a></div>

      <!-- ===== CATEGORIES ===== -->
      <?php elseif ($page === 'categories'): ?>
        <div class="table-wrap">
          <div class="table-head"><h3><i class="fas fa-tags"></i> Categories (<?= count($categories) ?>)</h3></div>
          <form method="post" class="cat-add-row">
            <input type="text" name="cat_name" placeholder="New category name..." required>
            <button type="submit" name="add_cat" class="btn btn-emerald btn-sm"><i class="fas fa-plus"></i> Add</button>
          </form>
          <?php if ($categories): ?>
          <div style="overflow-x:auto">
          <table>
            <thead><tr><th>ID</th><th>Name</th><th>Slug</th><th>Products</th><th>Store Link</th><th></th></tr></thead>
            <tbody>
              <?php foreach ($categories as $c): ?>
              <tr>
                <td style="color:var(--muted);font-size:12px"><?= $c['id'] ?></td>
                <td style="font-weight:600;color:var(--white)"><?= htmlspecialchars($c['name']) ?></td>
                <td style="color:var(--muted);font-family:monospace;font-size:12px"><?= htmlspecialchars($c['slug']) ?></td>
                <td><span style="color:var(--teal);font-weight:600"><?= $c['cnt'] ?></span></td>
                <td><a href="<?= $base ?>category.php?slug=<?= urlencode($c['slug']) ?>" class="act" title="View on store"><i class="fas fa-external-link-alt"></i></a></td>
                <td>
                  <form method="post" style="display:inline" onsubmit="return confirm('Delete this category? Products in it will lose their category.')">
                    <button type="submit" name="del_cat" value="<?= $c['id'] ?>" class="act del" title="Delete"><i class="fas fa-trash"></i></button>
                  </form>
                </td>
              </tr>
              <?php endforeach; ?>
            </tbody>
          </table>
          </div>
          <?php else: ?>
          <div class="empty"><i class="fas fa-tags"></i>No categories. Add one above.</div>
          <?php endif; ?>
        </div>

      <!-- ===== 404 ===== -->
      <?php else: ?>
        <div class="empty" style="padding:80px 20px">
          <i class="fas fa-question-circle" style="font-size:40px"></i>
          <p style="margin-top:12px">Page not found</p>
          <a href="<?= $base ?>admin.php?p=dashboard" class="btn btn-emerald btn-sm" style="margin-top:16px"><i class="fas fa-chart-pie"></i> Go to Dashboard</a>
        </div>
      <?php endif; ?>
    </div>
  </div>
</div>

<script>
(function(){
  var menuBtn=document.getElementById('menuBtn');
  var sidebar=document.getElementById('sidebar');
  var overlay=document.getElementById('sidebarOverlay');

  function openMenu(){sidebar.classList.add('open');overlay.classList.add('show');document.body.style.overflow='hidden'}
  function closeMenu(){sidebar.classList.remove('open');overlay.classList.remove('show');document.body.style.overflow=''}

  menuBtn.addEventListener('click',function(){sidebar.classList.contains('open')?closeMenu():openMenu()});
  overlay.addEventListener('click',closeMenu);

  // Auto-close on resize
  window.addEventListener('resize',function(){if(window.innerWidth>1024)closeMenu()});

  // Image preview
  function formatSize(b){if(b<1024)return b+' B';if(b<1048576)return(b/1024).toFixed(1)+' KB';return(b/1048576).toFixed(1)+' MB'}

  function setupPreview(inputId,previewId,uploadUIId,imgId,nameId,sizeId,clearFn){
    var input=document.getElementById(inputId);if(!input)return;
    input.addEventListener('change',function(){
      var file=this.files[0];if(!file)return;
      var reader=new FileReader();
      reader.onload=function(e){
        document.getElementById(imgId).src=e.target.result;
        document.getElementById(nameId).textContent=file.name;
        document.getElementById(sizeId).textContent=formatSize(file.size);
        document.getElementById(previewId).style.display='flex';
        document.getElementById(uploadUIId).style.display='none';
      };
      reader.readAsDataURL(file);
    });
  }

  window.clearAddImage=function(){
    document.getElementById('addFileInput').value='';
    document.getElementById('addPreview').style.display='none';
    document.getElementById('addUploadUI').style.display='block';
  };
  window.clearEditImage=function(){
    document.getElementById('editFileInput').value='';
    document.getElementById('editPreview').style.display='none';
    document.getElementById('editUploadUI').style.display='block';
  };

  setupPreview('addFileInput','addPreview','addUploadUI','addPreviewImg','addPreviewName','addPreviewSize');
  setupPreview('editFileInput','editPreview','editUploadUI','editPreviewImg','editPreviewName','editPreviewSize');

  // Auto-hide alerts after 6s
  setTimeout(function(){
    document.querySelectorAll('.alert-ok').forEach(function(el){
      el.style.transition='opacity .5s,transform .5s';
      el.style.opacity='0';el.style.transform='translateY(-8px)';
      setTimeout(function(){el.remove()},500);
    });
  },6000);
})();
</script>
</body>
</html>
<?php endif; ?>