<?php
require 'includes/db_connect.php';

 $page_title = "Contact Us — ACT4";

// 1. IMPORT PHPMAILER LIBRARY
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

// 2. HANDLE FORM SUBMISSION
 $message_status = "";
 $msg_class = "";

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $user_message = trim($_POST['message']);

    if (!empty($name) && !empty($user_message)) {
        
        $mail = new PHPMailer(true);

        try {
            $mail->isSMTP(); 
            $mail->Host       = 'smtp.gmail.com';
            $mail->SMTPAuth   = true;
            $mail->Username   = 'john@gmail.com';
            $mail->Password   = '';
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; 
            $mail->Port       = 587;

            $mail->setFrom('jo@gmail.com', 'ACT4');
            $mail->addAddress('j@gmail.com', 'ACT4 Owner');
            $mail->addReplyTo($email, $name);
            
            $mail->isHTML(true);
            $mail->Subject = "New Enquiry from ACT4: $name";
            
            $mail->Body    = "
                <div style='font-family:Arial,sans-serif;padding:20px;background:#0a0a12;color:#d8d8e8;'>
                <h2 style='color:#a78bfa;'>New Message from ACT4 Website</h2>
                <hr style='border-color:#a78bfa33;'>
                <p><strong style='color:#22d3ee;'>Name:</strong> $name</p>
                <p><strong style='color:#22d3ee;'>Email:</strong> $email</p>
                <p><strong style='color:#22d3ee;'>Message:</strong></p>
                <p style='background:#111119;padding:15px;border-radius:8px;border-left:3px solid #a78bfa;'>$user_message</p>
                </div>
            ";
            
            $mail->AltBody = "Name: $name\nEmail: $email\nMessage: $user_message";

            $mail->send();
            
            $message_status = "Thank you, $name! Your message has been sent successfully. Marie will reply to you soon.";
            $msg_class = "success";

        } catch (Exception $e) {
            $message_status = "Message could not be sent. Please try again or contact us via WhatsApp.";
            $msg_class = "error";
        }

    } else {
        $message_status = "Please fill in all required fields.";
        $msg_class = "warning";
    }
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
<meta name="description" content="Contact ACT4 — Cameroon's premier fashion destination. Reach us via phone, WhatsApp, or email.">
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
#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.3}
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

/* HERO */
.contact-hero{position:relative;padding:calc(var(--header-h) + 5rem) 0 4rem;overflow:hidden}
.contact-hero::before{content:'';position:absolute;top:-50%;left:50%;transform:translateX(-50%);width:800px;height:800px;background:radial-gradient(circle,rgba(167,139,250,0.15) 0%,transparent 60%);pointer-events:none}
.contact-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-light),transparent)}
.container{max-width:1400px;margin:auto;padding:0 2rem;position:relative;z-index:1}
.hero-content{text-align:center;max-width:700px;margin:0 auto}
.hero-tag{font-size:.65rem;letter-spacing:.4em;text-transform:uppercase;color:var(--holo-cyan);font-weight:700;margin-bottom:1.2rem;opacity:0;animation:fadeUp .8s ease forwards .2s}
.hero-title{font-family:var(--font-h);font-size:clamp(2.2rem,5vw,3.8rem);font-weight:500;color:var(--white);line-height:1.1;margin-bottom:1rem;opacity:0;animation:fadeUp .8s ease forwards .35s}
.hero-title em{font-style:italic;background:linear-gradient(90deg,var(--holo-pink),var(--holo-violet),var(--holo-blue));-webkit-background-clip:text;background-clip:text;color:transparent}
.hero-desc{font-size:.95rem;color:var(--text-muted);line-height:1.85;opacity:0;animation:fadeUp .8s ease forwards .5s}
@keyframes fadeUp{to{opacity:1;transform:translateY(0)}}
.hero-tag,.hero-title,.hero-desc{transform:translateY(20px)}

/* CONTACT CARDS */
.contact-cards{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:3.5rem;opacity:0;animation:fadeUp .8s ease forwards .65s}
.contact-card{position:relative;background:var(--surface);border:1px solid var(--border);padding:2.5rem 2rem;text-align:center;transition:all .5s var(--ee);overflow:hidden}
.contact-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));transform:scaleX(0);transition:transform .5s var(--ee)}
.contact-card:hover::before{transform:scaleX(1)}
.contact-card:hover{border-color:var(--border-light);transform:translateY(-5px);box-shadow:0 20px 50px rgba(0,0,0,.3)}
.contact-card-icon{width:60px;height:60px;margin:0 auto 1.2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.3rem;transition:all .4s var(--ee)}
.contact-card:hover .contact-card-icon{transform:scale(1.1)}
.icon-phone{background:linear-gradient(135deg,rgba(167,139,250,0.15),rgba(96,165,250,0.15));color:var(--holo-violet);border:1px solid rgba(167,139,250,0.2)}
.icon-whatsapp{background:linear-gradient(135deg,rgba(37,211,102,0.15),rgba(37,211,102,0.05));color:#25D366;border:1px solid rgba(37,211,102,0.2)}
.icon-email{background:linear-gradient(135deg,rgba(249,168,212,0.15),rgba(167,139,250,0.1));color:var(--holo-pink);border:1px solid rgba(249,168,212,0.2)}
.contact-card h3{font-family:var(--font-d);font-size:.85rem;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--white);margin-bottom:.6rem}
.contact-card p{font-size:.85rem;color:var(--text-muted);line-height:1.7}
.contact-card a{color:var(--text);transition:color .3s}
.contact-card a:hover{color:var(--holo-cyan)}
.contact-card .note{font-size:.7rem;color:var(--text-muted);opacity:.6;margin-top:.5rem}

/* MAIN SECTION */
.contact-main{padding:4rem 0 6rem}
.contact-grid{display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}

/* FORM */
.form-panel{background:var(--surface);border:1px solid var(--border);padding:3rem;position:relative;overflow:hidden}
.form-panel::before{content:'';position:absolute;top:0;left:0;width:3px;height:0;background:linear-gradient(180deg,var(--holo-violet),var(--holo-cyan));transition:height .8s var(--ee)}
.form-panel:hover::before{height:100%}
.form-title{font-family:var(--font-h);font-size:1.5rem;color:var(--white);margin-bottom:.4rem;font-weight:500}
.form-subtitle{font-size:.8rem;color:var(--text-muted);margin-bottom:2rem}
.form-row{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
.form-group{margin-bottom:1.2rem}
.form-label{display:block;font-size:.7rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted);margin-bottom:.5rem}
.form-label .req{color:var(--holo-pink);margin-left:2px}
.form-input{width:100%;padding:.9rem 1.2rem;background:var(--surface-2);border:1px solid var(--border);color:var(--white);font-family:var(--font-b);font-size:.85rem;outline:none;transition:all .4s var(--ee);border-radius:0}
.form-input::placeholder{color:var(--text-muted);opacity:.5}
.form-input:focus{border-color:var(--holo-violet);box-shadow:0 0 0 3px var(--holo-deep),0 0 20px rgba(167,139,250,0.1)}
textarea.form-input{resize:vertical;min-height:140px;line-height:1.7}
.form-submit{display:flex;align-items:center;justify-content:center;gap:.7rem;width:100%;padding:1rem 2rem;background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));color:#fff;border:none;font-family:var(--font-b);font-size:.78rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;cursor:pointer;transition:all .4s var(--ee);position:relative;overflow:hidden;margin-top:.5rem}
.form-submit::before{content:'';position:absolute;inset:0;background:linear-gradient(135deg,var(--holo-blue),var(--holo-cyan));opacity:0;transition:opacity .4s}
.form-submit:hover::before{opacity:1}
.form-submit:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--holo-glow)}
.form-submit span{position:relative;z-index:1}
.form-submit i{position:relative;z-index:1}

/* INFO PANEL */
.info-panel{position:relative}
.info-block{margin-bottom:2.5rem}
.info-block-label{font-size:.65rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--holo-violet);margin-bottom:.8rem;display:flex;align-items:center;gap:.6rem}
.info-block-label::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,var(--border-light),transparent)}
.info-block h3{font-family:var(--font-h);font-size:1.1rem;color:var(--white);margin-bottom:.8rem;font-weight:500;line-height:1.4}
.info-block p{font-size:.85rem;color:var(--text-muted);line-height:1.8}
.info-list{list-style:none}
.info-list li{display:flex;align-items:flex-start;gap:.8rem;padding:.6rem 0;font-size:.85rem;color:var(--text-muted)}
.info-list li i{color:var(--holo-cyan);margin-top:4px;font-size:.7rem;flex-shrink:0}
.info-list li strong{color:var(--white);font-weight:600}

/* MAP PLACEHOLDER */
.map-placeholder{position:relative;background:var(--surface);border:1px solid var(--border);height:220px;display:flex;align-items:center;justify-content:center;overflow:hidden;margin-top:2rem}
.map-placeholder::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,var(--holo-deep) 0%,transparent 70%)}
.map-inner{text-align:center;position:relative;z-index:1}
.map-inner i{font-size:2rem;color:var(--holo-violet);margin-bottom:.8rem;display:block}
.map-inner p{font-size:.75rem;color:var(--text-muted);letter-spacing:.1em;text-transform:uppercase}
.map-inner .loc{font-size:.85rem;color:var(--white);margin-top:.3rem;text-transform:none;letter-spacing:0}

/* STATUS MESSAGE */
.status-msg{padding:1.2rem 1.5rem;margin-bottom:2rem;font-size:.82rem;font-weight:600;display:flex;align-items:center;gap:.8rem;animation:statusIn .5s var(--ee)}
@keyframes statusIn{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
.status-msg.success{background:rgba(34,211,238,0.08);border:1px solid rgba(34,211,238,0.2);color:var(--holo-cyan)}
.status-msg.error{background:rgba(249,168,212,0.08);border:1px solid rgba(249,168,212,0.2);color:var(--holo-pink)}
.status-msg.warning{background:rgba(253,230,138,0.08);border:1px solid rgba(253,230,138,0.2);color:var(--gold)}
.status-msg i{font-size:1rem;flex-shrink:0}

/* FAQ TEASER */
.faq-teaser{margin-top:3rem;padding:2rem;background:var(--surface);border:1px solid var(--border);text-align:center}
.faq-teaser h4{font-family:var(--font-h);font-size:1.1rem;color:var(--white);margin-bottom:.5rem}
.faq-teaser p{font-size:.8rem;color:var(--text-muted);margin-bottom:1.2rem}
.faq-link{display:inline-flex;align-items:center;gap:.5rem;font-size:.72rem;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--holo-violet);transition:all .4s var(--ee)}
.faq-link:hover{color:var(--holo-cyan);gap:.8rem}

/* FOOTER */
.site-footer{background:var(--void);color:var(--text-muted);padding:3rem 0 1.5rem;border-top:1px solid var(--border);position:relative;z-index:1}
.footer-inner{max-width:1400px;margin:auto;padding:0 2rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem}
.footer-inner p{font-size:.72rem}
.footer-social{display:flex;gap:.8rem}
.footer-social a{width:34px;height:34px;border:1px solid var(--border-light);display:flex;align-items:center;justify-content:center;border-radius:50%;font-size:.72rem;transition:all .4s var(--ee)}
.footer-social a:hover{border-color:var(--holo-violet);color:var(--holo-violet);box-shadow:0 0 18px var(--holo-glow);transform:translateY(-2px)}

/* RESPONSIVE */
@media(max-width:1024px){.contact-grid{grid-template-columns:1fr;gap:30px}.contact-cards{grid-template-columns:repeat(3,1fr)}.hdr-nav{display:none}.hdr-burger{display:flex}}
@media(max-width:768px){.contact-cards{grid-template-columns:1fr}.form-row{grid-template-columns:1fr}.form-panel{padding:2rem}.contact-hero{padding:calc(var(--header-h) + 3rem) 0 3rem}}
@media(max-width:480px){.contact-hero{padding:calc(var(--header-h) + 2rem) 0 2rem}.form-panel{padding:1.5rem}.container{padding:0 1.2rem}.footer-inner{flex-direction:column;text-align:center}}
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
      <a href="<?= $base_url ?>#faq">FAQ</a>
      <a href="<?= $base_url ?>contact.php" style="color:var(--holo-cyan)">Contact</a>
    </div>
    <div class="hdr-right">
      <a href="<?= $base_url ?>wishlist.php" class="hdr-icon"><i class="far fa-heart"></i></a>
      <a href="<?= $base_url ?>cart.php" class="hdr-icon"><i class="fas fa-shopping-bag"></i><span class="hdr-cart-badge <?php
        $cart_count = 0;
        if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) $cart_count = array_sum($_SESSION['cart']);
        echo $cart_count > 0 ? 'visible' : '';
      ?>"><?= $cart_count ?></span></a>
      <button class="hdr-burger" aria-label="Menu"><span></span><span></span><span></span></button>
    </div>
  </div>
</nav>

<!-- HERO -->
<section class="contact-hero">
  <div class="container">
    <div class="hero-content">
      <p class="hero-tag">We'd Love to Hear From You</p>
      <h1 class="hero-title">Get in <em>Touch</em></h1>
      <p class="hero-desc">Have a question about a product, need sizing help, or want to track an order? Our team is ready to assist you.</p>
    </div>

    <div class="contact-cards">
      <a href="tel:+237680126284" class="contact-card">
        <div class="contact-card-icon icon-phone"><i class="fas fa-phone"></i></div>
        <h3>Call Us</h3>
        <p>+237 6 80 12 62 84</p>
        <p class="note">Mon–Sat, 8am – 8pm</p>
      </a>
      <a href="https://wa.me/237680126284?text=Hello%20ACT4%2C%20I%20need%20help%20with..." target="_blank" rel="noopener" class="contact-card">
        <div class="contact-card-icon icon-whatsapp"><i class="fab fa-whatsapp"></i></div>
        <h3>WhatsApp</h3>
        <p>+237 6 80 12 62 84</p>
        <p class="note">Fastest response time</p>
      </a>
      <a href="mailto:contact@act4.cm" class="contact-card">
        <div class="contact-card-icon icon-email"><i class="fas fa-envelope"></i></div>
        <h3>Email</h3>
        <p>contact@act4.cm</p>
        <p class="note">Reply within 24 hours</p>
      </a>
    </div>
  </div>
</section>

<!-- MAIN CONTACT SECTION -->
<section class="contact-main">
  <div class="container">
    <div class="contact-grid">

      <!-- FORM -->
      <div class="form-panel">
        <?php if (!empty($message_status)): ?>
          <div class="status-msg <?= $msg_class ?>">
            <?php if ($msg_class === 'success'): ?>
              <i class="fas fa-check-circle"></i>
            <?php elseif ($msg_class === 'error'): ?>
              <i class="fas fa-exclamation-circle"></i>
            <?php else: ?>
              <i class="fas fa-exclamation-triangle"></i>
            <?php endif; ?>
            <?= $message_status ?>
          </div>
        <?php endif; ?>

        <h2 class="form-title">Send a Message</h2>
        <p class="form-subtitle">Fill out the form and we'll get back to you shortly.</p>

        <form method="post" id="contactForm">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Your Name <span class="req">*</span></label>
              <input type="text" name="name" class="form-input" placeholder="John Doe" required value="<?= isset($name) ? htmlspecialchars($name) : '' ?>">
            </div>
            <div class="form-group">
              <label class="form-label">Email Address <span class="req">*</span></label>
              <input type="email" name="email" class="form-input" placeholder="john@example.com" required value="<?= isset($email) ? htmlspecialchars($email) : '' ?>">
            </div>
          </div>
          
          <div class="form-group">
            <label class="form-label">Subject</label>
            <input type="text" name="subject" class="form-input" placeholder="Order enquiry, sizing help, etc.">
          </div>

          <div class="form-group">
            <label class="form-label">Message <span class="req">*</span></label>
            <textarea name="message" class="form-input" placeholder="Tell us how we can help you..." required><?= isset($user_message) ? htmlspecialchars($user_message) : '' ?></textarea>
          </div>

          <button type="submit" class="form-submit">
            <span>Send Message</span>
            <i class="fas fa-paper-plane" style="font-size:.7rem"></i>
          </button>
        </form>
      </div>

      <!-- INFO PANEL -->
      <div class="info-panel">
        <div class="info-block">
          <div class="info-block-label">Visit Our Store</div>
          <h3>Physical Location</h3>
          <ul class="info-list">
            <li><i class="fas fa-map-marker-alt"></i><span><strong>Douala, Cameroon</strong><br>Bonapriso District, Near Carrefour Bessengue</span></li>
            <li><i class="fas fa-clock"></i><span><strong>Working Hours</strong><br>Monday – Saturday: 8am – 8pm<br>Sunday: 10am – 5pm</span></li>
          </ul>
        </div>

        <div class="info-block">
          <div class="info-block-label">Quick Help</div>
          <h3>Common Questions</h3>
          <ul class="info-list">
            <li><i class="fas fa-truck"></i><span><strong>Delivery:</strong> 2–5 business days nationwide</span></li>
            <li><i class="fas fa-undo"></i><span><strong>Returns:</strong> 7-day return policy on unworn items</span></li>
            <li><i class="fas fa-credit-card"></i><span><strong>Payment:</strong> MTN MoMo, Orange Money, Bank Transfer</span></li>
            <li><i class="fas fa-shield-alt"></i><span><strong>Security:</strong> All transactions are 100% secure</span></li>
          </ul>
        </div>

        <div class="map-placeholder">
          <div class="map-inner">
            <i class="fas fa-map-marked-alt"></i>
            <p>Our Location</p>
            <p class="loc">Douala, Bonapriso, Cameroon</p>
          </div>
        </div>

        <div class="faq-teaser">
          <h4>Still Have Questions?</h4>
          <p>Check our FAQ for instant answers to common queries.</p>
          <a href="<?= $base_url ?>#faq" class="faq-link">
            View FAQ <i class="fas fa-arrow-right" style="font-size:.6rem"></i>
          </a>
        </div>
      </div>

    </div>
  </div>
</section>

<!-- FOOTER -->
<footer class="site-footer">
  <div class="footer-inner">
    <p>&copy; <?= date('Y') ?> ACT4. Cameroon's Fashion Destination.</p>
    <div class="footer-social">
      <a href="#" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
      <a href="#" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
      <a href="#" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
      <a href="#" aria-label="TikTok"><i class="fab fa-tiktok"></i></a>
    </div>
  </div>
</footer>

<script>
/* ---- Ambient Particles ---- */
(function(){
  var c=document.getElementById('ambientCanvas'),x=c.getContext('2d'),W,H;
  function resize(){W=c.width=innerWidth;H=c.height=innerHeight}
  resize();addEventListener('resize',resize);
  var dots=[],n=innerWidth>768?45:20;
  for(var i=0;i<n;i++){
    var cols=['167,139,250','34,211,238','249,168,212','96,165,250'];
    dots.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.5+.3,vy:-(Math.random()*.15+.04),vx:(Math.random()-.5)*.08,o:Math.random()*.35+.05,c:cols[Math.floor(Math.random()*cols.length)]})
  }
  (function draw(){
    x.clearRect(0,0,W,H);
    dots.forEach(function(d){
      d.y+=d.vy;d.x+=d.vx;
      if(d.y<-20){d.y=H+20;d.x=Math.random()*W}
      x.beginPath();x.arc(d.x,d.y,d.r,0,Math.PI*2);
      x.fillStyle='rgba('+d.c+','+d.o+')';
      x.shadowBlur=5;x.shadowColor='rgba('+d.c+',0.3)';
      x.fill();x.shadowBlur=0
    });
    requestAnimationFrame(draw)
  })();
})();

/* ---- Form Input Focus Effects ---- */
document.querySelectorAll('.form-input').forEach(function(input){
  input.addEventListener('focus',function(){
    this.parentElement.style.transform='translateY(-1px)';
  });
  input.addEventListener('blur',function(){
    this.parentElement.style.transform='';
  });
});

/* ---- Mobile Burger ---- */
document.getElementById('hdrBurger').addEventListener('click',function(){
  this.classList.toggle('active');
});
</script>
<?php include 'includes/footer.php'; ?>