<?php
// ------------------------------------
// CATEGORY + SUBCATEGORY PAGE
// ------------------------------------
require 'includes/db_connect.php';

$base_url = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? "https" : "http")
          . "://" . $_SERVER['HTTP_HOST'] . "/";

$slug    = $_GET['slug'] ?? '';
$subslug = $_GET['subslug'] ?? null;

// Fetch category
$stmt = $pdo->prepare("SELECT * FROM categories WHERE slug = ? LIMIT 1");
$stmt->execute([$slug]);
$category = $stmt->fetch();

if (!$category) {
    http_response_code(404);
    exit('Category not found');
}

$is_parent = $category['parent_id'] === null;
$filter_cat_ids = [$category['id']];
$subcategories = [];
$active_sub = null;

// Subcategories
if ($is_parent) {
    $stmt = $pdo->prepare("SELECT * FROM categories WHERE parent_id = ?");
    $stmt->execute([$category['id']]);
    $subcategories = $stmt->fetchAll();

    foreach ($subcategories as $sub) {
        $filter_cat_ids[] = $sub['id'];
        if ($subslug && $sub['slug'] === $subslug) {
            $active_sub = $sub;
            $filter_cat_ids = [$sub['id']];
        }
    }
}

$page_title = $category['name'] . " | MyShop";
$page_desc  = $category['description'] ?? '';

include 'includes/header.php';
?>

<div class="bg-light py-5 border-bottom mb-4">
    <div class="container">
        <h1 class="fw-bold"><?php echo htmlspecialchars($category['name']); ?></h1>
        <p class="text-muted"><?php echo htmlspecialchars($category['description']); ?></p>
    </div>
</div>

<!-- SUBCATEGORY FILTER -->
<?php if ($is_parent && $subcategories): ?>
<div class="container mb-4">
    <div class="d-flex flex-wrap gap-2">
        <a href="/category/<?php echo $category['slug']; ?>"
           class="btn <?php echo !$active_sub ? 'btn-dark' : 'btn-outline-dark'; ?> rounded-pill">
            All
        </a>

        <?php foreach ($subcategories as $sub): ?>
            <a href="/category/<?php echo $category['slug']; ?>/<?php echo $sub['slug']; ?>"
               class="btn <?php echo ($active_sub && $active_sub['id'] === $sub['id']) ? 'btn-dark' : 'btn-outline-dark'; ?> rounded-pill">
                <?php echo htmlspecialchars($sub['name']); ?>
            </a>
        <?php endforeach; ?>
    </div>
</div>
<?php endif; ?>

<!-- PRODUCTS -->
<div class="container pb-5">
    <div class="row g-4">
        <?php
        $ids = implode(',', array_map('intval', $filter_cat_ids));
        $stmt = $pdo->query("SELECT * FROM products WHERE category_id IN ($ids) ORDER BY created_at DESC");

        if ($stmt->rowCount()):
            while ($p = $stmt->fetch()):
                $img = $base_url . "assets/img/" . $p['image'];
        ?>
        <div class="col-md-4 col-sm-6">
            <div class="card h-100 shadow-sm border-0">
                <img src="<?php echo $img; ?>"
                     class="card-img-top"
                     alt="<?php echo htmlspecialchars($p['name']); ?>"
                     onerror="this.src='https://via.placeholder.com/400x300?text=Coming+Soon';">

                <div class="card-body d-flex flex-column">
                    <h5 class="fw-bold"><?php echo htmlspecialchars($p['name']); ?></h5>
                    <span class="fw-bold mb-3">
                        <?php echo number_format($p['price'], 0, ',', ' '); ?> XAF
                    </span>

                    <div class="mt-auto d-grid gap-2">
    <a href="<?php echo $base_url . 'product/' . $p['slug']; ?>"
       class="btn btn-dark rounded-pill">
        View Details
    </a>
                        <a href="/cart?action=add&id=<?php echo $p['id']; ?>"
                           class="btn btn-outline-dark rounded-pill">
                            Add to Cart
                        </a>
                    </div>
                </div>
            </div>
        </div>
        <?php endwhile; else: ?>
        <div class="col-12 text-center py-5">
            <p>No products found.</p>
        </div>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>