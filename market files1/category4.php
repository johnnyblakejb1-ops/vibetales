<?php
require 'includes/db_connect.php';

 $slug = $_GET['slug'] ?? '';

// 1. Fetch the Current Category Data
 $sql = "SELECT * FROM categories WHERE slug = ?";
 $stmt = $pdo->prepare($sql);
 $stmt->execute([$slug]);
 $category = $stmt->fetch();

if (!$category) {
    echo "<div class='container py-5 text-center'><h1>Category Not Found</h1><a href='index.php' class='btn btn-primary'>Go Home</a></div>";
    include 'includes/footer.php';
    exit;
}

// 2. Determine if it's a Parent or Child Category
 $is_parent = ($category['parent_id'] === NULL);

 $page_title = $category['name'] . " | MyShop";
 $page_desc = $category['description'] ?? "Shop our collection of " . $category['name'];

// 3. Setup Filtering Logic
 $subcategories = [];
 $filter_cat_ids = [$category['id']]; 
 $active_sub_id = null;

if ($is_parent) {
    // Fetch Subcategories for the Navigation
    $sub_stmt = $pdo->prepare("SELECT * FROM categories WHERE parent_id = ?");
    $sub_stmt->execute([$category['id']]);
    $subcategories = $sub_stmt->fetchAll();
    
    // Collect all IDs
    foreach ($subcategories as $sub) {
        $filter_cat_ids[] = $sub['id'];
    }
    
    // If user clicked a subcategory filter
    if (isset($_GET['sub'])) {
        $filter_cat_ids = [$_GET['sub']];
        $active_sub_id = $_GET['sub'];
    }

} else {
    // If it's a subcategory
    $filter_cat_ids = [$category['id']];
    // Fetch Parent data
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
                <li class="breadcrumb-item"><a href="index.php">Home</a></li>
                <?php if (!$is_parent): ?>
                    <li class="breadcrumb-item"><a href="category.php?slug=<?php echo $parent_cat['slug']; ?>"><?php echo htmlspecialchars($parent_cat['name']); ?></a></li>
                <?php endif; ?>
                <li class="breadcrumb-item active"><?php echo htmlspecialchars($category['name']); ?></li>
            </ol>
        </nav>
        
        <div class="row align-items-center">
            <div class="col-md-8">
                <h1 class="display-5 fw-bold text-primary"><?php echo htmlspecialchars($category['name']); ?></h1>
                <p class="lead text-muted"><?php echo htmlspecialchars($category['description']); ?></p>
            </div>
            <div class="col-md-4 text-md-end">
                <span class="badge bg-primary p-2 fs-6 rounded-pill">
                    <i class="fas fa-box me-1"></i> 
                    <?php 
                        $count_stmt = $pdo->prepare("SELECT COUNT(*) FROM products WHERE category_id IN (" . implode(',', $filter_cat_ids) . ")");
                        $count_stmt->execute();
                        echo $count_stmt->fetchColumn() . " Items";
                    ?>
                </span>
            </div>
        </div>
    </div>
</div>

<!-- SUBCATEGORY FILTERS -->
<?php if ($is_parent && !empty($subcategories)): ?>
<div class="container mb-4">
    <div class="d-flex flex-wrap gap-2 justify-content-center justify-content-md-start" style="overflow-x: auto; padding-bottom: 10px;">
        <a href="category.php?slug=<?php echo $category['slug']; ?>" 
           class="btn <?php echo $active_sub_id === null ? 'btn-primary' : 'btn-outline-primary'; ?> rounded-pill">
            All <?php echo htmlspecialchars($category['name']); ?>
        </a>
        
        <?php foreach ($subcategories as $sub): ?>
            <a href="category.php?slug=<?php echo $category['slug']; ?>&sub=<?php echo $sub['id']; ?>" 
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
        $ids_string = implode(',', $filter_cat_ids);
        $prod_sql = "SELECT * FROM products WHERE category_id IN ($ids_string) ORDER BY created_at DESC";
        $prod_stmt = $pdo->query($prod_sql);
        
        if ($prod_stmt->rowCount() > 0):
            while ($row = $prod_stmt->fetch()):
        ?>
            <div class="col-md-4 col-sm-6">
                <div class="product-card h-100">
                    <img src="assets/img/<?php echo $row['image']; ?>" 
                         class="card-img-top" 
                         alt="<?php echo htmlspecialchars($row['name']); ?>"
                         onerror="this.src='https://via.placeholder.com/400x300?text=Coming+Soon';">
                    
                    <div class="card-body d-flex flex-column">
                        <?php 
                            $cat_stmt = $pdo->prepare("SELECT name FROM categories WHERE id = ?");
                            $cat_stmt->execute([$row['category_id']]);
                            $cat_name = $cat_stmt->fetchColumn();
                        ?>
                        <small class="text-muted text-uppercase fw-bold" style="font-size: 0.7rem;"><?php echo htmlspecialchars($cat_name); ?></small>
                        
                        <h5 class="card-title fw-bold mt-1"><?php echo htmlspecialchars($row['name']); ?></h5>
                        
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <span class="price-tag"><?php echo number_format($row['price'], 0, ',', ' '); ?> XAF</span>
                            </div>
                            <div class="d-grid gap-2">
                                <a href="product.php?id=<?php echo $product['id']; ?>" class="btn btn-dark">
                             
                                   
                                 <a href="product.php?id=<?php echo $product['id']; ?>">   View Details  </a>
                                                                                                                   

                                <a href="cart.php?action=add&id=<?php echo $row['id']; ?>" class="btn btn-primary rounded-pill">Add to Cart</a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        <?php 
            endwhile; 
        else:
        ?>
            <div class="col-12 text-center py-5">
                <i class="fas fa-box-open fa-3x text-muted mb-3"></i>
                <h5>No products found in this section yet.</h5>
                <p>We are updating our inventory. Check back soon!</p>
            </div>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>