<?php
require '../includes/db_connect.php';

 $id = $_GET['id'] ?? null;
 $message = "";

if ($id) {
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch();
}

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = $_POST['name'];
    $slug = $_POST['slug'];
    $description = $_POST['description'];
    $price = $_POST['price'];
    $stock = $_POST['stock'];
    $category_id = $_POST['category_id']; // Updated category
    $id = $_POST['id']; 
    
    $image = $product['image']; 
    if (!empty($_FILES['image']['name'])) {
        $image = $_FILES['image']['name'];
        $target_dir = "../assets/img/";
        $target_file = $target_dir . basename($image);
        move_uploaded_file($_FILES['image']['tmp_name'], $target_file);
    }

    $sql = "UPDATE products 
            SET name = ?, slug = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ? 
            WHERE id = ?";
    
    $stmt = $pdo->prepare($sql);
    $stmt->execute([$name, $slug, $description, $price, $stock, $image, $category_id, $id]);

    $message = "<div class='alert alert-success'>Product updated successfully!</div>";
    
    // Refresh data
    $stmt = $pdo->prepare("SELECT * FROM products WHERE id = ?");
    $stmt->execute([$id]);
    $product = $stmt->fetch();
}

// 2. Organize Categories for Dropdown (Same Algorithm as Add)
 $all_cats = $pdo->query("SELECT * FROM categories ORDER BY parent_id, name")->fetchAll();
 $parents = [];
 $children = [];

foreach ($all_cats as $c) {
    if ($c['parent_id'] === NULL) {
        $parents[$c['id']] = $c;
        $children[$c['id']] = [];
    } else {
        $children[$c['parent_id']][] = $c;
    }
}
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Edit Product - Admin</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-light">

<div class="container mt-5">
    <div class="row justify-content-center">
        <div class="col-md-8">
            <div class="card shadow">
                <div class="card-header bg-primary text-white">
                    <h4 class="mb-0">Edit Product</h4>
                </div>
                <div class="card-body">
                    <?php echo $message; ?>
                    
                    <form action="" method="post" enctype="multipart/form-data">
                        <input type="hidden" name="id" value="<?php echo $product['id']; ?>">

                        <div class="mb-3">
                            <label class="form-label">Product Name</label>
                            <input type="text" name="name" class="form-control" value="<?php echo htmlspecialchars($product['name']); ?>" required>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Slug (URL friendly)</label>
                            <input type="text" name="slug" class="form-control" value="<?php echo htmlspecialchars($product['slug']); ?>" required>
                        </div>

                        <!-- UPDATED CATEGORY DROPDOWN -->
                        <div class="mb-3">
                            <label class="form-label">Category</label>
                            <select name="category_id" class="form-select" required>
                                <option value="">Select Category...</option>
                                <?php foreach ($parents as $pid => $p): ?>
                                    <optgroup label="<?php echo htmlspecialchars($p['name']); ?>">
                                        <option value="<?php echo $pid; ?>" <?php echo $product['category_id'] == $pid ? 'selected' : ''; ?>>
                                            - All <?php echo htmlspecialchars($p['name']); ?> -
                                        </option>
                                        <?php if (isset($children[$pid])): ?>
                                            <?php foreach ($children[$pid] as $c): ?>
                                                <option value="<?php echo $c['id']; ?>" <?php echo $product['category_id'] == $c['id'] ? 'selected' : ''; ?>>
                                                    <?php echo htmlspecialchars($c['name']); ?>
                                                </option>
                                            <?php endforeach; ?>
                                        <?php endif; ?>
                                    </optgroup>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Price (XAF)</label>
                                <input type="number" name="price" class="form-control" value="<?php echo $product['price']; ?>" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Stock Qty</label>
                                <input type="number" name="stock" class="form-control" value="<?php echo $product['stock']; ?>">
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Description</label>
                            <textarea name="description" class="form-control" rows="4"><?php echo htmlspecialchars($product['description']); ?></textarea>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Product Image</label>
                            <input type="file" name="image" class="form-control">
                            <small class="text-muted">Leave blank to keep current image: <strong><?php echo $product['image']; ?></strong></small>
                        </div>

                        <button type="submit" class="btn btn-primary w-100">Update Product</button>
                    </form>
                </div>
                <div class="card-footer text-center">
                    <a href="index.php">Back to Dashboard</a>
                </div>
            </div>
        </div>
    </div>
</div>

</body>
</html>