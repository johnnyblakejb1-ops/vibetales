<?php
require 'includes/db_connect.php';

// --- GENERATE XML CONTENT ---
 $xml = '<?xml version="1.0" encoding="UTF-8"?>';
 $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">';

// 1. Base URL
 $protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https://" : "http://";
 $domainName = $_SERVER['HTTP_HOST'];
 $base_url = $protocol . $domainName . "/";

// 2. Static Pages
 $pages = ['index.php', 'about-me.php', 'contact.php', 'guide.php'];
foreach ($pages as $page) {
    $xml .= "<url><loc>" . $base_url . $page . "</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>";
}

// 3. Categories
 $cat_stmt = $pdo->query("SELECT slug FROM categories WHERE parent_id IS NULL");
while ($cat = $cat_stmt->fetch()) {
    $xml .= "<url><loc>" . $base_url . "category/" . $cat['slug'] . "</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>";
}

// 4. Products
 $prod_stmt = $pdo->query("SELECT slug FROM products");
while ($prod = $prod_stmt->fetch()) {
    $xml .= "<url><loc>" . $base_url . "product/" . $prod['slug'] . "</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>";
}

 $xml .= '</urlset>';

// --- WRITE TO REAL FILE ---
// This creates a physical file named 'sitemap.xml' in your htdocs folder
file_put_contents(__DIR__ . '/sitemap.xml', $xml);

echo "Sitemap Generated Successfully!";
echo "<br><a href='sitemap.xml'>Click here to view it</a>";
?>