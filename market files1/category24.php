<?php
require 'includes/db_connect.php';

$slug = $_GET['slug'] ?? '';

// 1. Fetch the Current Category
$stmt = $pdo->prepare("SELECT * FROM categories WHERE slug = ?");
$stmt->execute([$slug]);
$category = $stmt->fetch();

if (!$category) {
    echo "<div class='container py-5 text-center'>
            <h1>Category Not Found</h1>
            <a href='/' class='btn btn-primary rounded-pill'>Go Home</a>
          </div>";
    include 'includes/footer.php';
    exit;
}

$is_parent = ($category['parent_id'] === NULL);

$page_title = $category['name'] . " | MyShop";
$page_desc  = $category['description'] ?? "Shop our collection of " . $category['name'];

$subcategories = [];
$filter_cat_ids = [$category['id']];
$active_sub_id = null;

if ($is_parent) {
    $sub_stmt = $pdo->prepare("SELECT * FROM categories WHERE parent_id = ?");
    $sub_stmt->execute([$category['id']]);
    $subcategories = $sub_stmt->fetchAll();

    foreach ($subcategories as $sub) {
        $filter_cat_ids[] = $sub['id'];
    }

    if (isset($_GET['sub'])) {
        $filter_cat_ids = [(int)$_GET['sub']];
        $active_sub_id = (int)$_GET['sub'];
    }
} else {
    $parent_stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
    $parent_stmt->execute([$category['parent_id']]);
    $parent_cat = $parent_stmt->fetch();
}

include 'includes/header.php';
?>

<!-- CATEGORY HERO -->
<div class="bg-light py-5 mb-4 border-bottom">
    <div class="container">
        <nav aria-label="breadcrumb">
            <ol class="breadcrumb mb-2">
                <li class="breadcrumb-item">
                    <a href="/">Home</a>
                </li>

                <?php if (!$is_parent): ?>
                    <li class="breadcrumb-item">
                        <a href="/category/<?php echo urlencode($parent_cat['slug']); ?>">
                            <?php echo htmlspecialchars($parent_cat['name']); ?>
                        </a>
                    </li>
                <?php endif; ?>

                <li class="breadcrumb-item active">
                    <?php echo htmlspecialchars($category['name']); ?>
                </li>
            </ol>
        </nav>

        <h1 class="display-5 fw-bold text-primary">
            <?php echo htmlspecialchars($category['name']); ?>
        </h1>
        <p class="lead text-muted">
            <?php echo htmlspecialchars($category['description']); ?>
        </p>
    </div>
</div>

<!-- SUBCATEGORY FILTERS -->
<?php if ($is_parent && !empty($subcategories)): ?>
<div class="container mb-4">
    <div class="d-flex flex-wrap gap-2">
        <a href="/category/<?php echo urlencode($category['slug']); ?>"
           class="btn <?php echo $active_sub_id === null ? 'btn-primary' : 'btn-outline-primary'; ?> rounded-pill">
            All <?php echo htmlspecialchars($category['name']); ?>
        </a>

        <?php foreach ($subcategories as $sub): ?>
            <a href="/category/<?php echo urlencode($category['slug']); ?>?sub=<?php echo $sub['id']; ?>"
               class="btn <?php echo $active_sub_id == $sub['id'] ? 'btn-primary' : 'btn-outline-primary'; ?> rounded-pill">
                <?php echo htmlspecialchars($sub['name']); ?>
            </a>
        <?php endforeach; ?>
    </div>
</div>
<?php endif; ?>

<!-- PRODUCT GRID -->
<div class="container pb-5">
    <div class="row g-4">
        <?php
        $ids_string = implode(',', array_map('intval', $filter_cat_ids));
        $prod_stmt = $pdo->query(
            "SELECT * FROM products 
             WHERE category_id IN ($ids_string) 
             ORDER BY created_at DESC"
        );

        if ($prod_stmt->rowCount() > 0):
            while ($row = $prod_stmt->fetch()):
        ?>
        <div class="col-md-4 col-sm-6">
            <div class="card h-100 shadow-sm border-0 product-card">
                <img src="assets/img/<?php echo $row['image']; ?>"
                     class="card-img-top"
                     alt="<?php echo htmlspecialchars($row['name']); ?>"
                     onerror="this.src='https://via.placeholder.com/400x300?text=Coming+Soon';">

                <div class="card-body d-flex flex-column">
                    <h5 class="card-title fw-bold">
                        <?php echo htmlspecialchars($row['name']); ?>
                    </h5>

                    <span class="text-primary fw-bold mb-3">
                        <?php echo number_format($row['price'], 0, ',', ' '); ?> XAF
                    </span>

                    <div class="mt-auto d-grid gap-2">
                        <!-- Product slug conversion comes NEXT -->
                        <a href="product.php?id=<?php echo $row['id']; ?>"
                           class="btn btn-dark rounded-pill">
                            View Details
                        </a>

                        <a href="cart.php?action=add&id=<?php echo $row['id']; ?>"
                           class="btn btn-primary rounded-pill">
                            Add to Cart
                        </a>
                    </div>
                </div>
            </div>
        </div>
        <?php endwhile; else: ?>
        <div class="col-12 text-center py-5">
            <h5>No products found.</h5>
            <p>We are updating our inventory. Check back soon!</p>
        </div>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>