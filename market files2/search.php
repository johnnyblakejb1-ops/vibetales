<?php
require 'includes/db_connect.php';

 $query = $_GET['query'] ?? '';
 $page_title = "Search Results for: $query";
include 'includes/header.php';
?>

<div class="container py-5">
    <h1 class="fw-bold mb-4">Search Results</h1>
    
    <div class="alert alert-info">
        Showing results for: <strong>"<?php echo htmlspecialchars($query); ?>"</strong>
    </div>

    <div class="row g-4">
        <?php
        if (!empty($query)):
            
            // --- SMART SEARCH LOGIC ---
            // We JOIN the categories table so we can search by category name too
            $sql = "SELECT p.*, c.name as category_name 
                      FROM products p 
                      LEFT JOIN categories c ON p.category_id = c.id
                      WHERE p.name LIKE :term 
                         OR p.description LIKE :term 
                         OR c.name LIKE :term 
                      ORDER BY p.created_at DESC";
            $stmt = $pdo->prepare($sql);
            
            // Add wildcards % around term to match ANY word containing it (e.g., "Fashion" matches "Men's Fashion")
            $term = "%$query%";
            $stmt->execute(['term' => $term]);
            
            if ($stmt->rowCount() > 0):
                while ($row = $stmt->fetch()):
        ?>
            <div class="col-md-4 col-sm-6">
                <div class="product-card h-100">
                    <img src="assets/img/<?php echo $row['image']; ?>" 
                         class="card-img-top" 
                         alt="<?php echo htmlspecialchars($row['name']); ?>"
                         onerror="this.src='https://via.placeholder.com/400x300?text=No+Image';">
                    
                    <div class="card-body d-flex flex-column">
                        <!-- Show Category Name -->
                        <small class="text-muted text-uppercase fw-bold" style="font-size: 0.75rem;">
                            <?php echo htmlspecialchars($row['category_name'] ?? 'General'); ?>
                        </small>
                        
                        <h5 class="card-title fw-bold mt-1"><?php echo htmlspecialchars($row['name']); ?></h5>
                        
                        <div class="mt-auto">
                            <div class="d-flex justify-content-between align-items-center mb-3">
                                <span class="price-tag"><?php echo number_format($row['price'], 0, ',', ' '); ?> XAF</span>
                            </div>
                            <div class="d-grid gap-2">
                                <a href="product/<?php echo $row['slug']; ?>" class="btn btn-outline-primary rounded-pill">View Details</a>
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
                <p class="lead text-muted">No products found matching "<?php echo htmlspecialchars($query); ?>"</p>
                <p class="small text-muted mb-3">Try checking spelling or searching for a different keyword.</p>
                <a href="index.php" class="btn btn-primary">Back to Shop</a>
            </div>
        <?php endif; 
        else:
        ?>
            <div class="col-12 text-center py-5">
                <p class="lead text-muted">Please enter a keyword to search.</p>
                <a href="index.php" class="btn btn-primary">Back to Shop</a>
            </div>
        <?php endif; ?>
    </div>
</div>

<?php include 'includes/footer.php'; ?>