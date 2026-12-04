<?php
/* ================================================================
   includes/footer.php — ACT4 Premium Footer
   Self-contained. Include at the very end of any page.
   ================================================================ */

 $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $base_url = $protocol . $_SERVER['HTTP_HOST'] . "/";

/* Fetch a few categories for footer links (reuse DB if available) */
 $footer_cats = [];
if (isset($pdo)) {
    try {
        $fc = $pdo->query("SELECT name, slug FROM categories WHERE parent_id IS NOT NULL AND name NOT LIKE '%traditional%' AND name NOT LIKE '%traditionnel%' ORDER BY name ASC LIMIT 6");
        if ($fc) $footer_cats = $fc->fetchAll(PDO::FETCH_ASSOC);
    } catch (Exception $e) {}
}
if (empty($footer_cats)) {
    $footer_cats = [
        ['name' => "Women's Wear", 'slug' => 'women-wear'],
        ['name' => "Men's Wear", 'slug' => 'men-wear'],
        ['name' => 'Shoes & Sneakers', 'slug' => 'shoes-sneakers'],
        ['name' => 'Bags & Purses', 'slug' => 'bags-purses'],
        ['name' => 'Accessories', 'slug' => 'accessories'],
        ['name' => 'Digital Electronics', 'slug' => 'digital-electronics'],
    ];
}
?>

<!-- ===================== FOOTER ===================== -->
<footer class="act4-footer">
    <!-- Top Glow Line -->
    <div class="footer-glow-line"></div>

    <!-- Main Grid -->
    <div class="footer-container">

        <!-- Brand Column -->
        <div class="footer-col footer-brand-col">
            <a href="<?= $base_url ?>" class="footer-logo">ACT<span>4</span></a>
            <p class="footer-tagline">Cameroon's trusted fashion destination. Curated style from global runways, delivered to your doorstep.</p>
            <div class="footer-social">
                <a href="#" class="social-link" aria-label="WhatsApp"><i class="fab fa-whatsapp"></i></a>
                <a href="#" class="social-link" aria-label="Instagram"><i class="fab fa-instagram"></i></a>
                <a href="#" class="social-link" aria-label="Facebook"><i class="fab fa-facebook-f"></i></a>
                <a href="#" class="social-link" aria-label="TikTok"><i class="fab fa-tiktok"></i></a>
                <a href="#" class="social-link" aria-label="Twitter"><i class="fab fa-x-twitter"></i></a>
            </div>
        </div>

        <!-- Shop Column -->
        <div class="footer-col">
            <h4 class="footer-heading">Shop</h4>
            <ul class="footer-links">
                <?php foreach ($footer_cats as $fc): ?>
                <li><a href="<?= $base_url ?>category.php?slug=<?= urlencode($fc['slug']) ?>" class="footer-link"><?= htmlspecialchars($fc['name']) ?></a></li>
                <?php endforeach; ?>
            </ul>
        </div>

        <!-- Help Column -->
        <div class="footer-col">
            <h4 class="footer-heading">Help</h4>
            <ul class="footer-links">
                <li><a href="<?= $base_url ?>contact.php" class="footer-link">Contact Us</a></li>
                <li><a href="<?= $base_url ?>#faq" class="footer-link">FAQ</a></li>
                <li><a href="<?= $base_url ?>guide.php" class="footer-link">Delivery Guide</a></li>
                <li><a href="<?= $base_url ?>returns.php" class="footer-link">Returns & Exchanges</a></li>
                <li><a href="<?= $base_url ?>size-guide.php" class="footer-link">Size Guide</a></li>
            </ul>
        </div>

        <!-- Connect Column -->
        <div class="footer-col">
            <h4 class="footer-heading">Company</h4>
            <ul class="footer-links">
                <li><a href="<?= $base_url ?>about.php" class="footer-link">About ACT4</a></li>
                <li><a href="<?= $base_url ?>privacy.php" class="footer-link">Privacy Policy</a></li>
                <li><a href="<?= $base_url ?>terms.php" class="footer-link">Terms of Service</a></li>
            </ul>

            <!-- Payment Methods -->
            <div class="footer-payments">
                <span class="footer-pay-label">We Accept</span>
                <div class="footer-pay-icons">
                    <div class="pay-badge pay-mtn"><i class="fas fa-mobile-screen-button"></i> MTN MoMo</div>
                    <div class="pay-badge pay-orange"><i class="fas fa-mobile-screen-button"></i> Orange Money</div>
                </div>
            </div>
        </div>
    </div>

    <!-- Bottom Bar -->
    <div class="footer-bottom">
        <div class="footer-container footer-bottom-inner">
            <p class="footer-copy">&copy; <?= date('Y') ?> ACT4. All rights reserved. Designed with <i class="fas fa-heart" style="color:var(--holo-pink);font-size:.6rem;margin:0 2px"></i> in Cameroon.</p>
            <div class="footer-bottom-links">
                <a href="<?= $base_url ?>privacy.php">Privacy</a>
                <span class="footer-dot"></span>
                <a href="<?= $base_url ?>terms.php">Terms</a>
                <span class="footer-dot"></span>
                <a href="<?= $base_url ?>sitemap.php">Sitemap</a>
            </div>
        </div>
    </div>
</footer>

<!-- ===================== FOOTER STYLES ===================== -->
<style>
/* ---- Variables (fallback if page didn't define them) ---- */
:root{
  --void:#050509;--surface:#0a0a12;--surface-2:#111119;--surface-3:#1a1a24;
  --white:#f0f0f8;--text:#d8d8e8;--text-muted:#8888a8;
  --holo-pink:#f9a8d4;--holo-violet:#a78bfa;--holo-blue:#60a5fa;--holo-cyan:#22d3ee;
  --holo-glow:rgba(167,139,250,0.4);--holo-deep:rgba(96,165,250,0.1);
  --border:rgba(167,139,250,0.08);--border-light:rgba(167,139,250,0.15);
  --glass:rgba(255,255,255,0.03);
  --font-h:'Playfair Display',Georgia,serif;--font-b:'Manrope',system-ui,sans-serif;--font-d:'Syne',sans-serif;
  --ee:cubic-bezier(.16,1,.3,1);
}

/* ---- Footer Base ---- */
.act4-footer{
  position:relative;z-index:1;
  background:var(--surface);
  margin-top:0;
  overflow:hidden;
}
.act4-footer::before{
  content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);
  width:700px;height:400px;
  background:radial-gradient(circle,rgba(167,139,250,0.06) 0%,transparent 65%);
  pointer-events:none;
}

/* ---- Glow Line ---- */
.footer-glow-line{
  height:1px;
  background:linear-gradient(90deg,
    transparent 0%,
    rgba(167,139,250,0.1) 15%,
    rgba(167,139,250,0.4) 30%,
    rgba(34,211,238,0.5) 50%,
    rgba(96,165,250,0.4) 70%,
    rgba(167,139,250,0.1) 85%,
    transparent 100%
  );
  box-shadow:0 0 20px var(--holo-glow),0 0 60px rgba(34,211,238,0.1);
  position:relative;
}

/* ---- Container ---- */
.footer-container{
  max-width:1200px;margin:0 auto;padding:3.5rem 2rem 2.5rem;
  display:grid;grid-template-columns:1.5fr 1fr 1fr 1.2fr;gap:2.5rem;
  position:relative;z-index:1;
}

/* ---- Brand Column ---- */
.footer-logo{
  font-family:var(--font-d);font-size:2rem;font-weight:800;color:var(--white);
  display:inline-flex;align-items:center;gap:8px;
  text-shadow:0 0 25px var(--holo-glow);
  transition:all .4s var(--ee);margin-bottom:1rem;
}
.footer-logo span{color:var(--holo-violet);-webkit-text-stroke:1px var(--holo-cyan)}
.footer-logo:hover{transform:scale(1.05);letter-spacing:.08em}
.footer-tagline{font-size:.82rem;color:var(--text-muted);line-height:1.85;max-width:280px;margin-bottom:1.5rem}

/* ---- Social Links ---- */
.footer-social{display:flex;gap:.6rem}
.social-link{
  width:38px;height:38px;
  border:1px solid var(--border);
  display:flex;align-items:center;justify-content:center;
  border-radius:50%;font-size:.78rem;color:var(--text-muted);
  transition:all .4s var(--ee);position:relative;overflow:hidden;
}
.social-link::before{
  content:'';position:absolute;inset:0;border-radius:50%;
  background:linear-gradient(135deg,var(--holo-violet),var(--holo-blue));
  opacity:0;transition:opacity .4s;
}
.social-link:hover::before{opacity:1}
.social-link:hover{
  border-color:transparent;color:#fff;
  transform:translateY(-3px);
  box-shadow:0 6px 25px var(--holo-glow);
}
.social-link i{position:relative;z-index:1}

/* ---- Headings ---- */
.footer-heading{
  font-family:var(--font-d);font-size:.68rem;font-weight:700;
  letter-spacing:.2em;text-transform:uppercase;color:var(--white);
  margin-bottom:1.3rem;position:relative;padding-bottom:.8rem;
}
.footer-heading::after{
  content:'';position:absolute;bottom:0;left:0;
  width:24px;height:2px;
  background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));
  border-radius:1px;
}

/* ---- Links ---- */
.footer-links{list-style:none}
.footer-link{
  display:inline-block;font-size:.82rem;color:var(--text-muted);
  padding:.35rem 0;transition:all .35s var(--ee);position:relative;
}
.footer-link::before{
  content:'';position:absolute;left:0;bottom:.35rem;
  width:0;height:1px;
  background:linear-gradient(90deg,var(--holo-violet),var(--holo-cyan));
  transition:width .4s var(--ee);
}
.footer-link:hover{color:var(--white);padding-left:.4rem}
.footer-link:hover::before{width:100%}

/* ---- Payment Badges ---- */
.footer-payments{margin-top:2rem;padding-top:1.5rem;border-top:1px solid var(--border)}
.footer-pay-label{font-size:.62rem;font-weight:700;letter-spacing:.15em;text-transform:uppercase;color:var(--text-muted);display:block;margin-bottom:.7rem}
.footer-pay-icons{display:flex;flex-wrap:wrap;gap:.5rem}
.pay-badge{
  display:inline-flex;align-items:center;gap:.4rem;
  padding:.4rem .8rem;font-size:.65rem;font-weight:700;
  letter-spacing:.04em;text-transform:uppercase;
  border:1px solid var(--border);border-radius:2px;
  transition:all .3s var(--ee);
}
.pay-badge i{font-size:.7rem}
.pay-mtn{color:#FFC107;border-color:rgba(255,193,7,0.2);background:rgba(255,193,7,0.05)}
.pay-mtn:hover{border-color:rgba(255,193,7,0.4);box-shadow:0 0 15px rgba(255,193,7,0.15)}
.pay-orange{color:#FF6600;border-color:rgba(255,102,0,0.2);background:rgba(255,102,0,0.05)}
.pay-orange:hover{border-color:rgba(255,102,0,0.4);box-shadow:0 0 15px rgba(255,102,0,0.15)}

/* ---- Bottom Bar ---- */
.footer-bottom{
  border-top:1px solid var(--border);
  padding:1.2rem 0;
}
.footer-bottom-inner{
  display:flex;justify-content:space-between;align-items:center;
  flex-wrap:wrap;gap:.8rem;
  padding-top:0;padding-bottom:0;
}
.footer-copy{font-size:.72rem;color:var(--text-muted)}
.footer-bottom-links{display:flex;align-items:center;gap:.6rem}
.footer-bottom-links a{font-size:.7rem;color:var(--text-muted);transition:color .3s}
.footer-bottom-links a:hover{color:var(--holo-violet)}
.footer-dot{width:3px;height:3px;border-radius:50%;background:var(--border-light);flex-shrink:0}

/* ---- Responsive ---- */
@media(max-width:1024px){
  .footer-container{grid-template-columns:1fr 1fr;gap:2rem}
  .footer-brand-col{grid-column:1/-1}
}
@media(max-width:640px){
  .footer-container{grid-template-columns:1fr;padding:2.5rem 1.2rem 2rem;gap:2rem}
  .footer-bottom-inner{flex-direction:column;text-align:center}
  .footer-bottom-links{justify-content:center}
  .footer-social{justify-content:center}
  .footer-tagline{max-width:100%}
}
</style>

<!-- ===================== CLOSE BODY & HTML ===================== -->
</body>
</html>