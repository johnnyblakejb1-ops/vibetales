<?php
require 'includes/db_connect.php';
 $page_title = "About — MAC-BRIGHT | ACT4 Founder";
 $page_desc = "Meet MAC-BRIGHT, founder of ACT4 Onlinesales. Building a bridge between Cameroon and quality international products.";
 $og_image = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? "https://" : "http://") . $_SERVER['HTTP_HOST'] . "/assets/img/owner.jpg";
include 'includes/header.php';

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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Manrope:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
<style>
*,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
:root{
  --bg:#0b0a09;--surface:#13110f;--surface-2:#1b1815;--surface-3:#242019;
  --white:#f0ebe4;--text:#cdc5ba;--text-dim:#8a8178;
  --rose:#c4877a;--rose-lt:#dab0a6;--rose-dk:#a06b60;
  --rose-glow:rgba(196,135,122,.25);
  --gold:#d4a574;--gold-lt:#e4c9a8;--gold-dk:#b8895a;
  --gold-glow:rgba(212,165,116,.18);
  --border:rgba(240,235,228,.06);--border-lt:rgba(240,235,228,.1);
  --font-h:'Playfair Display',serif;--font-b:'Manrope',sans-serif;
  --ease:cubic-bezier(.22,1,.36,1);--ease-out:cubic-bezier(.16,1,.3,1);
}
html{scroll-behavior:auto}
body{font-family:var(--font-b);background:var(--bg);color:var(--text);overflow-x:hidden;-webkit-font-smoothing:antialiased;cursor:none}
a{color:inherit;text-decoration:none}img{display:block;max-width:100%}
::selection{background:var(--rose);color:#fff}
button,input{cursor:none;font-family:var(--font-b)}

body::before{content:'';position:fixed;inset:0;z-index:9990;pointer-events:none;opacity:.012;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");background-repeat:repeat;background-size:150px}
#ambientCanvas{position:fixed;inset:0;z-index:0;pointer-events:none;opacity:.2}

.container{max-width:1200px;margin:auto;padding:0 2rem;position:relative;z-index:1}

/* ==================== HERO ==================== */
.about-hero{position:relative;padding:calc(var(--header-h,68px) + 34px + 5rem) 0 5rem;overflow:hidden;min-height:85vh;display:flex;align-items:center}
.about-hero::before{content:'';position:absolute;top:-30%;right:-20%;width:700px;height:700px;background:radial-gradient(circle,var(--rose-glow) 0%,transparent 60%);pointer-events:none;filter:blur(40px)}
.about-hero::after{content:'';position:absolute;bottom:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-lt),transparent)}

.hero-layout{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}

/* LEFT: TEXT */
.hero-text{position:relative;z-index:2}
.hero-logo{display:flex;align-items:baseline;gap:1px;margin-bottom:2rem;opacity:0;animation:fadeSlideUp .8s var(--ease) forwards .2s}
.hero-logo-act{font-family:var(--font-h);font-size:1.4rem;font-weight:500;color:var(--text-dim);letter-spacing:.15em;text-transform:uppercase;position:relative;top:-2px}
.hero-logo-dot{width:4px;height:4px;border-radius:50%;background:var(--rose);opacity:.5;margin:0 4px;position:relative;top:-8px}
.hero-logo-mark{font-family:var(--font-h);font-size:3.5rem;font-weight:700;color:var(--white);line-height:1;text-shadow:0 0 25px var(--rose-glow),0 0 50px rgba(196,135,122,.1);-webkit-text-stroke:.5px var(--rose-lt);paint-order:stroke fill}

@keyframes fadeSlideUp{to{opacity:1;transform:translateY(0)}}
.hero-logo,.hero-greeting,.hero-name,.hero-title,.hero-desc,.hero-btns{transform:translateY(20px);opacity:0}

.hero-greeting{font-size:.68rem;font-weight:600;letter-spacing:.25em;text-transform:uppercase;color:var(--gold);margin-bottom:1rem;animation:fadeSlideUp .8s var(--ease) forwards .35s}
.hero-name{font-family:var(--font-h);font-size:clamp(2.2rem,5vw,3.5rem);font-weight:700;color:var(--white);line-height:1.1;margin-bottom:.6rem;animation:fadeSlideUp .8s var(--ease) forwards .45s}
.hero-name em{font-style:italic;color:var(--rose-lt);text-shadow:0 0 30px var(--rose-glow)}
.hero-title{font-family:var(--font-h);font-size:clamp(1.1rem,2.5vw,1.5rem);font-weight:400;color:var(--text-dim);line-height:1.4;margin-bottom:1.2rem;animation:fadeSlideUp .8s var(--ease) forwards .55s}
.hero-desc{font-size:.9rem;color:var(--text-dim);line-height:1.85;margin-bottom:2rem;max-width:480px;animation:fadeSlideUp .8s var(--ease) forwards .65s}
.hero-btns{display:flex;gap:1rem;flex-wrap:wrap;animation:fadeSlideUp .8s var(--ease) forwards .75s}

.hero-btn{display:inline-flex;align-items:center;gap:.6rem;padding:.9rem 2rem;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;transition:all .4s var(--ease);border:none;cursor:pointer}
.hero-btn.primary{background:linear-gradient(135deg,var(--rose),var(--rose-dk));color:#fff;box-shadow:0 4px 20px var(--rose-glow)}
.hero-btn.primary:hover{transform:translateY(-2px);box-shadow:0 12px 40px var(--rose-glow)}
.hero-btn.outline{background:none;border:1px solid var(--border-lt);color:var(--text)}
.hero-btn.outline:hover{border-color:var(--rose);color:var(--rose-lt);box-shadow:0 0 20px var(--rose-glow)}

/* RIGHT: IMAGE */
.hero-image{position:relative;display:flex;justify-content:center;align-items:center;opacity:0;animation:fadeSlideUp 1s var(--ease) forwards .5s}
.hero-image-frame{position:relative;width:clamp(280px,30vw,380px);height:clamp(280px,30vw,380px)}
.hero-image-ring{position:absolute;inset:-15px;border-radius:50%;border:1px solid var(--border-lt);animation:ringRotate 20s linear infinite}
.hero-image-ring:nth-child(2){inset:-30px;border-color:var(--border);animation-direction:reverse;animation-duration:30s}
@keyframes ringRotate{to{transform:rotate(360deg)}}
.hero-image-ring::before{content:'';position:absolute;top:-2px;left:50%;width:4px;height:4px;border-radius:50%;background:var(--rose);box-shadow:0 0 10px var(--rose-glow)}
.hero-image-ring:nth-child(2)::before{background:var(--gold);box-shadow:0 0 10px var(--gold-glow);top:auto;bottom:-2px}
.hero-image-inner{width:100%;height:100%;border-radius:50%;overflow:hidden;border:3px solid var(--border-lt);position:relative}
.hero-image-inner img{width:100%;height:100%;object-fit:cover;filter:brightness(.95) contrast(1.05);transition:transform .8s var(--ease)}
.hero-image:hover .hero-image-inner img{transform:scale(1.05)}
.hero-image-glow{position:absolute;inset:-20px;border-radius:50%;background:radial-gradient(circle,var(--rose-glow) 0%,transparent 70%);filter:blur(30px);pointer-events:none}

/* ==================== VALUES ==================== */
.values-section{padding:5rem 0;position:relative}
.values-section::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-lt),transparent)}
.section-header{text-align:center;margin-bottom:3.5rem}
.section-tag{font-size:.62rem;font-weight:700;letter-spacing:.3em;text-transform:uppercase;color:var(--gold);margin-bottom:.8rem;display:inline-block;position:relative}
.section-tag::before,.section-tag::after{content:'';position:absolute;top:50%;width:25px;height:1px;background:linear-gradient(90deg,var(--gold),transparent)}
.section-tag::before{right:calc(100% + 10px)}.section-tag::after{left:calc(100% + 10px);background:linear-gradient(270deg,var(--gold),transparent)}
.section-title{font-family:var(--font-h);font-size:clamp(1.6rem,3.5vw,2.4rem);font-weight:500;color:var(--white);line-height:1.15}

.values-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--border)}
.value-card{background:var(--surface);padding:2.5rem 1.8rem;text-align:center;transition:all .5s var(--ease);position:relative;overflow:hidden}
.value-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--rose),var(--gold));transform:scaleX(0);transition:transform .5s var(--ease)}
.value-card:hover::before{transform:scaleX(1)}
.value-card:hover{background:var(--surface-2)}
.value-icon{width:56px;height:56px;margin:0 auto 1.2rem;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:1.2rem;transition:all .4s var(--ease);border:1px solid var(--border)}
.value-card:hover .value-icon{transform:translateY(-3px);border-color:var(--border-lt)}
.value-card:nth-child(1) .value-icon{color:var(--gold);background:rgba(212,165,116,.08)}
.value-card:nth-child(2) .value-icon{color:var(--rose);background:rgba(196,135,122,.08)}
.value-card:nth-child(3) .value-icon{color:var(--gold-lt);background:rgba(228,201,168,.06)}
.value-card:nth-child(4) .value-icon{color:var(--rose-lt);background:rgba(218,176,166,.06)}
.value-title{font-size:.78rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--white);margin-bottom:.5rem}
.value-desc{font-size:.78rem;color:var(--text-dim);line-height:1.7}

/* ==================== STORY ==================== */
.story-section{padding:5rem 0;position:relative}
.story-section::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-lt),transparent)}
.story-layout{display:grid;grid-template-columns:1fr 1fr;gap:4rem;align-items:center}
.story-image{position:relative;border-radius:4px;overflow:hidden;aspect-ratio:4/5;background:var(--surface)}
.story-image img{width:100%;height:100%;object-fit:cover;filter:brightness(.9) saturate(.9);transition:transform 1s var(--ease)}
.story-image:hover img{transform:scale(1.03)}
.story-image::after{content:'';position:absolute;inset:0;border:1px solid var(--border-lt);border-radius:4px;pointer-events:none}
.story-content{}
.story-label{font-size:.62rem;font-weight:700;letter-spacing:.25em;text-transform:uppercase;color:var(--rose);margin-bottom:1rem;display:flex;align-items:center;gap:.6rem}
.story-label::after{content:'';flex:1;height:1px;background:var(--border)}
.story-title{font-family:var(--font-h);font-size:clamp(1.8rem,3.5vw,2.6rem);font-weight:500;color:var(--white);line-height:1.15;margin-bottom:1.5rem}
.story-text{font-size:.88rem;color:var(--text-dim);line-height:1.9;margin-bottom:1rem}
.story-text strong{color:var(--white);font-weight:600}
.story-highlight{padding:1.2rem 1.5rem;background:var(--surface);border:1px solid var(--border);border-left:3px solid var(--rose);margin:1.5rem 0;font-size:.85rem;color:var(--text);line-height:1.8;font-style:italic}

/* ==================== CONNECT ==================== */
.connect-section{padding:5rem 0;position:relative}
.connect-section::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--border-lt),transparent)}
.connect-section::after{content:'';position:absolute;bottom:40%;left:50%;transform:translateX(-50%);width:500px;height:500px;background:radial-gradient(circle,var(--rose-glow) 0%,transparent 65%);pointer-events:none;filter:blur(60px);opacity:.3}
.connect-card{max-width:600px;margin:0 auto;text-align:center;padding:3.5rem;background:var(--surface);border:1px solid var(--border);position:relative;z-index:1}
.connect-logo{display:flex;align-items:baseline;gap:1px;justify-content:center;margin-bottom:1.5rem}
.connect-logo-act{font-family:var(--font-h);font-size:1rem;font-weight:500;color:var(--text-dim);letter-spacing:.12em;text-transform:uppercase;position:relative;top:-1px}
.connect-logo-dot{width:3px;height:3px;border-radius:50%;background:var(--rose);opacity:.4;margin:0 3px;position:relative;top:-6px}
.connect-logo-mark{font-family:var(--font-h);font-size:2.2rem;font-weight:700;color:var(--white);line-height:1;text-shadow:0 0 20px var(--rose-glow);-webkit-text-stroke:.5px var(--rose-lt);paint-order:stroke fill}
.connect-title{font-family:var(--font-h);font-size:1.6rem;color:var(--white);margin-bottom:.5rem;font-weight:500}
.connect-desc{font-size:.88rem;color:var(--text-dim);margin-bottom:2rem;line-height:1.7}
.connect-methods{display:flex;gap:1rem;justify-content:center;flex-wrap:wrap;margin-bottom:2rem}
.connect-method{display:flex;align-items:center;gap:.7rem;padding:.8rem 1.4rem;background:var(--surface-2);border:1px solid var(--border);transition:all .4s var(--ease);cursor:pointer}
.connect-method:hover{border-color:var(--border-lt);transform:translateY(-2px);box-shadow:0 10px 30px rgba(0,0,0,.2)}
.connect-method i{font-size:1.1rem}
.connect-method:nth-child(1) i{color:var(--rose)}
.connect-method:nth-child(2) i{color:#25D366}
.connect-method span{font-size:.75rem;font-weight:600;letter-spacing:.06em;color:var(--white)}
.connect-note{font-size:.72rem;color:var(--text-dim);line-height:1.7}

/* ==================== RESPONSIVE ==================== */
@media(max-width:1024px){
  .hero-layout{grid-template-columns:1fr;gap:3rem;text-align:center}
  .hero-text{order:2}.hero-image{order:1}
  .hero-desc{margin-left:auto;margin-right:auto}
  .hero-btns{justify-content:center}
  .values-grid{grid-template-columns:repeat(2,1fr)}
  .story-layout{grid-template-columns:1fr;gap:2.5rem}
  .story-image{max-width:400px;margin:0 auto}
}
@media(max-width:640px){
  .about-hero{padding:calc(var(--header-h,68px) + 30px + 3rem) 0 3.5rem;min-height:auto}
  .values-grid{grid-template-columns:1fr}
  .hero-image-frame{width:220px;height:220px}
  .hero-image-ring{inset:-10px}.hero-image-ring:nth-child(2){inset:-20px}
  .connect-card{padding:2rem 1.5rem}
  .connect-methods{flex-direction:column;align-items:center}
}
</style>
</head>
<body>

<canvas id="ambientCanvas"></canvas>

<!-- ==================== HERO ==================== -->
<section class="about-hero">
  <div class="container">
    <div class="hero-layout">

      <!-- LEFT: TEXT + LOGO -->
      <div class="hero-text">
        <!-- ★ THE LOGO — 4 IS THE HERO ★ -->
        <div class="hero-logo">
          <span class="hero-logo-act">ACT</span>
          <span class="hero-logo-dot"></span>
          <span class="hero-logo-mark">4</span>
        </div>

        <p class="hero-greeting">Hello, I'm</p>
        <h1 class="hero-name">MAC-<em>BRIGHT</em></h1>
        <p class="hero-title">Founder & CEO of ACT 4 Onlinesales</p>
        <p class="hero-desc">Building a bridge between you and quality products in Cameroon. Every item curated, every delivery tracked, every customer valued.</p>
        <div class="hero-btns">
          <a href="<?= $base_url ?>contact.php" class="hero-btn primary"><i class="fas fa-paper-plane" style="font-size:.65rem"></i> Let's Connect</a>
          <a href="<?= $base_url ?>index.php#categories" class="hero-btn outline"><i class="fas fa-bag-shopping" style="font-size:.65rem"></i> Shop Now</a>
        </div>
      </div>

      <!-- RIGHT: IMAGE -->
      <div class="hero-image">
        <div class="hero-image-frame">
          <div class="hero-image-ring"></div>
          <div class="hero-image-ring"></div>
          <div class="hero-image-glow"></div>
          <div class="hero-image-inner">
            <img src="<?= $base_url ?>assets/img/owner.jpg" alt="MAC-BRIGHT — Founder of ACT4"
                 onerror="this.src='https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&h=500&fit=crop&q=80'">
          </div>
        </div>
      </div>

    </div>
  </div>
</section>

<!-- ==================== VALUES ==================== -->
<section class="values-section">
  <div class="container">
    <div class="section-header">
      <span class="section-tag">What We Stand For</span>
      <h2 class="section-title">Our Core Values</h2>
    </div>
    <div class="values-grid">
      <div class="value-card">
        <div class="value-icon"><i class="fas fa-gem"></i></div>
        <h3 class="value-title">Quality First</h3>
        <p class="value-desc">Every product is handpicked and inspected. We never compromise on quality.</p>
      </div>
      <div class="value-card">
        <div class="value-icon"><i class="fas fa-truck-fast"></i></div>
        <h3 class="value-title">Fast Delivery</h3>
        <p class="value-desc">Nationwide coverage across all 10 regions. Track every step of your order.</p>
      </div>
      <div class="value-card">
        <div class="value-icon"><i class="fas fa-headset"></i></div>
        <h3 class="value-title">24/7 Support</h3>
        <p class="value-desc">Reach us anytime via WhatsApp, phone, or email. We're always here.</p>
      </div>
      <div class="value-card">
        <div class="value-icon"><i class="fas fa-hand-holding-heart"></i></div>
        <h3 class="value-title">Customer First</h3>
        <p class="value-desc">Your satisfaction drives every decision. 7-day returns on all items.</p>
      </div>
    </div>
  </div>
</section>

<!-- ==================== STORY ==================== -->
<section class="story-section">
  <div class="container">
    <div class="story-layout">
      <div class="story-image">
        <img src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=1000&fit=crop&q=80" alt="ACT4 Warehouse">
      </div>
      <div class="story-content">
        <div class="story-label">The Story</div>
        <h2 class="story-title">Why I Started <em style="font-style:italic;color:var(--rose-lt)">ACT 4</em></h2>
        <p class="story-text">
          Welcome to <strong>ACT 4 Onlineshop</strong> — a place where quality is our priority and prices are designed for everyone.
        </p>
        <p class="story-text">
          We started this business because we were tired of waiting months for items or dealing with unreliable vendors. Our mission is to bring the <strong>best products</strong> to your doorstep at the <strong>shortest time and lowest cost</strong> across Cameroon.
        </p>
        <div class="story-highlight">
          "Every item we sell is something I would personally use. That's the standard."
        </div>
        <p class="story-text">
          From fashion to electronics, we source directly from trusted suppliers and handle every order with care. When you shop with ACT 4, you're not just buying a product — you're investing in <strong>quality, reliability, and trust</strong>.
        </p>
      </div>
    </div>
  </div>
</section>

<!-- ==================== CONNECT ==================== -->
<section class="connect-section">
  <div class="container">
    <div class="connect-card">
      <!-- Logo again for brand reinforcement -->
      <div class="connect-logo">
        <span class="connect-logo-act">ACT</span>
        <span class="connect-logo-dot"></span>
        <span class="connect-logo-mark">4</span>
      </div>
      <h2 class="connect-title">Let's Connect</h2>
      <p class="connect-desc">Have a custom order, question, or just want to say hello? I'd love to hear from you.</p>
      <div class="connect-methods">
        <a href="<?= $base_url ?>contact.php" class="connect-method">
          <i class="fas fa-envelope"></i>
          <span>Contact Form</span>
        </a>
        <a href="https://wa.me/237680126284?text=Hello%20MAC-BRIGHT%2C%20I%20visited%20ACT4..." target="_blank" rel="noopener" class="connect-method">
          <i class="fab fa-whatsapp"></i>
          <span>WhatsApp</span>
        </a>
      </div>
      <p class="connect-note">
        <i class="fas fa-clock" style="color:var(--gold);margin-right:.4rem"></i>
        Available Mon–Sat, 8am – 8pm. WhatsApp replies within minutes.
      </p>
    </div>
  </div>
</section>

<!-- ADMIN LINK -->
<a href="<?= $base_url ?>admin/login.php" style="position:fixed;bottom:20px;right:20px;z-index:9999;font-size:.7rem;color:var(--text-dim);background:var(--surface);padding:8px 16px;border-radius:30px;text-decoration:none;border:1px solid var(--border);opacity:.4;transition:all .3s;letter-spacing:.05em" title="Admin Access"
   onmouseover="this.style.opacity='1';this.style.borderColor='var(--border-lt)';this.style.color='var(--white)'"
   onmouseout="this.style.opacity='.4';this.style.borderColor='var(--border)';this.style.color='var(--text-dim)'">
  <i class="fas fa-cog"></i> Manage
</a>

<script>
/* ---- Ambient Particles ---- */
(function(){
  var c=document.getElementById('ambientCanvas'),x=c.getContext('2d'),W,H;
  function resize(){W=c.width=innerWidth;H=c.height=innerHeight}
  resize();addEventListener('resize',resize);
  var dots=[],n=innerWidth>768?30:12;
  for(var i=0;i<n;i++){
    var cols=['196,135,122','212,165,116','218,176,166','160,107,96'];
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

/* ---- Reveal Header ---- */
document.addEventListener('DOMContentLoaded',function(){
  if(typeof window._revealHeader==='function') window._revealHeader();
});
</script>
<?php include 'includes/footer.php'; ?>