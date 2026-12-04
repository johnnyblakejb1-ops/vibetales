<?php
require 'includes/db_connect.php';

/* -----------------------------
   1. HANDLE CATEGORY + SUBCATEGORY SLUGS
------------------------------ */
 $slug = $_GET['slug'] ?? '';
 $subslug = $_GET['subslug'] ?? null;

// Fetch main category
 $stmt = $pdo->prepare("SELECT * FROM categories WHERE slug = ? LIMIT 1");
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

// Check if it's a parent category
 $is_parent = ($category['parent_id'] === NULL);

// Fetch subcategories
 $subcategories = [];
 $active_sub = null;
 $filter_cat_ids = [$category['id']];

if ($is_parent) {
    $sub_stmt = $pdo->prepare("SELECT * FROM categories WHERE parent_id = ?");
    $sub_stmt->execute([$category['id']]);
    $subcategories = $sub_stmt->fetchAll();

    foreach ($subcategories as $sub) {
        $filter_cat_ids[] = $sub['id'];
    }

    // If subslug exists, get subcategory
    if ($subslug) {
        foreach ($subcategories as $sub) {
            if ($sub['slug'] === $subslug) {
                $active_sub = $sub;
                $filter_cat_ids = [$sub['id']];
                break;
            }
        }
    }
} else {
    // If this is a subcategory, get parent info
    $parent_stmt = $pdo->prepare("SELECT * FROM categories WHERE id = ?");
    $parent_stmt->execute([$category['parent_id']]);
    $parent_cat = $parent_stmt->fetch();
}

 $page_title = $category['name'] . " | MyShop";
 $page_desc  = $category['description'] ?? "Shop our collection of " . $category['name'];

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

        <!-- CHANGED: Removed 'display-5' and 'text-primary' to match first snippet style -->
        <h1 class="fw-bold">
            <?php echo htmlspecialchars($category['name']); ?>
        </h1>
        <!-- CHANGED: Removed 'lead' to match first snippet style -->
        <p class="text-muted">
            <?php echo htmlspecialchars($category['description']); ?>
        </p>
    </div>
</div>

<!-- SUBCATEGORY FILTERS -->
<?php if ($is_parent && !empty($subcategories)): ?>
<div class="container mb-4">
    <div class="d-flex flex-wrap gap-2">
        <!-- CHANGED: btn-primary to btn-dark -->
        <a href="/category/<?php echo urlencode($category['slug']); ?>"
           class="btn <?php echo $active_sub === null ? 'btn-dark' : 'btn-outline-dark'; ?> rounded-pill">
            All <?php echo htmlspecialchars($category['name']); ?>
        </a>

        <?php foreach ($subcategories as $sub): ?>
            <!-- CHANGED: btn-primary to btn-dark -->
            <a href="/category/<?php echo urlencode($category['slug']); ?>/<?php echo urlencode($sub['slug']); ?>"
               class="btn <?php echo $active_sub && $active_sub['id'] == $sub['id'] ? 'btn-dark' : 'btn-outline-dark'; ?> rounded-pill">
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

                    <!-- CHANGED: text-primary removed -->
                    <span class="fw-bold mb-3">
                        <?php echo number_format($row['price'], 0, ',', ' '); ?> XAF
                    </span>

                    <div class="mt-auto d-grid gap-2">
                        <a href="/product/<?php echo urlencode($row['slug']); ?>"
                           class="btn btn-dark rounded-pill">
                            View Details
                        </a>

                         <!-- FIXED: Changed $p['id'] to $row['id'] to match the loop variable -->
                         <a href="/cart?action=add&id=<?php echo $row['id']; ?>"
                           class="btn btn-outline-dark rounded-pill">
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