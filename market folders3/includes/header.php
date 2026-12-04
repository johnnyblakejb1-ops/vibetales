<?php
// Session is started in db_connect.php
include 'db_connect.php';

// --- URL DETECTION ---
 $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $domainName = $_SERVER['HTTP_HOST'];
 $base_url = $protocol . $domainName . "/";

// Cart count
 $cart_count = 0;
if (isset($_SESSION['cart']) && is_array($_SESSION['cart'])) {
    $cart_count = array_sum($_SESSION['cart']);
}

// Defaults
if (!isset($page_title)) $page_title = 'ACT4 — Premium Fashion & Wear in Cameroon';
if (!isset($page_desc))  $page_desc  = 'Cameroon\'s premier fashion destination. Shop premium imported clothing, shoes, bags & accessories. Free nationwide delivery via MTN MoMo & Orange Money.';

// OG Image
 $share_image = isset($og_image) ? $og_image : $base_url . "assets/img/og-cover.jpg";
 $current_url = $protocol . $_SERVER['HTTP_HOST'] . $_SERVER['REQUEST_URI'];

// Current page for active link
 $current_page = basename($_SERVER['PHP_SELF']);

// Announcements
 $announcements = [
    '<i class="fas fa-truck-fast"></i> Free delivery on orders over 15,000 XAF',
    '<i class="fas fa-sparkles"></i> New arrivals every Thursday',
    '<i class="fas fa-mobile-screen-button"></i> Pay with MTN MoMo & Orange Money',
    '<i class="fas fa-gift"></i> Use code FIRST10 for 10% off your first order',
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($page_title) ?></title>
    <meta name="description" content="<?= htmlspecialchars($page_desc) ?>">
    <link rel="canonical" href="<?= $current_url ?>">

    <!-- Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@300;400;500;600;700;800&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap" rel="stylesheet">

    <!-- FontAwesome -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">

    <!-- Open Graph -->
    <meta property="og:type" content="website">
    <meta property="og:title" content="<?= htmlspecialchars($page_title) ?>">
    <meta property="og:description" content="<?= htmlspecialchars($page_desc) ?>">
    <meta property="og:url" content="<?= $current_url ?>">
    <meta property="og:image" content="<?= $share_image ?>">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:site_name" content="ACT4">
    <meta property="og:locale" content="en_CM">

    <!-- Twitter Card -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="<?= htmlspecialchars($page_title) ?>">
    <meta name="twitter:description" content="<?= htmlspecialchars($page_desc) ?>">
    <meta name="twitter:image" content="<?= $share_image ?>">

    <!-- Favicon -->
    <link rel="icon" type="image/svg+xml" href="<?= $base_url ?>assets/img/favicon.svg">

    <style>
    /* ============================================================
       GLOBAL DESIGN TOKENS — Warm Luxury Boutique
       ============================================================ */
    :root {
        --bg:          #0b0a09;
        --surface:     #13110f;
        --surface-2:   #1b1815;
        --surface-3:   #242019;
        --surface-4:   #2e2922;
        --white:       #f0ebe4;
        --text:        #cdc5ba;
        --text-dim:    #8a8178;
        --rose:        #c4877a;
        --rose-lt:     #dab0a6;
        --rose-dk:     #a06b60;
        --rose-glow:   rgba(196,135,122,.25);
        --gold:        #d4a574;
        --gold-lt:     #e4c9a8;
        --gold-dk:     #b8895a;
        --gold-glow:   rgba(212,165,116,.18);
        --bronze:      #a67c5b;
        --border:      rgba(240,235,228,.06);
        --border-lt:   rgba(240,235,228,.1);
        --success:     #7eb88a;
        --font-h:      'Playfair Display', serif;
        --font-b:      'Manrope', sans-serif;
        --ease:        cubic-bezier(.22,1,.36,1);
        --ease-out:    cubic-bezier(.16,1,.3,1);
        --ease-spring: cubic-bezier(.34,1.56,.64,1);
    }

    *, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box }
    html { scroll-behavior: auto }
    body {
        font-family: var(--font-b); background: var(--bg); color: var(--text);
        overflow-x: hidden; -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale; cursor: none;
    }
    a { color: inherit; text-decoration: none }
    img { display: block; max-width: 100% }
    ::selection { background: var(--rose); color: #fff }
    button, input, textarea { cursor: none; font-family: var(--font-b) }

    /* ========== ANNOUNCEMENT BAR ========== */
    .announce-bar {
        position: fixed; top: 0; left: 0; right: 0; z-index: 10010;
        height: 34px; background: var(--surface);
        border-bottom: 1px solid var(--border);
        overflow: hidden; transition: all .5s var(--ease);
    }
    #mainHeader.scrolled .announce-bar { height: 0; border-bottom-color: transparent }
    .announce-track {
        display: flex; align-items: center; height: 100%;
        animation: announceScroll 30s linear infinite;
        white-space: nowrap;
    }
    .announce-item {
        font-size: .62rem; font-weight: 600; letter-spacing: .16em;
        text-transform: uppercase; color: var(--gold);
        padding: 0 2.5rem; display: flex; align-items: center; gap: .6rem;
        flex-shrink: 0;
    }
    .announce-item i { font-size: .55rem; color: var(--rose) }
    .announce-item .sep { color: var(--border-lt); font-size: .35rem }
    @keyframes announceScroll { to { transform: translateX(-50%) } }

    /* ========== HEADER SHELL ========== */
    #mainHeader {
        position: fixed; top: 34px; left: 0; right: 0; z-index: 10001;
        opacity: 0; transform: translateY(-100%);
        transition: opacity .8s ease, transform .8s var(--ease),
                    top .5s var(--ease),
                    background .6s ease, backdrop-filter .6s ease,
                    box-shadow .6s ease;
        pointer-events: none; background: transparent;
    }
    #mainHeader.ready { opacity: 1; transform: translateY(0); pointer-events: all }
    #mainHeader.scrolled { top: 0 }

    /* Top accent line — appears on scroll */
    #mainHeader::before {
        content: ''; position: absolute; top: 0; left: 0; right: 0; height: 1px; z-index: 5;
        background: transparent; transition: background .8s;
    }
    #mainHeader.scrolled::before {
        background: linear-gradient(90deg,
            transparent 0%, rgba(196,135,122,.2) 20%,
            rgba(212,165,116,.12) 50%, rgba(196,135,122,.2) 80%, transparent 100%
        );
    }

    /* Bottom warm glow — appears on scroll */
    #mainHeader::after {
        content: ''; position: absolute; bottom: -1px; left: 8%; right: 8%; height: 1px; z-index: 5;
        background: transparent; transition: all .8s;
    }
    #mainHeader.scrolled::after {
        background: linear-gradient(90deg, transparent, rgba(196,135,122,.1), rgba(212,165,116,.06), rgba(196,135,122,.1), transparent);
        box-shadow: 0 1px 25px rgba(196,135,122,.04);
    }

    /* Warm glass on scroll */
    #mainHeader.scrolled {
        background: linear-gradient(180deg, rgba(11,10,9,.94) 0%, rgba(19,17,15,.9) 100%);
        backdrop-filter: blur(40px) saturate(1.5);
        -webkit-backdrop-filter: blur(40px) saturate(1.5);
        box-shadow: 0 4px 40px rgba(0,0,0,.25);
    }

    /* ========== INNER LAYOUT ========== */
    .hdr-inner {
        max-width: 1400px; margin: 0 auto;
        padding: 0 clamp(1.2rem, 4vw, 3rem);
        height: 68px; display: flex; align-items: center; justify-content: space-between;
    }

    /* ============================================================
       LOGO — "4" IS THE HERO (matches intro)
       ============================================================ */
    .hdr-logo {
        display: flex; align-items: baseline; gap: 1px;
        text-decoration: none; flex-shrink: 0;
        transition: all .5s var(--ease); position: relative;
        /* Shift baseline so 4 and ACT feel centered together */
        padding: 6px 0;
    }
    .hdr-logo:hover { transform: scale(1.04); letter-spacing: .04em }

    /* "ACT" — small, dim, understated prefix */
    .hdr-logo-act {
        font-family: var(--font-h);
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--text-dim);
        letter-spacing: .12em;
        text-transform: uppercase;
        transition: color .5s var(--ease);
        /* Slight raise to optically align with 4 center */
        position: relative;
        top: -1px;
    }
    .hdr-logo:hover .hdr-logo-act { color: var(--rose-lt) }

    /* "4" — THE BRAND MARK — large, glowing, dominant */
    .hdr-logo-mark {
        font-family: var(--font-h);
        font-size: 2.6rem;
        font-weight: 700;
        color: var(--white);
        line-height: 1;
        position: relative;
        transition: all .5s var(--ease);
        /* Primary glow — same feel as intro's center-4 */
        text-shadow:
            0 0 20px var(--rose-glow),
            0 0 50px rgba(196,135,122,.1),
            0 0 80px rgba(196,135,122,.05);
        /* Subtle stroke — echoes intro's -webkit-text-stroke */
        -webkit-text-stroke: 0.5px var(--rose-lt);
        paint-order: stroke fill;
    }
    .hdr-logo:hover .hdr-logo-mark {
        text-shadow:
            0 0 30px var(--rose-glow),
            0 0 60px rgba(196,135,122,.15),
            0 0 100px rgba(196,135,122,.08);
        color: var(--white);
        -webkit-text-stroke-color: var(--rose);
    }

    /* Breathing pulse — mirrors intro's glowPulse */
    @keyframes logoBreath {
        0%, 100% {
            text-shadow:
                0 0 20px var(--rose-glow),
                0 0 50px rgba(196,135,122,.1),
                0 0 80px rgba(196,135,122,.05);
        }
        50% {
            text-shadow:
                0 0 28px var(--rose-glow),
                0 0 65px rgba(196,135,122,.15),
                0 0 100px rgba(196,135,122,.08);
        }
    }
    #mainHeader.ready .hdr-logo-mark {
        animation: logoBreath 4s ease-in-out infinite;
    }
    /* On hover, pause breath and show stronger glow */
    .hdr-logo:hover .hdr-logo-mark {
        animation: none;
        text-shadow:
            0 0 35px var(--rose-glow),
            0 0 70px rgba(196,135,122,.2),
            0 0 110px rgba(196,135,122,.1);
    }

    /* Subtle dot separator between ACT and 4 */
    .hdr-logo-dot {
        width: 3px; height: 3px; border-radius: 50%;
        background: var(--rose);
        opacity: .4;
        margin: 0 2px;
        position: relative;
        top: -6px;
        transition: all .4s var(--ease);
    }
    .hdr-logo:hover .hdr-logo-dot {
        opacity: .8;
        box-shadow: 0 0 8px var(--rose-glow);
    }

    /* ========== CENTER NAV ========== */
    .hdr-nav { display: flex; gap: 2.4rem; align-items: center }
    .hdr-nav a {
        font-size: .66rem; font-weight: 600; letter-spacing: .18em;
        text-transform: uppercase; color: var(--text-dim);
        text-decoration: none; position: relative; padding: 6px 0;
        transition: color .4s;
    }
    .hdr-nav a::after {
        content: ''; position: absolute; bottom: -1px; left: 50%; width: 0; height: 1px;
        background: linear-gradient(90deg, var(--rose), var(--gold));
        transition: all .5s var(--ease-out); transform: translateX(-50%);
        box-shadow: 0 0 10px var(--rose-glow);
    }
    .hdr-nav a:hover { color: var(--white) }
    .hdr-nav a:hover::after { width: 100% }
    .hdr-nav a.active { color: var(--white) }
    .hdr-nav a.active::after { width: 100% }

    /* ========== RIGHT SECTION ========== */
    .hdr-right { display: flex; align-items: center; gap: .3rem; flex-shrink: 0 }

    .hdr-icon {
        position: relative; cursor: pointer; color: var(--text-dim); font-size: .88rem;
        transition: all .4s var(--ease); text-decoration: none;
        display: flex; align-items: center; justify-content: center;
        width: 38px; height: 38px; border-radius: 50%; border: none; background: none;
    }
    .hdr-icon::before {
        content: ''; position: absolute; inset: -4px; border-radius: 50%;
        background: radial-gradient(circle, var(--rose-glow) 0%, transparent 70%);
        opacity: 0; transition: opacity .4s; transform: scale(.7);
    }
    .hdr-icon:hover { color: var(--rose) }
    .hdr-icon:hover::before { opacity: 1; transform: scale(1) }

    /* Cart badge */
    .hdr-cart-badge {
        position: absolute; top: 1px; right: 0;
        background: linear-gradient(135deg, var(--rose), var(--rose-dk));
        color: #fff; font-family: var(--font-b);
        font-size: .46rem; font-weight: 800; min-width: 17px; height: 17px; border-radius: 50%;
        display: none; align-items: center; justify-content: center; line-height: 1; padding: 0 3px;
        box-shadow: 0 0 14px var(--rose-glow), 0 2px 6px rgba(0,0,0,.4);
        transition: transform .4s var(--ease-spring);
        border: 1px solid rgba(255,255,255,.08);
    }
    .hdr-cart-badge.visible { display: flex }
    .hdr-cart-badge.bump { transform: scale(1.6) }

    /* Profile */
    .hdr-profile {
        display: flex; align-items: center; text-decoration: none; position: relative;
    }
    .hdr-avatar {
        width: 34px; height: 34px; border-radius: 50%; object-fit: cover;
        border: 1.5px solid var(--border-lt);
        transition: all .5s var(--ease); display: block;
    }
    .hdr-profile:hover .hdr-avatar {
        border-color: var(--rose);
        box-shadow: 0 0 24px var(--rose-glow), 0 0 0 3px rgba(196,135,122,.06);
        transform: scale(1.08);
    }
    .hdr-profile-label {
        font-size: .58rem; font-weight: 600; letter-spacing: .14em;
        text-transform: uppercase; color: var(--text-dim);
        margin-left: .6rem; transition: color .4s;
    }
    .hdr-profile:hover .hdr-profile-label { color: var(--rose-lt) }

    .hdr-sep {
        width: 1px; height: 20px;
        background: linear-gradient(180deg, transparent, var(--border-lt), transparent);
        margin: 0 .2rem;
    }

    /* ========== HAMBURGER ========== */
    .hdr-burger {
        display: none; flex-direction: column; gap: 5px; cursor: pointer;
        padding: 8px; z-index: 10002; background: none; border: none;
    }
    .hdr-burger span {
        width: 22px; height: 1.5px; background: var(--white);
        transition: all .5s var(--ease); transform-origin: center;
        display: block; border-radius: 1px;
    }
    .hdr-burger.active span:nth-child(1) { transform: translateY(6.5px) rotate(45deg); background: var(--rose) }
    .hdr-burger.active span:nth-child(2) { opacity: 0; transform: scaleX(0) }
    .hdr-burger.active span:nth-child(3) { transform: translateY(-6.5px) rotate(-45deg); background: var(--rose) }

    /* ========== SEARCH PANEL ========== */
    .hdr-search-panel {
        position: absolute; top: 100%; left: 0; right: 0;
        background: linear-gradient(180deg, rgba(11,10,9,.97) 0%, rgba(19,17,15,.95) 100%);
        backdrop-filter: blur(40px) saturate(1.4);
        -webkit-backdrop-filter: blur(40px) saturate(1.4);
        border-bottom: 1px solid var(--border);
        max-height: 0; overflow: hidden; opacity: 0;
        transition: all .6s var(--ease); z-index: 3;
        box-shadow: 0 20px 60px rgba(0,0,0,.35);
    }
    .hdr-search-panel.open { max-height: 180px; opacity: 1 }
    .hdr-search-row {
        max-width: 740px; margin: 0 auto;
        padding: 0 clamp(1.2rem, 4vw, 3rem);
        display: flex; align-items: center; gap: 1rem;
    }
    .hdr-search-icon { color: var(--text-dim); font-size: .85rem; transition: color .3s; flex-shrink: 0 }
    .hdr-search-row:focus-within .hdr-search-icon { color: var(--rose) }
    .hdr-search-input {
        flex: 1; background: transparent; border: none; outline: none;
        color: var(--white); font-size: .92rem; font-weight: 300;
        letter-spacing: .02em; padding: 1.1rem 0;
        border-bottom: 1px solid var(--border); transition: border-color .4s;
    }
    .hdr-search-input:focus { border-color: var(--rose) }
    .hdr-search-input::placeholder { color: var(--text-dim); font-weight: 300 }
    .hdr-search-submit {
        background: none; border: none; color: var(--text-dim);
        font-size: .85rem; cursor: pointer; padding: 1.1rem .5rem;
        transition: all .4s var(--ease);
    }
    .hdr-search-submit:hover { color: var(--rose); transform: translateX(3px) }

    /* ========== MOBILE MENU OVERLAY ========== */
    #mobileMenuOverlay {
        position: fixed; inset: 0; z-index: 10000;
        background: linear-gradient(160deg, #0b0a09 0%, #13110f 40%, #181410 70%, #0b0a09 100%);
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        opacity: 0; pointer-events: none; transition: opacity .5s;
    }
    #mobileMenuOverlay::before {
        content: ''; position: absolute; top: 40%; left: 50%; transform: translate(-50%, -50%);
        width: 400px; height: 400px; border-radius: 50%;
        background: radial-gradient(circle, var(--rose-glow) 0%, transparent 70%);
        opacity: 0; transition: opacity .8s .2s; filter: blur(60px);
    }
    #mobileMenuOverlay.open::before { opacity: .25 }
    #mobileMenuOverlay.open { opacity: 1; pointer-events: all }

    #mobileMenuOverlay .mob-link {
        font-family: var(--font-h); font-size: clamp(1.8rem, 5.5vw, 2.8rem);
        font-weight: 500; color: var(--text-dim); text-decoration: none;
        padding: .6rem 0; transition: all .5s var(--ease);
        transform: translateY(30px); opacity: 0; display: block; position: relative;
    }
    #mobileMenuOverlay.open .mob-link { transform: translateY(0); opacity: 1 }
    #mobileMenuOverlay .mob-link:nth-child(1) { transition-delay: .07s }
    #mobileMenuOverlay .mob-link:nth-child(2) { transition-delay: .12s }
    #mobileMenuOverlay .mob-link:nth-child(3) { transition-delay: .17s }
    #mobileMenuOverlay .mob-link:nth-child(4) { transition-delay: .22s }
    #mobileMenuOverlay .mob-link:nth-child(5) { transition-delay: .27s }
    #mobileMenuOverlay .mob-link:nth-child(6) { transition-delay: .32s }
    #mobileMenuOverlay .mob-link:hover {
        color: var(--white); transform: translateX(16px);
        text-shadow: 0 0 30px var(--rose-glow);
    }

    /* Mobile menu logo — same treatment */
    .mob-logo {
        position: absolute; top: 2.5rem; left: 50%; transform: translateX(-50%);
        display: flex; align-items: baseline; gap: 1px;
        text-decoration: none; opacity: 0;
        transition: opacity .6s .05s;
    }
    #mobileMenuOverlay.open .mob-logo { opacity: 1 }
    .mob-logo-act {
        font-family: var(--font-h);
        font-size: 1.1rem; font-weight: 500;
        color: var(--text-dim); letter-spacing: .12em;
        text-transform: uppercase; position: relative; top: -2px;
    }
    .mob-logo-dot {
        width: 3px; height: 3px; border-radius: 50%;
        background: var(--rose); opacity: .4;
        margin: 0 3px; position: relative; top: -8px;
    }
    .mob-logo-mark {
        font-family: var(--font-h);
        font-size: 2.8rem; font-weight: 700;
        color: var(--white); line-height: 1;
        text-shadow: 0 0 25px var(--rose-glow), 0 0 60px rgba(196,135,122,.1);
        -webkit-text-stroke: 0.5px var(--rose-lt);
        paint-order: stroke fill;
    }

    .mob-footer {
        position: absolute; bottom: 2.5rem; display: flex; flex-direction: column;
        align-items: center; gap: 1.4rem; opacity: 0; transition: opacity .5s .4s;
    }
    #mobileMenuOverlay.open .mob-footer { opacity: 1 }
    .mob-social { display: flex; gap: 1.2rem }
    .mob-social a {
        font-size: .95rem; color: var(--text-dim); text-decoration: none;
        width: 40px; height: 40px; border-radius: 50%;
        display: flex; align-items: center; justify-content: center;
        border: 1px solid var(--border); transition: all .4s var(--ease);
    }
    .mob-social a:hover {
        color: var(--rose); border-color: var(--rose);
        box-shadow: 0 0 18px var(--rose-glow); transform: translateY(-3px);
    }
    .mob-tagline {
        font-size: .56rem; letter-spacing: .25em; text-transform: uppercase; color: var(--text-dim);
    }

    /* ========== RESPONSIVE ========== */
    @media(max-width:1024px) {
        .hdr-nav { display: none }
        .hdr-profile-label { display: none }
        .hdr-burger { display: flex }
    }
    @media(max-width:640px) {
        .announce-bar { height: 30px }
        #mainHeader { top: 30px }
        .hdr-inner { height: 58px }
        /* Scale logo down for mobile */
        .hdr-logo-act { font-size: .85rem; top: -1px }
        .hdr-logo-mark { font-size: 2rem; }
        .hdr-logo-dot { top: -5px; width: 2px; height: 2px; margin: 0 1px; }
        .hdr-sep { display: none }
        .hdr-icon { width: 34px; height: 34px; font-size: .8rem }
        .hdr-avatar { width: 28px; height: 28px }
    }
    @media(max-width:380px) {
        .hdr-profile { display: none }
        .hdr-logo-act { font-size: .78rem }
        .hdr-logo-mark { font-size: 1.8rem }
    }
    </style>
</head>
<body>

<!-- ==================== ANNOUNCEMENT BAR ==================== -->
<div class="announce-bar" id="announceBar">
    <div class="announce-track">
        <?php foreach(array_merge($announcements, $announcements) as $a): ?>
        <span class="announce-item"><?= $a ?><span class="sep">|</span></span>
        <?php endforeach; ?>
    </div>
</div>

<!-- ==================== MAIN HEADER ==================== -->
<nav id="mainHeader">
    <div class="hdr-inner">
        <a href="<?= $base_url ?>" class="hdr-logo" data-cursor="hover">
            <span class="hdr-logo-act">ACT</span>
            <span class="hdr-logo-dot"></span>
            <span class="hdr-logo-mark">4</span>
        </a>
        <div class="hdr-nav">
            <a href="<?= $base_url ?>index.php" <?= $current_page === 'index.php' ? 'class="active"' : '' ?> data-cursor="hover">Home</a>
            <a href="<?= $base_url ?>index.php#categories" data-cursor="hover">Shop</a>
            <a href="<?= $base_url ?>guide.php" <?= $current_page === 'guide.php' ? 'class="active"' : '' ?> data-cursor="hover">Delivery</a>
            <a href="<?= $base_url ?>contact.php" <?= $current_page === 'contact.php' ? 'class="active"' : '' ?> data-cursor="hover">Contact</a>
        </div>
        <div class="hdr-right">
            <button class="hdr-icon" id="hdrSearchBtn" aria-label="Search" data-cursor="hover">
                <i class="fas fa-search"></i>
            </button>
            <a href="<?= $base_url ?>wishlist.php" class="hdr-icon" aria-label="Wishlist" data-cursor="hover">
                <i class="far fa-heart"></i>
            </a>
            <a href="<?= $base_url ?>cart.php" class="hdr-icon" aria-label="Shopping bag" data-cursor="hover">
                <i class="fas fa-shopping-bag"></i>
                <span class="hdr-cart-badge <?= $cart_count > 0 ? 'visible' : '' ?>" id="hdrCartBadge"><?= $cart_count ?></span>
            </a>
            <div class="hdr-sep"></div>
            <a href="<?= $base_url ?>about-me.php" class="hdr-profile" data-cursor="hover">
                <img src="<?= $base_url ?>assets/img/owner.jpg" alt="About ACT4" class="hdr-avatar"
                     onerror="this.style.background='var(--surface-2)'">
                <span class="hdr-profile-label">About</span>
            </a>
            <button class="hdr-burger" id="hdrBurger" aria-label="Menu">
                <span></span><span></span><span></span>
            </button>
        </div>
    </div>
    <div class="hdr-search-panel" id="hdrSearchPanel">
        <form class="hdr-search-row" action="<?= $base_url ?>search.php" method="GET">
            <i class="fas fa-search hdr-search-icon"></i>
            <input class="hdr-search-input" type="search" name="query"
                   placeholder="Search collections, products..." autocomplete="off" id="hdrSearchInput">
            <button class="hdr-search-submit" type="submit" aria-label="Submit search">
                <i class="fas fa-arrow-right"></i>
            </button>
        </form>
    </div>
</nav>

<!-- ==================== MOBILE MENU ==================== -->
<div id="mobileMenuOverlay">
    <!-- Mobile logo — same 4 treatment -->
    <a href="<?= $base_url ?>" class="mob-logo" onclick="closeMobileMenu()">
        <span class="mob-logo-act">ACT</span>
        <span class="mob-logo-dot"></span>
        <span class="mob-logo-mark">4</span>
    </a>

    <a href="<?= $base_url ?>index.php" class="mob-link" onclick="closeMobileMenu()">Home</a>
    <a href="<?= $base_url ?>index.php#categories" class="mob-link" onclick="closeMobileMenu()">Shop</a>
    <a href="<?= $base_url ?>guide.php" class="mob-link" onclick="closeMobileMenu()">Delivery</a>
    <a href="<?= $base_url ?>contact.php" class="mob-link" onclick="closeMobileMenu()">Contact</a>
    <a href="<?= $base_url ?>about-me.php" class="mob-link" onclick="closeMobileMenu()">About Me</a>
    <a href="<?= $base_url ?>cart.php" class="mob-link" onclick="closeMobileMenu()">Bag</a>
    <div class="mob-footer">
        <div class="mob-social">
            <a href="#" title="WhatsApp"><i class="fab fa-whatsapp"></i></a>
            <a href="#" title="Instagram"><i class="fab fa-instagram"></i></a>
            <a href="#" title="Facebook"><i class="fab fa-facebook-f"></i></a>
            <a href="#" title="TikTok"><i class="fab fa-tiktok"></i></a>
        </div>
        <span class="mob-tagline">ACT4 — Premium Fashion & Wear</span>
    </div>
</div>

<script>
(function(){
    var header    = document.getElementById('mainHeader');
    var searchBtn = document.getElementById('hdrSearchBtn');
    var searchPnl = document.getElementById('hdrSearchPanel');
    var searchInp = document.getElementById('hdrSearchInput');
    var burger    = document.getElementById('hdrBurger');
    var mobMenu   = document.getElementById('mobileMenuOverlay');
    var cartBadge = document.getElementById('hdrCartBadge');
    var searchOpen = false;

    function revealHeader(){ if(header) header.classList.add('ready') }
    window._revealHeader = revealHeader;

    document.addEventListener('DOMContentLoaded', function(){
        if(!document.getElementById('intro')) setTimeout(revealHeader, 150);
    });

    var ticking = false;
    window.addEventListener('scroll', function(){
        if(!ticking){
            requestAnimationFrame(function(){
                header.classList.toggle('scrolled', window.scrollY > 50);
                ticking = false;
            });
            ticking = true;
        }
    }, {passive: true});

    searchBtn.addEventListener('click', function(e){
        e.stopPropagation();
        searchOpen = !searchOpen;
        searchPnl.classList.toggle('open', searchOpen);
        if(searchOpen) setTimeout(function(){ searchInp.focus() }, 400);
    });
    document.addEventListener('click', function(e){
        if(searchOpen && !searchPnl.contains(e.target) && !searchBtn.contains(e.target)){
            searchOpen = false; searchPnl.classList.remove('open');
        }
    });

    burger.addEventListener('click', function(){
        if(mobMenu.classList.contains('open')) closeMobileMenu();
        else { mobMenu.classList.add('open'); burger.classList.add('active'); document.body.style.overflow = 'hidden' }
    });
    window.closeMobileMenu = function(){
        mobMenu.classList.remove('open'); burger.classList.remove('active');
        document.body.style.overflow = '';
    };

    document.addEventListener('keydown', function(e){
        if(e.key === 'Escape'){
            if(searchOpen){ searchOpen = false; searchPnl.classList.remove('open') }
            if(mobMenu.classList.contains('open')) closeMobileMenu();
        }
    });

    window._bumpCart = function(){
        if(!cartBadge) return;
        var n = parseInt(cartBadge.textContent) || 0;
        cartBadge.textContent = n + 1;
        cartBadge.classList.add('visible');
        cartBadge.classList.add('bump');
        setTimeout(function(){ cartBadge.classList.remove('bump') }, 400);
    };
})();
</script>