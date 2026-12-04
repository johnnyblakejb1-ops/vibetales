<?php
session_start();
 $ADMIN_USER='Mac';$ADMIN_PASS='Mac$4';$SITE_NAME='ACT4';
 $IMG_DIR=__DIR__.'/assets/img/';$IMG_URL='assets/img/';
 $db_ok=false;$db_error='';$pdo=null;
if(file_exists(__DIR__.'/includes/db_connect.php')){require __DIR__.'/includes/db_connect.php';$db_ok=(isset($pdo)&&$pdo instanceof PDO);if(!$db_ok)$db_error='db_connect.php did not set $pdo';}else{$db_error='includes/db_connect.php not found';}
 $base=(isset($_SERVER['HTTPS'])&&$_SERVER['HTTPS']!=='off'?'https':'http').'://'.$_SERVER['HTTP_HOST'].'/';
 $col_sale=$col_stock=$col_slug=$col_desc=$col_image=$col_cat=false;
if($db_ok){try{$cr=$pdo->query("SHOW COLUMNS FROM products")->fetchAll(PDO::FETCH_ASSOC);$cn=array_column($cr,'Field');$col_sale=in_array('sale_price',$cn);$col_stock=in_array('stock',$cn);$col_slug=in_array('slug',$cn);$col_desc=in_array('description',$cn);$col_image=in_array('image',$cn);$col_cat=in_array('category_id',$cn);}catch(Exception $e){$db_error=$e->getMessage();$db_ok=false;}}
 $col_cat_image=false;
if($db_ok){try{$ccr=$pdo->query("SHOW COLUMNS FROM categories")->fetchAll(PDO::FETCH_ASSOC);$ccn=array_column($ccr,'Field');$col_cat_image=in_array('image',$ccn);}catch(Exception $e){}}

function build_insert(){global $col_sale,$col_stock,$col_slug,$col_desc,$col_image,$col_cat;$c=['name'];$p=['?'];if($col_slug){$c[]='slug';$p[]='?';}$c[]='price';$p[]='?';if($col_sale){$c[]='sale_price';$p[]='?';}if($col_stock){$c[]='stock';$p[]='?';}if($col_cat){$c[]='category_id';$p[]='?';}if($col_desc){$c[]='description';$p[]='?';}if($col_image){$c[]='image';$p[]='?';}$c[]='created_at';$p[]='NOW()';return['c'=>implode(',',$c),'p'=>implode(',',$p)];}
function build_update(){global $col_sale,$col_stock,$col_desc,$col_image,$col_cat;$s='name=?,price=?';if($col_sale)$s.=',sale_price=?';if($col_stock)$s.=',stock=?';if($col_cat)$s.=',category_id=?';if($col_desc)$s.=',description=?';if($col_image)$s.=',image=?';return $s;}
function upload_image($file,$old=null,$prefix='prod'){global $IMG_DIR;if(!isset($file)||$file['error']===UPLOAD_ERR_NO_FILE)return $old!==null?$old:'';if($file['error']!==UPLOAD_ERR_OK)return['error'=>'Upload failed'];$ext=strtolower(pathinfo($file['name'],PATHINFO_EXTENSION));if(!in_array($ext,['jpg','jpeg','png','webp','gif']))return['error'=>'Images only'];if($file['size']>5*1024*1024)return['error'=>'Max 5MB'];if(!is_dir($IMG_DIR))mkdir($IMG_DIR,0755,true);$n=$prefix.'_'.time().'_'.bin2hex(random_bytes(4)).'.'.$ext;if(!move_uploaded_file($file['tmp_name'],$IMG_DIR.$n))return['error'=>'Save failed'];if($old&&file_exists($IMG_DIR.$old))unlink($IMG_DIR.$old);return $n;}
function clean_temp($d){if(!is_dir($d))return;$it=new RecursiveIteratorIterator(new RecursiveDirectoryIterator($d,RecursiveDirectoryIterator::SKIP_DOTS),RecursiveIteratorIterator::CHILD_FIRST);foreach($it as $i){$i->isDir()?rmdir($i->getRealPath()):unlink($i->getRealPath());}rmdir($d);}
if(isset($_GET['logout'])){session_destroy();header("Location:".$base."admin.php");exit;}
 $error='';if($_SERVER['REQUEST_METHOD']==='POST'&&isset($_POST['login'])){if($_POST['user']===$ADMIN_USER&&$_POST['pass']===$ADMIN_PASS){$_SESSION['logged']=true;$_SESSION['admin']=$ADMIN_USER;header("Location:".$base."admin.php");exit;}else $error='Wrong credentials';}
 $logged=!empty($_SESSION['logged']);$page=$_GET['p']??'dashboard';$form_error='';$msg_text=$_GET['msg']??'';
 $stats=['products'=>0,'orders'=>0,'revenue'=>0,'pending'=>0];$products=$orders=$categories=[];$edit=null;$view_order=null;$edit_cat=null;
 $col_warnings=[];if($db_ok){if(!$col_sale)$col_warnings[]='sale_price';if(!$col_stock)$col_warnings[]='stock';if(!$col_slug)$col_warnings[]='slug';if(!$col_image)$col_warnings[]='image';if(!$col_desc)$col_warnings[]='description';if(!$col_cat)$col_warnings[]='category_id';if(!$col_cat_image)$col_warnings[]='categories.image';}

if($logged&&$db_ok){
    try{
        $stats['products']=(int)$pdo->query("SELECT COUNT(*) FROM products")->fetchColumn();
        try{$stats['orders']=(int)$pdo->query("SELECT COUNT(*) FROM orders WHERE order_status!='Cancelled'")->fetchColumn();$stats['revenue']=(float)$pdo->query("SELECT COALESCE(SUM(total_amount),0) FROM orders WHERE order_status!='Cancelled'")->fetchColumn();$stats['pending']=(int)$pdo->query("SELECT COUNT(*) FROM orders WHERE order_status='Pending'")->fetchColumn();$orders=$pdo->query("SELECT o.*, (SELECT COUNT(*) FROM order_items WHERE order_id=o.id) AS items FROM orders o ORDER BY o.created_at DESC")->fetchAll();}catch(Exception $e){}
        if($col_cat)$products=$pdo->query("SELECT p.*,c.name AS cat FROM products p LEFT JOIN categories c ON p.category_id=c.id ORDER BY p.id DESC")->fetchAll();
        else $products=$pdo->query("SELECT p.* FROM products p ORDER BY p.id DESC")->fetchAll();
        try{if($col_cat)$categories=$pdo->query("SELECT c.*, (SELECT COUNT(*) FROM products WHERE category_id=c.id) AS cnt FROM categories c ORDER BY c.name")->fetchAll();else $categories=$pdo->query("SELECT * FROM categories ORDER BY name")->fetchAll();}catch(Exception $e){}
    }catch(Exception $e){$db_error=$e->getMessage();}
    if($page==='edit'&&isset($_GET['id'])){try{$s=$pdo->prepare("SELECT * FROM products WHERE id=?");$s->execute([$_GET['id']]);$edit=$s->fetch();}catch(Exception $e){}}
    if($page==='edit_cat'&&isset($_GET['id'])){try{$s=$pdo->prepare("SELECT * FROM categories WHERE id=?");$s->execute([$_GET['id']]);$edit_cat=$s->fetch();}catch(Exception $e){}}
    if($page==='order'&&isset($_GET['id'])){try{$s=$pdo->prepare("SELECT * FROM orders WHERE id=?");$s->execute([$_GET['id']]);$view_order=$s->fetch();if($view_order){$s2=$pdo->prepare("SELECT oi.*,p.name AS pname,p.image AS pimg FROM order_items oi LEFT JOIN products p ON oi.product_id=p.id WHERE oi.order_id=?");$s2->execute([$_GET['id']]);$view_order['items']=$s2->fetchAll();}}catch(Exception $e){}}

    if($_SERVER['REQUEST_METHOD']==='POST'){
        if($page==='add'&&isset($_POST['add'])){$n=trim($_POST['name']??'');$pr=(float)($_POST['price']??0);$ca=$col_cat?(int)($_POST['cat']??0):0;$st=$col_stock?(int)($_POST['stock']??0):0;$sa=$col_sale&&!empty($_POST['sale'])?(float)$_POST['sale']:null;$de=trim($_POST['desc']??'');if(!$n)$form_error='Name required';elseif($pr<=0)$form_error='Price required';elseif($col_cat&&$ca<=0)$form_error='Pick category';else{$im=$col_image?upload_image($_FILES['image']??null):'';if(is_array($im))$form_error=$im['error'];else{try{$ins=build_insert();$sl=$col_slug?strtolower(preg_replace('/[^a-z0-9]+/','-',$n)).'-'.time():'';$v=[$n];if($col_slug)$v[]=$sl;$v[]=$pr;if($col_sale)$v[]=$sa;if($col_stock)$v[]=$st;if($col_cat)$v[]=$ca;if($col_desc)$v[]=$de;if($col_image)$v[]=$im;$pdo->prepare("INSERT INTO products ({$ins['c']}) VALUES ({$ins['p']})")->execute($v);header("Location:".$base."admin.php?p=add&msg=added");exit;}catch(Exception $e){$form_error=$e->getMessage();}}}}
        if($page==='edit'&&isset($_POST['save'])&&$edit){$n=trim($_POST['name']??'');$pr=(float)($_POST['price']??0);$ca=$col_cat?(int)($_POST['cat']??0):0;if(!$n||$pr<=0)$form_error='Name & price required';else{$im=$col_image?upload_image($_FILES['image']??null,$edit['image']??''):'';if(is_array($im))$form_error=$im['error'];else{try{$u=build_update();$v=[$n,$pr];if($col_sale)$v[]=!empty($_POST['sale'])?(float)$_POST['sale']:null;if($col_stock)$v[]=(int)($_POST['stock']??0);if($col_cat)$v[]=$ca;if($col_desc)$v[]=trim($_POST['desc']??'');if($col_image)$v[]=$im;$v[]=(int)$_POST['id'];$pdo->prepare("UPDATE products SET {$u} WHERE id=?")->execute($v);header("Location:".$base."admin.php?p=products&msg=updated");exit;}catch(Exception $e){$form_error=$e->getMessage();}}}}
        if(isset($_POST['del'])){try{$id=(int)$_POST['del'];if($col_image){$r=$pdo->prepare("SELECT image FROM products WHERE id=?");$r->execute([$id]);$f=$r->fetchColumn();if($f&&file_exists($IMG_DIR.$f))unlink($IMG_DIR.$f);}try{$pdo->prepare("DELETE FROM order_items WHERE product_id=?")->execute([$id]);}catch(Exception $e){}$pdo->prepare("DELETE FROM products WHERE id=?")->execute([$id]);header("Location:".$base."admin.php?p=products&msg=deleted");exit;}catch(Exception $e){}}
        if($page==='order'&&isset($_POST['status'])){try{$pdo->prepare("UPDATE orders SET order_status=? WHERE id=?")->execute([$_POST['status'],(int)$_POST['oid']]);header("Location:".$base."admin.php?p=order&id=".(int)$_POST['oid']."&msg=status");exit;}catch(Exception $e){}}

        if($page==='categories'&&isset($_POST['add_cat'])){$cn=trim($_POST['cat_name']??'');if(!$cn){$form_error='Name required';}else{$im=$col_cat_image?upload_image($_FILES['cat_image']??null,null,'cat'):'';if(is_array($im)){$form_error=$im['error'];}else{try{$sl=strtolower(preg_replace('/[^a-z0-9]+/','-',$cn));if(!$sl)$sl='cat-'.time();if($col_cat_image){$pdo->prepare("INSERT INTO categories (name,slug,image) VALUES (?,?,?)")->execute([$cn,$sl,$im]);}else{$pdo->prepare("INSERT INTO categories (name,slug) VALUES (?,?)")->execute([$cn,$sl]);}header("Location:".$base."admin.php?p=categories&msg=cat_added");exit;}catch(Exception $e){$form_error=$e->getMessage();}}}}

        if($page==='edit_cat'&&isset($_POST['save_cat'])&&$edit_cat){$cn=trim($_POST['cat_name']??'');if(!$cn){$form_error='Name required';}else{$im=$col_cat_image?upload_image($_FILES['cat_image']??null,$edit_cat['image']??'','cat'):'';if(is_array($im)){$form_error=$im['error'];}else{try{if($col_cat_image){$pdo->prepare("UPDATE categories SET name=?, slug=?, image=? WHERE id=?")->execute([$cn,strtolower(preg_replace('/[^a-z0-9]+/','-',$cn)),$im,(int)$_POST['cat_id']]);}else{$pdo->prepare("UPDATE categories SET name=?, slug=? WHERE id=?")->execute([$cn,strtolower(preg_replace('/[^a-z0-9]+/','-',$cn)),(int)$_POST['cat_id']]);}header("Location:".$base."admin.php?p=categories&msg=cat_updated");exit;}catch(Exception $e){$form_error=$e->getMessage();}}}}

        if(isset($_POST['del_cat'])){try{$cid=(int)$_POST['del_cat'];if($col_cat_image){$r=$pdo->prepare("SELECT image FROM categories WHERE id=?");$r->execute([$cid]);$f=$r->fetchColumn();if($f&&file_exists($IMG_DIR.$f))unlink($IMG_DIR.$f);}$pdo->prepare("DELETE FROM categories WHERE id=?")->execute([$cid]);header("Location:".$base."admin.php?p=categories&msg=cat_deleted");exit;}catch(Exception $e){}}

        if($page==='import'&&isset($_POST['zip_import'])){
            if(!isset($_FILES['zip_file'])||$_FILES['zip_file']['error']!==UPLOAD_ERR_OK){$form_error='Please upload a ZIP file';}
            else{
                $default_price=(float)($_POST['default_price']??0);$default_cat=$col_cat?(int)($_POST['default_cat']??0):0;$default_stock=$col_stock?(int)($_POST['default_stock']??10):0;
                if($default_price<=0)$form_error='Set a default price';
                elseif($col_cat&&$default_cat<=0)$form_error='Pick a default category';
                else{
                    $tmp=sys_get_temp_dir().'/act4_'.time().'_'.bin2hex(random_bytes(4));mkdir($tmp,0755,true);$z=new ZipArchive;
                    if($z->open($_FILES['zip_file']['tmp_name'])!==true){$form_error='Cannot open ZIP';clean_temp($tmp);}
                    else{
                        $allowed=['jpg','jpeg','png','webp','gif'];$files=[];
                        for($i=0;$i<$z->numFiles;$i++){$fn=basename($z->statIndex($i)['name']);$ext=strtolower(pathinfo($fn,PATHINFO_EXTENSION));if($fn&&strpos($fn,'.')!==false&&in_array($ext,$allowed)){$z->extractTo($tmp,[$z->statIndex($i)['name']]);$files[]=$fn;}}
                        $z->close();
                        if(empty($files)){$form_error='No images found in the ZIP';clean_temp($tmp);}
                        else{
                            set_time_limit(600);$ins=build_insert();$ok=0;$fail=0;$errs=[];$names=[];
                            foreach($files as $fn){$raw_name=pathinfo($fn,PATHINFO_FILENAME);$pretty=preg_replace('/[-_]+/',' ',$raw_name);$pretty=ucwords(strtolower($pretty));$slug=$col_slug?strtolower(preg_replace('/[^a-z0-9]+/','-',$pretty)).'-'.time().'-'.$ok:'';$final_name=$pretty;$dup=1;while(in_array($slug,$names)){$slug=$col_slug?strtolower(preg_replace('/[^a-z0-9]+/','-',$pretty)).'-'.time().'-'.$ok.'-'.$dup:'';$final_name=$pretty.' '.$dup;$dup++;}$names[]=$slug;$src=$tmp.'/'.$fn;$img_name='prod_'.time().'_'.bin2hex(random_bytes(4)).'.'.$ext;$dest=$IMG_DIR.$img_name;if(!is_dir($IMG_DIR))mkdir($IMG_DIR,0755,true);if(!copy($src,$dest)){$fail++;$errs[]=$fn.': copy failed';continue;}try{$v=[$final_name];if($col_slug)$v[]=$slug;$v[]=$default_price;if($col_sale)$v[]=null;if($col_stock)$v[]=$default_stock;if($col_cat)$v[]=$default_cat;if($col_desc)$v[]='';if($col_image)$v[]=$img_name;$pdo->prepare("INSERT INTO products ({$ins['c']}) VALUES ({$ins['p']})")->execute($v);$ok++;}catch(Exception $e){$fail++;$errs[]=$fn.': '.$e->getMessage();}}
                            clean_temp($tmp);$_SESSION['import_results']=['ok'=>$ok,'fail'=>$fail,'errs'=>$errs,'total'=>count($files)];header("Location:".$base."admin.php?p=import&step=done");exit;
                        }
                    }
                }
            }
        }
    }
}
 $import_results=$_SESSION['import_results']??null;unset($_SESSION['import_results']);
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
:root{--void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;--text:#d8d8e8;--muted:#8888a8;--white:#f0f0f8;--emerald:#34d399;--teal:#2dd4bf;--gold:#fbbf24;--glow:rgba(52,211,153,.4);--deep:rgba(45,212,191,.1);--border:rgba(52,211,153,.08);--border-l:rgba(52,211,153,.15);--glass:rgba(255,255,255,.03);--red:#ef4444;--green:#22c55e;--yellow:#eab308;--blue:#3b82f6;--cyan:#06b6d4;--radius:8px;--font:'Inter',system-ui,sans-serif;--font-d:'Syne',sans-serif;--ee:cubic-bezier(.16,1,.3,1)}
body{font-family:var(--font);background:var(--void);color:var(--text);font-size:14px;line-height:1.5;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}button,input,textarea,select{font-family:var(--font);font-size:14px}
input:focus,textarea:focus,select:focus{outline:none;border-color:var(--emerald)!important;box-shadow:0 0 0 3px rgba(52,211,153,.15)}
::selection{background:var(--emerald);color:#fff}::-webkit-scrollbar{width:6px}::-webkit-scrollbar-track{background:var(--void)}::-webkit-scrollbar-thumb{background:var(--surface-3);border-radius:3px}
.btn{display:inline-flex;align-items:center;gap:7px;padding:10px 20px;border:none;border-radius:var(--radius);font-size:13px;font-weight:600;cursor:pointer;transition:all .3s var(--ee)}
.btn-emerald{background:linear-gradient(135deg,var(--emerald),var(--teal));color:#fff;box-shadow:0 4px 20px var(--glow)}.btn-emerald:hover{box-shadow:0 8px 35px var(--glow);transform:translateY(-1px)}
.btn-ghost{background:var(--glass);color:var(--muted);border:1px solid var(--border-l)}.btn-ghost:hover{color:var(--white);border-color:var(--border-l)}
.btn-sm{padding:7px 14px;font-size:12px;border-radius:6px}
.btn-danger{background:transparent;color:var(--red);border:1px solid rgba(239,68,68,.25)}.btn-danger:hover{background:var(--red);color:#fff}
.alert{padding:11px 16px;border-radius:var(--radius);font-size:13px;margin-bottom:16px;display:flex;align-items:center;gap:8px}
.alert-err{background:rgba(239,68,68,.08);border:1px solid rgba(239,68,68,.2);color:var(--red)}
.alert-ok{background:rgba(52,211,153,.08);border:1px solid rgba(52,211,153,.2);color:var(--emerald)}
.alert-warn{background:rgba(251,191,36,.08);border:1px solid rgba(251,191,36,.2);color:var(--gold)}
.layout{display:flex;min-height:100vh}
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
.avatar{width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--emerald),var(--teal));display:flex;align-items:center;justify-content:center;color:#fff;font-size:12px;font-weight:700}
.uname{font-size:13px;font-weight:600;color:var(--white)}.urole{font-size:11px;color:var(--muted)}
.foot-link{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--muted);padding:8px 10px;border-radius:8px;transition:all .25s}.foot-link:hover{color:var(--text);background:var(--deep)}
.main{flex:1;margin-left:250px;min-height:100vh}
.topbar{height:58px;background:rgba(10,10,18,.8);backdrop-filter:blur(30px);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:0 28px;position:sticky;top:0;z-index:40}
.topbar h2{font-size:14px;font-weight:700;color:var(--white);display:flex;align-items:center;gap:8px}.topbar h2 i{color:var(--emerald)}
.top-btn{width:34px;height:34px;display:flex;align-items:center;justify-content:center;background:none;border:1px solid var(--border);color:var(--muted);border-radius:8px;cursor:pointer;font-size:13px;transition:all .3s}.top-btn:hover{color:var(--emerald);border-color:var(--border-l)}
.content{padding:28px}
.stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:28px}
.stat{background:var(--surface);border:1px solid var(--border);padding:20px;border-radius:10px;position:relative;overflow:hidden;transition:all .4s var(--ee)}.stat:hover{border-color:var(--border-l);transform:translateY(-2px)}
.stat::after{content:'';position:absolute;top:-30px;right:-30px;width:80px;height:80px;border-radius:50%;opacity:.06}
.stat:nth-child(1)::after{background:var(--emerald)}.stat:nth-child(2)::after{background:var(--gold)}.stat:nth-child(3)::after{background:var(--yellow)}.stat:nth-child(4)::after{background:var(--teal)}
.stat-icon{width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:14px;margin-bottom:12px}
.stat:nth-child(1) .stat-icon{background:rgba(52,211,153,.1);color:var(--emerald)}.stat:nth-child(2) .stat-icon{background:rgba(251,191,36,.1);color:var(--gold)}.stat:nth-child(3) .stat-icon{background:rgba(234,179,8,.1);color:var(--yellow)}.stat:nth-child(4) .stat-icon{background:rgba(45,212,191,.1);color:var(--teal)}
.stat-label{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-bottom:4px}
.stat-val{font-size:26px;font-weight:700;color:var(--white);font-variant-numeric:tabular-nums}.stat-val.gold{color:var(--gold)}.stat-val.yellow{color:var(--yellow)}
.table-wrap{background:var(--surface);border:1px solid var(--border);border-radius:10px;overflow:hidden;margin-bottom:20px}
.table-head{display:flex;justify-content:space-between;align-items:center;padding:16px 18px;border-bottom:1px solid var(--border)}
.table-head h3{font-size:14px;font-weight:700;color:var(--white);display:flex;align-items:center;gap:8px}.table-head h3 i{color:var(--emerald)}
table{width:100%;border-collapse:collapse}thead{background:var(--surface-2)}
th{padding:11px 16px;font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;text-align:left;border-bottom:1px solid var(--border)}
td{padding:11px 16px;border-bottom:1px solid var(--border);vertical-align:middle;font-size:13px}
tr:last-child td{border-bottom:none}tbody tr{transition:background .2s}tbody tr:hover{background:var(--deep)}
.thumb{width:38px;height:38px;border-radius:8px;object-fit:cover;background:var(--surface-2);border:1px solid var(--border)}
.td-name{font-weight:600;color:var(--white);max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}.td-name:hover{color:var(--emerald)}
.td-price{color:var(--teal);font-weight:600;font-variant-numeric:tabular-nums}
.td-link{color:var(--emerald);font-weight:600}.td-link:hover{text-decoration:underline}
.badge{display:inline-block;padding:3px 10px;font-size:11px;font-weight:600;border-radius:4px}
.badge-pending{background:rgba(234,179,8,.1);color:var(--yellow);border:1px solid rgba(234,179,8,.15)}.badge-confirmed{background:rgba(34,197,94,.1);color:var(--green);border:1px solid rgba(34,197,94,.15)}.badge-shipped{background:rgba(59,130,246,.1);color:var(--blue);border:1px solid rgba(59,130,246,.15)}.badge-delivered{background:rgba(6,182,212,.1);color:var(--cyan);border:1px solid rgba(6,182,212,.15)}.badge-cancelled{background:rgba(239,68,68,.1);color:var(--red);border:1px solid rgba(239,68,68,.15)}
.actions{display:flex;gap:4px}
.act{width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--border);background:none;color:var(--muted);border-radius:6px;cursor:pointer;font-size:12px;transition:all .25s}.act:hover{color:var(--white);border-color:var(--border-l);background:var(--surface-2)}.act.del:hover{color:var(--red);border-color:rgba(239,68,68,.3);background:rgba(239,68,68,.08)}
.empty{text-align:center;padding:52px 20px;color:var(--muted)}.empty i{font-size:32px;color:var(--surface-3);margin-bottom:12px;display:block}
.form-card{background:var(--surface);border:1px solid var(--border);padding:28px;border-radius:10px}
.form-card h3{font-size:16px;font-weight:700;color:var(--white);margin-bottom:22px;display:flex;align-items:center;gap:8px}.form-card h3 i{color:var(--emerald)}
.row{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.fg{margin-bottom:16px}.fg label{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}
.fg input,.fg textarea,.fg select{width:100%;padding:10px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius)}
.fg textarea{resize:vertical;min-height:80px}
.fg select{cursor:pointer;appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%238888a8' viewBox='0 0 16 16'%3E%3Cpath d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;padding-right:36px}
.form-btns{display:flex;gap:10px;margin-top:22px}
.img-upload{border:2px dashed var(--border-l);border-radius:var(--radius);padding:28px;text-align:center;cursor:pointer;transition:all .3s;position:relative;overflow:hidden;background:var(--surface-2)}.img-upload:hover{border-color:var(--emerald);background:var(--deep)}
.img-upload input[type="file"]{position:absolute;inset:0;opacity:0;cursor:pointer}
.img-upload-icon{font-size:30px;color:var(--muted);margin-bottom:8px;transition:color .3s}.img-upload:hover .img-upload-icon{color:var(--emerald)}
.img-upload-text{font-size:13px;color:var(--muted)}.img-upload-text strong{color:var(--emerald)}.img-upload-hint{font-size:11px;color:var(--surface-3);margin-top:4px}
.img-preview{display:flex;align-items:center;gap:14px;margin-bottom:14px;padding:12px;background:var(--surface-2);border:1px solid var(--border-l);border-radius:var(--radius)}
.img-preview img{width:70px;height:70px;border-radius:8px;object-fit:cover;border:1px solid var(--border)}
.img-preview-info{flex:1}.img-preview-info .name{font-size:12px;font-weight:600;color:var(--white);word-break:break-all}.img-preview-info .size{font-size:11px;color:var(--muted);margin-top:2px}
.order-card{background:var(--surface);border:1px solid var(--border);padding:28px;border-radius:10px}
.order-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:22px;padding-bottom:18px;border-bottom:1px solid var(--border)}
.order-top h3{color:var(--teal);font-size:20px;font-family:var(--font-d)}.order-date{font-size:12px;color:var(--muted)}
.meta-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:22px}
.meta-item{background:var(--surface-2);padding:12px 16px;border-radius:var(--radius);border:1px solid var(--border)}.meta-item .ml{font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:.08em}.meta-item .mv{font-size:14px;font-weight:600;color:var(--white);margin-top:3px}
.oi-row{display:flex;align-items:center;gap:14px;padding:12px 0;border-bottom:1px solid var(--border)}.oi-row:last-child{border-bottom:none}
.oi-img{width:46px;height:46px;border-radius:8px;object-fit:cover;background:var(--surface-2);border:1px solid var(--border)}.oi-name{flex:1;font-weight:500;color:var(--white)}.oi-qty{color:var(--muted);font-size:12px;min-width:30px}.oi-price{color:var(--teal);font-weight:600;min-width:100px;text-align:right}
.order-total{display:flex;justify-content:space-between;padding:14px 18px;background:var(--surface-2);border-radius:var(--radius);border:1px solid var(--border-l)}.order-total span:first-child{font-weight:600;color:var(--muted)}.order-total span:last-child{color:var(--teal);font-size:18px;font-weight:700}
.cat-add-row{display:flex;gap:10px;align-items:center;padding:14px 18px;border-bottom:1px solid var(--border);background:var(--surface-2);flex-wrap:wrap}
.cat-add-row input[type="text"]{flex:1;min-width:150px;padding:8px 12px;background:var(--surface-3);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);font-size:13px}
.cat-img-upload{position:relative;width:38px;height:38px;border:2px dashed var(--border-l);border-radius:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all .3s;overflow:hidden;flex-shrink:0}
.cat-img-upload:hover{border-color:var(--emerald)}
.cat-img-upload input{position:absolute;inset:0;opacity:0;cursor:pointer}
.cat-img-upload i{font-size:14px;color:var(--muted);transition:color .3s}
.cat-img-upload:hover i{color:var(--emerald)}
.cat-img-upload img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:6px}
.sql-hint{background:var(--surface-2);border:1px solid rgba(251,191,36,.2);border-radius:var(--radius);padding:16px 20px;margin-bottom:20px;font-size:12px;line-height:1.8}.sql-hint code{background:var(--surface-3);padding:2px 8px;border-radius:4px;color:var(--gold);font-size:12px;font-family:monospace;word-break:break-all}
.import-hero{text-align:center;padding:48px 24px;background:var(--surface);border:1px solid var(--border);border-radius:12px;margin-bottom:28px}
.import-hero h2{font-family:var(--font-d);font-size:clamp(2rem,4vw,3rem);font-weight:700;color:var(--white);margin-bottom:12px;line-height:1.1}.import-hero h2 span{color:var(--emerald)}
.import-hero p{color:var(--muted);font-size:15px;max-width:600px;margin:0 auto;line-height:1.7}
.import-form{background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:32px;max-width:500px;margin:0 auto 24px}
.import-form h3{font-size:16px;font-weight:700;color:var(--white);margin-bottom:20px;display:flex;align-items:center;gap:8px}.import-form h3 i{color:var(--emerald)}
.import-zone{border:2px dashed var(--border-l);border-radius:var(--radius);padding:48px 24px;text-align:center;cursor:pointer;transition:all .3s;position:relative;overflow:hidden;background:var(--surface-2);margin-bottom:20px}
.import-zone:hover{border-color:var(--emerald);background:var(--deep)}.import-zone.has-file{border-color:var(--emerald);border-style:solid;background:rgba(52,211,153,.05)}
.import-zone input{position:absolute;inset:0;opacity:0;cursor:pointer}
.import-zone i{font-size:48px;color:var(--muted);margin-bottom:12px;display:block;transition:all .3s}.import-zone:hover i{color:var(--emerald);transform:translateY(-4px)}.import-zone.has-file i{color:var(--emerald)}
.import-zone p{font-size:14px;color:var(--muted);margin-bottom:4px}.import-zone p strong{color:var(--emerald)}.import-zone small{font-size:12px;color:var(--surface-3)}
.import-opts{margin-top:16px;padding-top:16px;border-top:1px solid var(--border)}.import-opts .fg{margin-bottom:12px}.import-opts label{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}.import-opts small{font-size:11px;color:var(--surface-3);display:block;margin-top:2px}
.bulk-summary{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin-bottom:20px}
.bulk-stat{background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius);padding:20px;text-align:center}
.bulk-stat .n{font-size:36px;font-weight:700}.bulk-stat .l{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-top:2px}
.bulk-stat.ok .n{color:var(--emerald)}.bulk-stat.err .n{color:var(--red)}.bulk-stat.tot .n{color:var(--white)}
.err-list{background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius);padding:16px 20px;max-height:250px;overflow-y:auto}
.err-list h4{font-size:12px;font-weight:700;color:var(--red);margin-bottom:10px;text-transform:uppercase}
.err-list div{font-size:12px;color:var(--muted);padding:4px 0;border-bottom:1px solid var(--border);font-family:monospace}.err-list div:last-child{border:none}
.menu-btn{display:none;position:fixed;top:12px;left:12px;z-index:60;width:38px;height:38px;background:var(--surface);border:1px solid var(--border-l);border-radius:8px;align-items:center;justify-content:center;color:var(--text);font-size:16px;cursor:pointer;box-shadow:0 4px 20px rgba(0,0,0,.4)}
.sidebar-overlay{display:none;position:fixed;inset:0;background:rgba(5,5,9,.7);z-index:45;backdrop-filter:blur(4px)}.sidebar-overlay.show{display:block}
@media(max-width:1024px){.sidebar{transform:translateX(-100%)}.sidebar.open{transform:translateX(0)}.main{margin-left:0}.menu-btn{display:flex}.stats{grid-template-columns:1fr 1fr}.row{grid-template-columns:1fr}.hide-m{display:none}}
@media(max-width:640px){.content{padding:16px}.hide-s{display:none}.stats{gap:10px}.stat{padding:16px}.stat-val{font-size:22px}.meta-grid{grid-template-columns:1fr}.bulk-summary{grid-template-columns:1fr}.import-form{padding:24px}.cat-add-row{flex-direction:column;align-items:stretch}.cat-add-row .cat-img-upload{width:100%;height:60px}}
</style>
</head>
<body>

<?php if(!$logged): ?>
<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;background:var(--void)">
  <div style="width:100%;max-width:400px;background:var(--surface);border:1px solid var(--border-l);padding:44px 36px;border-radius:12px">
    <div style="display:flex;align-items:center;justify-content:center;gap:10px;margin-bottom:6px"><span style="font-family:var(--font-d);font-size:1.6rem;font-weight:700;color:var(--white)">ACT</span><div style="width:10px;height:10px;border-radius:50%;background:var(--emerald);box-shadow:0 0 20px var(--glow)"></div></div>
    <p style="text-align:center;color:var(--muted);font-size:13px;margin-bottom:32px">Admin sign in</p>
    <?php if($error):?><div class="alert alert-err"><i class="fas fa-exclamation-circle"></i> <?= htmlspecialchars($error) ?></div><?php endif;?>
    <?php if(!$db_ok):?><div class="alert alert-err"><i class="fas fa-database"></i> <?= htmlspecialchars($db_error) ?></div><?php endif;?>
    <form method="post"><div style="margin-bottom:18px"><label style="display:block;font-size:11px;font-weight:600;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.08em">Username</label><input type="text" name="user" required autofocus style="width:100%;padding:11px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius)"></div><div style="margin-bottom:18px"><label style="display:block;font-size:11px;font-weight:600;color:var(--muted);margin-bottom:6px;text-transform:uppercase;letter-spacing:.08em">Password</label><input type="password" name="pass" required style="width:100%;padding:11px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius)"></div><button type="submit" name="login" class="btn btn-emerald" style="width:100%;justify-content:center"><i class="fas fa-arrow-right-to-bracket"></i> Sign In</button></form>
  </div>
</div>

<?php else: ?>
<button class="menu-btn" id="menuBtn"><i class="fas fa-bars"></i></button>
<div class="sidebar-overlay" id="sidebarOverlay"></div>
<div class="layout">
  <aside class="sidebar" id="sidebar">
    <div class="sidebar-head"><span>ACT</span><div class="dot"></div></div>
    <nav class="sidebar-nav">
      <div class="nav-group"><div class="nav-group-title">Overview</div><a href="<?= $base ?>admin.php?p=dashboard" class="nav-link <?= $page==='dashboard'?'active':'' ?>"><i class="fas fa-chart-pie"></i> Dashboard</a></div>
      <div class="nav-group">
        <div class="nav-group-title">Manage</div>
        <a href="<?= $base ?>admin.php?p=import" class="nav-link <?= $page==='import'?'active':'' ?>"><i class="fas fa-images"></i> Import from ZIP</a>
        <a href="<?= $base ?>admin.php?p=add" class="nav-link <?= $page==='add'?'active':'' ?>"><i class="fas fa-plus"></i> Add One</a>
        <a href="<?= $base ?>admin.php?p=products" class="nav-link <?= in_array($page,['products','edit'])?'active':'' ?>"><i class="fas fa-shirt"></i> Products <span class="count"><?= $stats['products'] ?></span></a>
        <a href="<?= $base ?>admin.php?p=orders" class="nav-link <?= in_array($page,['orders','order'])?'active':'' ?>"><i class="fas fa-box"></i> Orders <span class="count"><?= $stats['orders'] ?></span></a>
        <a href="<?= $base ?>admin.php?p=categories" class="nav-link <?= in_array($page,['categories','edit_cat'])?'active':'' ?>"><i class="fas fa-tags"></i> Categories</a>
      </div>
    </nav>
    <div class="sidebar-foot">
      <div class="user"><div class="avatar"><?= strtoupper(substr($ADMIN_USER,0,1)) ?></div><div><div class="uname"><?= $ADMIN_USER ?></div><div class="urole">Admin</div></div></div>
      <a href="<?= $base ?>" class="foot-link"><i class="fas fa-store"></i> View Store</a>
      <a href="<?= $base ?>admin.php?logout=1" class="foot-link" style="color:var(--red)"><i class="fas fa-sign-out-alt"></i> Logout</a>
    </div>
  </aside>

  <div class="main">
    <div class="topbar">
      <h2><i class="fas fa-shield-halved"></i> <?= ['dashboard'=>'Dashboard','import'=>'Import from ZIP','add'=>'Add Product','products'=>'Products','edit'=>'Edit Product','orders'=>'Orders','order'=>'Order','categories'=>'Categories','edit_cat'=>'Edit Category'][$page]??'Admin' ?></h2>
      <div style="display:flex;gap:6px"><a href="<?= $base ?>" class="top-btn hide-m" title="Store"><i class="fas fa-external-link-alt"></i></a><a href="<?= $base ?>admin.php?logout=1" class="top-btn" title="Logout"><i class="fas fa-sign-out-alt"></i></a></div>
    </div>

    <div class="content">
      <?php if($msg_text):?><div class="alert alert-ok"><i class="fas fa-check-circle"></i> <?= ['added'=>'Product added','updated'=>'Updated','deleted'=>'Deleted','status'=>'Status updated','cat_added'=>'Category added','cat_deleted'=>'Category deleted','cat_updated'=>'Category updated'][$msg_text]??'Done' ?></div><?php endif;?>
      <?php if($form_error):?><div class="alert alert-err"><i class="fas fa-exclamation-triangle"></i> <?= htmlspecialchars($form_error) ?></div><?php endif;?>
      <?php if(!empty($col_warnings)):?><div class="alert-warn alert"><i class="fas fa-exclamation-triangle"></i> Missing columns: <code><?= implode('</code>, <code>',$col_warnings) ?></code><div class="sql-hint" style="width:100%;margin-top:8px;margin-bottom:0"><?php $sp=[];foreach($col_warnings as $cw){if($cw==='sale_price')$sp[]='ADD COLUMN sale_price DECIMAL(10,2) DEFAULT NULL AFTER price';if($cw==='stock')$sp[]='ADD COLUMN stock INT NOT NULL DEFAULT 0 AFTER sale_price';if($cw==='slug')$sp[]="ADD COLUMN slug VARCHAR(255) DEFAULT NULL AFTER name";if($cw==='description')$sp[]="ADD COLUMN description TEXT DEFAULT NULL";if($cw==='image')$sp[]="ADD COLUMN image VARCHAR(500) DEFAULT NULL";if($cw==='category_id')$sp[]='ADD COLUMN category_id INT DEFAULT NULL';if($cw==='categories.image')$sp[]="ADD COLUMN image VARCHAR(500) DEFAULT NULL AFTER slug";}if($sp){$pc=[];$cc2=[];foreach($sp as $si){if(strpos($si,'categories')!==false)$cc2[]=$si;else$pc[]=$si;}if($pc)echo'<code>ALTER TABLE products '.implode(', ',$pc).';</code>';if($cc2)echo'<br><code>ALTER TABLE categories '.implode(', ',$cc2).';</code>';}?></div></div><?php endif;?>

      <?php if($page==='dashboard'): ?>
        <div class="stats">
          <div class="stat"><div class="stat-icon"><i class="fas fa-shirt"></i></div><div class="stat-label">Products</div><div class="stat-val"><?= number_format($stats['products']) ?></div></div>
          <div class="stat"><div class="stat-icon"><i class="fas fa-coins"></i></div><div class="stat-label">Revenue</div><div class="stat-val gold"><?= number_format($stats['revenue'],0,',',' ') ?> <small style="font-size:11px;color:var(--muted)">XAF</small></div></div>
          <div class="stat"><div class="stat-icon"><i class="fas fa-clock"></i></div><div class="stat-label">Pending</div><div class="stat-val yellow"><?= $stats['pending'] ?></div></div>
          <div class="stat"><div class="stat-icon"><i class="fas fa-box"></i></div><div class="stat-label">Orders</div><div class="stat-val"><?= number_format($stats['orders']) ?></div></div>
        </div>
        <?php if($orders):?><div class="table-wrap"><div class="table-head"><h3><i class="fas fa-clock"></i> Recent Orders</h3><a href="<?= $base ?>admin.php?p=orders" class="btn btn-ghost btn-sm">All <i class="fas fa-arrow-right" style="font-size:10px"></i></a></div><div style="overflow-x:auto"><table><thead><tr><th>Order</th><th>Customer</th><th class="hide-m">Phone</th><th>Items</th><th>Total</th><th>Status</th><th class="hide-s">Date</th></tr></thead><tbody><?php foreach(array_slice($orders,0,8) as $o):?><tr><td><a href="<?= $base ?>admin.php?p=order&id=<?=$o['id']?>" class="td-link">#<?= str_pad($o['id'],5,'0') ?></a></td><td><?= htmlspecialchars($o['customer_name']) ?></td><td class="hide-m" style="color:var(--muted)"><?= htmlspecialchars($o['customer_phone']??'—') ?></td><td><?=$o['items']?></td><td class="td-price"><?= number_format($o['total_amount'],0,',',' ') ?></td><td><span class="badge badge-<?= strtolower($o['order_status']) ?>"><?= htmlspecialchars($o['order_status']) ?></span></td><td class="hide-s" style="color:var(--muted);font-size:12px"><?= date('M j, H:i',strtotime($o['created_at'])) ?></td></tr><?php endforeach;?></tbody></table></div></div>
        <?php else:?><div class="empty"><i class="fas fa-inbox"></i>No orders yet</div><?php endif;?>

      <?php elseif($page==='import'): ?>
        <?php if(!isset($_GET['step'])||$_GET['step']==='upload'): ?>
        <div class="import-hero"><h2>Upload <span>1000 Products</span> in an easy way</h2><p>Marko, put the images in one ZIP file. Upload it here. Then when you want you can change the price of any that you want</p></div>
        <div class="import-form"><h3><i class="fas fa-images"></i> Upload Image ZIP</h3>
          <form method="post" enctype="multipart/form-data">
            <div class="import-zone" id="zipZone"><input type="file" name="zip_file" accept=".zip" required><i class="fas fa-folder-zip"></i><p><strong>Click to select your ZIP file</strong></p><small>JPG, PNG, WebP, GIF images only</small></div>
            <div class="import-opts">
              <div class="fg"><label>Default Price (XAF) *</label><input type="number" name="default_price" required min="0" step="500" placeholder="e.g. 5000"><small>Applied to all imported products.</small></div>
              <?php if($col_cat): ?><div class="fg"><label>Default Category *</label><select name="default_cat" required><option value="">— Select —</option><?php foreach($categories as $c):?><option value="<?= $c['id'] ?>"><?= htmlspecialchars($c['name']) ?></option><?php endforeach;?></select><small>Applied to all.</small></div><?php endif; ?>
              <?php if($col_stock): ?><div class="fg"><label>Default Stock</label><input type="number" name="default_stock" min="0" value="10"></div><?php endif; ?>
            </div>
            <button type="submit" name="zip_import" class="btn btn-emerald" style="width:100%;justify-content:center;padding:14px;font-size:15px"><i class="fas fa-check"></i> Import All Images as Products</button>
          </form>
        </div>
        <?php elseif($_GET['step']==='done'&&$import_results): ?>
        <div class="import-hero" style="padding:32px"><h2 style="color:var(--emerald)"><i class="fas fa-check-circle"></i> Done!</h2><p style="margin-bottom:0"><?= $import_results['ok'] ?> products are now on your store.</p></div>
        <div class="bulk-summary"><div class="bulk-stat tot"><div class="n"><?= $import_results['total'] ?></div><div class="l">Images in ZIP</div></div><div class="bulk-stat ok"><div class="n"><?= $import_results['ok'] ?></div><div class="l">Imported</div></div><div class="bulk-stat err"><div class="n"><?= $import_results['fail'] ?></div><div class="l">Failed</div></div></div>
        <?php if(!empty($import_results['errs'])):?><div class="err-list"><h4>Errors</h4><?php foreach($import_results['errs'] as $e):?><div><?= htmlspecialchars($e) ?></div><?php endforeach;?></div><?php endif;?>
        <div style="text-align:center;margin-top:20px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><a href="<?= $base ?>admin.php?p=import" class="btn btn-emerald"><i class="fas fa-plus"></i> Import More</a><a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost"><i class="fas fa-shirt"></i> View & Edit Products</a></div>
        <?php endif;?>

      <?php elseif($page==='add'): ?>
        <div class="form-card"><h3><i class="fas fa-plus"></i> Add Single Product</h3>
          <form method="post" enctype="multipart/form-data"><input type="hidden" name="add" value="1">
            <?php if($col_image):?><div class="fg"><label>Image</label><div class="img-upload"><input type="file" name="image" accept="image/*"><div><div class="img-upload-icon"><i class="fas fa-image"></i></div><div class="img-upload-text"><strong>Click to upload</strong></div><div class="img-upload-hint">Optional</div></div></div></div><?php endif;?>
            <div class="row"><div class="fg"><label>Name *</label><input type="text" name="name" required></div><div class="fg"><label>Price *</label><input type="number" name="price" min="0" step="500" required></div></div>
            <?php if($col_sale||$col_stock):?><div class="row"><?php if($col_sale):?><div class="fg"><label>Sale</label><input type="number" name="sale" min="0" step="500" placeholder="Optional"></div><?php endif;?><?php if($col_stock):?><div class="fg"><label>Stock</label><input type="number" name="stock" min="0" value="10"></div><?php endif;?></div><?php endif;?>
            <?php if($col_cat):?><div class="fg"><label>Category *</label><select name="cat" required><option value="">— Select —</option><?php foreach($categories as $c):?><option value="<?=$c['id']?>"><?= htmlspecialchars($c['name']) ?></option><?php endforeach;?></select></div><?php endif;?>
            <?php if($col_desc):?><div class="fg"><label>Description</label><textarea name="desc" rows="2"></textarea></div><?php endif;?>
            <div class="form-btns"><button type="submit" class="btn btn-emerald"><i class="fas fa-plus"></i> Add Product</button><a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost">Cancel</a></div>
          </form>
        </div>

      <?php elseif($page==='products'): ?>
        <div class="table-wrap"><div class="table-head"><h3><i class="fas fa-shirt"></i> Products (<?= count($products) ?>)</h3><div style="display:flex;gap:8px"><a href="<?= $base ?>admin.php?p=import" class="btn btn-emerald btn-sm"><i class="fas fa-images"></i> Import ZIP</a><a href="<?= $base ?>admin.php?p=add" class="btn btn-ghost btn-sm"><i class="fas fa-plus"></i> Add</a></div></div>
          <?php if($products):?><div style="overflow-x:auto"><table><thead><tr><?php if($col_image):?><th></th><?php endif;?><th>Name</th><?php if($col_cat):?><th>Category</th><?php endif;?><th>Price</th><th class="hide-m">Date</th><th></th></tr></thead><tbody><?php foreach($products as $p):$img=$col_image&&!empty($p['image'])?$base.$IMG_URL.$p['image']:'';?><tr><?php if($col_image):?><td><?php if($img):?><img src="<?=$img?>" class="thumb" onerror="this.style.background='var(--surface-3)'"><?php else:?><div style="width:38px;height:38px;border-radius:8px;background:var(--surface-2);display:flex;align-items:center;justify-content:center;color:var(--surface-3);font-size:12px;border:1px solid var(--border)"><i class="fas fa-image"></i></div><?php endif;?></td><?php endif;?><td><a href="<?= $base ?>admin.php?p=edit&id=<?=$p['id']?>" class="td-name"><?= htmlspecialchars($p['name']) ?></a></td><?php if($col_cat):?><td style="color:var(--muted)"><?= htmlspecialchars($p['cat']??'—') ?></td><?php endif;?><td class="td-price"><?= number_format((float)$p['price'],0,',',' ') ?></td><td class="hide-m" style="color:var(--muted);font-size:12px"><?= isset($p['created_at'])?date('M j',strtotime($p['created_at'])):'—' ?></td><td class="actions"><a href="<?= $base ?>admin.php?p=edit&id=<?=$p['id']?>" class="act"><i class="fas fa-pen"></i></a><form method="post" style="display:inline" onsubmit="return confirm('Delete?')"><button type="submit" name="del" value="<?=$p['id']?>" class="act del"><i class="fas fa-trash"></i></button></form></td></tr><?php endforeach;?></tbody></table></div>
          <?php else:?><div class="empty"><i class="fas fa-box-open"></i>No products. <a href="<?= $base ?>admin.php?p=import" style="color:var(--emerald);font-weight:600">Import from ZIP</a></div><?php endif;?>
        </div>

      <?php elseif($page==='edit'&&$edit): ?>
        <?php $ei=$col_image&&!empty($edit['image'])?$base.$IMG_URL.$edit['image']:''; ?>
        <div class="form-card"><h3><i class="fas fa-pen"></i> Edit: <?= htmlspecialchars($edit['name']) ?></h3>
          <form method="post" enctype="multipart/form-data"><input type="hidden" name="save" value="1"><input type="hidden" name="id" value="<?= $edit['id'] ?>">
            <?php if($col_image&&$ei):?><div class="img-preview" style="margin-bottom:16px"><img src="<?= $ei ?>" alt=""><div class="img-preview-info"><div class="name"><?= htmlspecialchars($edit['image']) ?></div><div class="size">Current</div></div></div><?php endif;?>
            <?php if($col_image):?><div class="fg"><label>New Image</label><div class="img-upload"><input type="file" name="image" accept="image/*"><div><div class="img-upload-icon"><i class="fas fa-image"></i></div><div class="img-upload-text"><strong>Replace</strong></div><div class="img-upload-hint">Leave empty to keep</div></div></div></div><?php endif;?>
            <div class="row"><div class="fg"><label>Name *</label><input type="text" name="name" value="<?= htmlspecialchars($edit['name']) ?>" required></div><div class="fg"><label>Price *</label><input type="number" name="price" value="<?= $edit['price'] ?>" min="0" step="500" required></div></div>
            <?php if($col_sale||$col_stock):?><div class="row"><?php if($col_sale):?><div class="fg"><label>Sale</label><input type="number" name="sale" value="<?= !empty($edit['sale_price'])?$edit['sale_price']:'' ?>" min="0" step="500"></div><?php endif;?><?php if($col_stock):?><div class="fg"><label>Stock</label><input type="number" name="stock" value="<?= $edit['stock']??0 ?>" min="0"></div><?php endif;?></div><?php endif;?>
            <?php if($col_cat):?><div class="fg"><label>Category *</label><select name="cat" required><option value="">—</option><?php foreach($categories as $c):?><option value="<?=$c['id']?>" <?= $c['id']==$edit['category_id']?'selected':'' ?>><?= htmlspecialchars($c['name']) ?></option><?php endforeach;?></select></div><?php endif;?>
            <?php if($col_desc):?><div class="fg"><label>Description</label><textarea name="desc" rows="3"><?= htmlspecialchars($edit['description']??'') ?></textarea></div><?php endif;?>
            <div class="form-btns"><button type="submit" class="btn btn-emerald"><i class="fas fa-save"></i> Save</button><a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost">Cancel</a></div>
          </form>
        </div>
      <?php elseif($page==='edit'):?><div class="empty"><i class="fas fa-search"></i><p>Not found</p><a href="<?= $base ?>admin.php?p=products" class="btn btn-ghost btn-sm" style="margin-top:16px">Back</a></div>

      <?php elseif($page==='orders'): ?>
        <div class="table-wrap"><div class="table-head"><h3><i class="fas fa-box"></i> Orders (<?= count($orders) ?>)</h3></div>
          <?php if($orders):?><div style="overflow-x:auto"><table><thead><tr><th>Order</th><th>Customer</th><th class="hide-m">Phone</th><th>Items</th><th>Total</th><th>Status</th><th class="hide-s">Date</th><th></th></tr></thead><tbody><?php foreach($orders as $o):?><tr><td><a href="<?= $base ?>admin.php?p=order&id=<?=$o['id']?>" class="td-link">#<?= str_pad($o['id'],5,'0') ?></a></td><td><?= htmlspecialchars($o['customer_name']) ?></td><td class="hide-m" style="color:var(--muted)"><?= htmlspecialchars($o['customer_phone']??'—') ?></td><td><?=$o['items']?></td><td class="td-price"><?= number_format($o['total_amount'],0,',',' ') ?></td><td><span class="badge badge-<?= strtolower($o['order_status']) ?>"><?= htmlspecialchars($o['order_status']) ?></span></td><td class="hide-s" style="color:var(--muted);font-size:12px"><?= date('M j, H:i',strtotime($o['created_at'])) ?></td><td><a href="<?= $base ?>admin.php?p=order&id=<?=$o['id']?>" class="act"><i class="fas fa-eye"></i></a></td></tr><?php endforeach;?></tbody></table></div>
          <?php else:?><div class="empty"><i class="fas fa-inbox"></i>No orders</div><?php endif;?>
        </div>

      <?php elseif($page==='order'&&$view_order): ?>
        <div class="order-card">
          <div class="order-top"><div><h3>#<?= str_pad($view_order['id'],5,'0') ?></h3><span class="badge badge-<?= strtolower($view_order['order_status']) ?>" style="margin-top:8px"><?= htmlspecialchars($view_order['order_status']) ?></span></div><div class="order-date"><?= date('F j, Y \a\t H:i',strtotime($view_order['created_at'])) ?></div></div>
          <div class="meta-grid"><div class="meta-item"><div class="ml">Customer</div><div class="mv"><?= htmlspecialchars($view_order['customer_name']) ?></div></div><div class="meta-item"><div class="ml">Phone</div><div class="mv"><?= htmlspecialchars($view_order['customer_phone']??'N/A') ?></div></div><div class="meta-item"><div class="ml">Address</div><div class="mv"><?= htmlspecialchars($view_order['delivery_address']??'N/A') ?></div></div><div class="meta-item"><div class="ml">Payment</div><div class="mv"><?= htmlspecialchars($view_order['payment_method']??'N/A') ?></div></div></div>
          <?php if(!empty($view_order['items'])):?><?php foreach($view_order['items'] as $item):$oi=!empty($item['pimg'])?$base.$IMG_URL.$item['pimg']:'';?><div class="oi-row"><?php if($oi):?><img src="<?=$oi?>" class="oi-img" onerror="this.style.display='none'"><?php else:?><div class="oi-img" style="display:flex;align-items:center;justify-content:center;background:var(--surface-2);color:var(--surface-3)"><i class="fas fa-image"></i></div><?php endif;?><div class="oi-name"><?= htmlspecialchars($item['pname']??'Product #'.$item['product_id']) ?></div><div class="oi-qty">&times;<?= $item['quantity'] ?></div><div class="oi-price"><?= number_format($item['price']*$item['quantity'],0,',',' ') ?></div></div><?php endforeach;?><?php endif;?>
          <div class="order-total"><span>Total</span><span><?= number_format($view_order['total_amount'],0,',',' ') ?> XAF</span></div>
          <form method="post" style="margin-top:20px"><input type="hidden" name="oid" value="<?= $view_order['id'] ?>"><div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><label style="font-size:11px;font-weight:700;color:var(--muted);text-transform:uppercase">Status:</label><select name="status" style="padding:9px 14px;background:var(--surface-2);border:1px solid var(--border-l);color:var(--white);border-radius:var(--radius);min-width:160px"><?php foreach(['Pending','Confirmed','Shipped','Delivered','Cancelled'] as $st):?><option value="<?=$st?>" <?= $view_order['order_status']===$st?'selected':'' ?>><?= $st ?></option><?php endforeach;?></select><button type="submit" class="btn btn-emerald btn-sm"><i class="fas fa-save"></i> Update</button></div></form>
        </div>
      <?php elseif($page==='order'):?><div class="empty"><i class="fas fa-search"></i><p>Not found</p><a href="<?= $base ?>admin.php?p=orders" class="btn btn-ghost btn-sm" style="margin-top:16px">Back</a></div>

      <?php elseif($page==='categories'): ?>
        <div class="table-wrap">
          <div class="table-head"><h3><i class="fas fa-tags"></i> Categories (<?= count($categories) ?>)</h3></div>
          <form method="post" enctype="multipart/form-data" class="cat-add-row">
            <input type="text" name="cat_name" placeholder="New category name..." required>
            <?php if($col_cat_image): ?>
            <div class="cat-img-upload" id="catAddImgWrap">
              <input type="file" name="cat_image" accept="image/*" id="catAddImgInput">
              <i class="fas fa-image"></i>
            </div>
            <?php endif; ?>
            <button type="submit" name="add_cat" class="btn btn-emerald btn-sm"><i class="fas fa-plus"></i> Add</button>
          </form>
          <?php if($categories):?><div style="overflow-x:auto"><table><thead><tr><?php if($col_cat_image):?><th>Image</th><?php endif;?><th>Name</th><th>Slug</th><th>Products</th><th></th></tr></thead><tbody><?php foreach($categories as $c):$cimg=$col_cat_image&&!empty($c['image'])?$base.$IMG_URL.$c['image']:'';?><tr><?php if($col_cat_image):?><td><?php if($cimg):?><a href="<?= $base ?>admin.php?p=edit_cat&id=<?=$c['id']?>"><img src="<?=$cimg?>" style="width:52px;height:52px;border-radius:8px;object-fit:cover;background:var(--surface-2);border:1px solid var(--border)" alt="<?= htmlspecialchars($c['name']) ?>"></a><?php else:?><a href="<?= $base ?>admin.php?p=edit_cat&id=<?=$c['id']?>" style="display:flex;width:52px;height:52px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);align-items:center;justify-content:center;color:var(--surface-3)"><i class="fas fa-image"></i></a><?php endif;?></td><?php endif;?><td style="font-weight:600;color:var(--white)"><?= htmlspecialchars($c['name']) ?></td><td style="color:var(--muted);font-family:monospace;font-size:12px"><?= htmlspecialchars($c['slug']) ?></td><td style="color:var(--teal);font-weight:600"><?= isset($c['cnt'])?$c['cnt']:'—' ?></td><td class="actions"><a href="<?= $base ?>admin.php?p=edit_cat&id=<?=$c['id']?>" class="act" title="Edit"><i class="fas fa-pen"></i></a><a href="<?= $base ?>category.php?slug=<?= urlencode($c['slug']) ?>" class="act" title="View"><i class="fas fa-external-link-alt"></i></a><form method="post" style="display:inline" onsubmit="return confirm('Delete?')"><button type="submit" name="del_cat" value="<?=$c['id']?>" class="act del"><i class="fas fa-trash"></i></button></form></td></tr><?php endforeach;?></tbody></table></div>
          <?php else:?><div class="empty"><i class="fas fa-tags"></i>No categories.</div><?php endif;?>
        </div>

      <?php elseif($page==='edit_cat'&&$edit_cat): ?>
        <?php $eci=$col_cat_image&&!empty($edit_cat['image'])?$base.$IMG_URL.$edit_cat['image']:''; ?>
        <div class="form-card" style="max-width:560px">
          <h3><i class="fas fa-pen"></i> Edit: <?= htmlspecialchars($edit_cat['name']) ?></h3>
          <?php if($col_cat_image): ?>
          <form method="post" enctype="multipart/form-data">
            <input type="hidden" name="cat_id" value="<?= $edit_cat['id'] ?>">
            <input type="hidden" name="save_cat" value="1">
            <?php if($eci): ?>
            <div class="img-preview" style="margin-bottom:20px"><img src="<?= $eci ?>" alt=""><div class="img-preview-info"><div class="name"><?= htmlspecialchars($edit_cat['name']) ?></div><div class="size">Current image</div></div></div>
            <?php else: ?>
            <div style="text-align:center;padding:28px;background:var(--surface-2);border:1px solid var(--border);border-radius:var(--radius);margin-bottom:20px;color:var(--muted);font-size:13px"><i class="fas fa-image" style="font-size:28px;color:var(--surface-3);display:block;margin-bottom:8px"></i>No image set — using fallback on store</div>
            <?php endif; ?>
            <div class="fg"><label>Category Name</label><input type="text" name="cat_name" value="<?= htmlspecialchars($edit_cat['name']) ?>" required></div>
            <div class="fg"><label>New Image</label><div class="img-upload"><input type="file" name="cat_image" accept="image/*"><div><div class="img-upload-icon"><i class="fas fa-image"></i></div><div class="img-upload-text"><strong>Click to replace</strong></div><div class="img-upload-hint">Leave empty to keep current</div></div></div></div>
            <div class="form-btns"><button type="submit" class="btn btn-emerald"><i class="fas fa-save"></i> Save</button><a href="<?= $base ?>admin.php?p=categories" class="btn btn-ghost">Cancel</a></div>
          </form>
          <?php else: ?>
          <div class="alert alert-err"><i class="fas fa-exclamation-triangle"></i> The <code>image</code> column is missing from categories table.</div>
          <div class="sql-hint"><code>ALTER TABLE categories ADD COLUMN image VARCHAR(500) DEFAULT NULL AFTER slug;</code></div>
          <div class="form-btns"><a href="<?= $base ?>admin.php?p=categories" class="btn btn-ghost">Back</a></div>
          <?php endif; ?>
        </div>
      <?php elseif($page==='edit_cat'):?><div class="empty"><i class="fas fa-search"></i><p>Not found</p><a href="<?= $base ?>admin.php?p=categories" class="btn btn-ghost btn-sm" style="margin-top:16px">Back</a></div>

      <?php else:?><div class="empty" style="padding:80px 20px"><i class="fas fa-question-circle" style="font-size:40px"></i><p style="margin-top:12px">Not found</p><a href="<?= $base ?>admin.php?p=dashboard" class="btn btn-emerald btn-sm" style="margin-top:16px">Dashboard</a></div>
      <?php endif;?>
    </div>
  </div>
</div>

<script>
(function(){
  var m=document.getElementById('menuBtn'),s=document.getElementById('sidebar'),o=document.getElementById('sidebarOverlay');
  function open(){s.classList.add('open');o.classList.add('show');document.body.style.overflow='hidden'}
  function close(){s.classList.remove('open');o.classList.remove('show');document.body.style.overflow=''}
  m.addEventListener('click',function(){s.classList.contains('open')?close():open()});
  o.addEventListener('click',close);
  window.addEventListener('resize',function(){if(window.innerWidth>1024)close()});

  var z=document.getElementById('zipZone');
  if(z){var inp=z.querySelector('input');inp.addEventListener('change',function(){if(this.files[0]){z.classList.add('has-file');z.querySelector('p').innerHTML='<strong>'+this.files[0].name+'</strong>'}})}

  var catAddInput=document.getElementById('catAddImgInput');
  var catAddWrap=document.getElementById('catAddImgWrap');
  if(catAddInput&&catAddWrap){
    catAddInput.addEventListener('change',function(){
      if(this.files&&this.files[0]){
        var r=new FileReader();
        r.onload=function(e){
          catAddWrap.innerHTML='<input type="file" name="cat_image" accept="image/*" style="position:absolute;inset:0;opacity:0;cursor:pointer"><img src="'+e.target.result+'" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:6px">';
        };
        r.readAsDataURL(this.files[0]);
      }
    });
  }

  setTimeout(function(){
    document.querySelectorAll('.alert-ok,.alert-warn').forEach(function(el){
      el.style.transition='opacity .5s';
      el.style.opacity='0';
      setTimeout(function(){el.remove()},500);
    });
  },6000);
})();
</script>
</body>
</html>
<?php endif; ?>