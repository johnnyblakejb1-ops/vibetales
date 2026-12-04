<?php
require '../includes/db_connect.php';

 $message = "";

// 1. Handle Form Submission
if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $name = $_POST['name'];
    $slug = $_POST['slug'];
    $description = $_POST['description'];
    $price = $_POST['price'];
    $stock = $_POST['stock'];
    $category_id = $_POST['category_id']; // Get selected category (could be parent or child)
    
    $image = $_FILES['image']['name'];
    $target_dir = "../assets/img/";
    $target_file = $target_dir . basename($image);

    if (!empty($name) && !empty($price)) {
        if (move_uploaded_file($_FILES['image']['tmp_name'], $target_file)) {
            $sql = "INSERT INTO products (name, slug, description, price, image, stock, category_id) 
                    VALUES (:name, :slug, :desc, :price, :img, :stock, :cat)";
            
            $stmt = $pdo->prepare($sql);
            $stmt->execute([
                ':name' => $name,
                ':slug' => $slug,
                ':desc' => $description,
                ':price' => $price,
                ':img' => $image,
                ':stock' => $stock,
                ':cat' => $category_id
            ]);
            $message = "<div class='alert alert-success'>Product '$name' added successfully!</div>";
        } else {
            $message = "<div class='alert alert-danger'>Failed to upload image.</div>";
        }
    } else {
        $message = "<div class='alert alert-warning'>Please fill in Name and Price.</div>";
    }
}

// 2. Organize Categories for Dropdown (Algorithm)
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
    <title>Add Product - Admin</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-light">

<div class="container mt-5">
    <div class="row justify-content-center">
        <div class="col-md-8">
            <div class="card shadow">
                <div class="card-header bg-dark text-white">
                    <h4 class="mb-0">Add New Product</h4>
                </div>
                <div class="card-body">
                    <?php echo $message; ?>
                    
                    <form action="" method="post" enctype="multipart/form-data">
                        <div class="mb-3">
                            <label class="form-label">Product Name</label>
                            <input type="text" name="name" class="form-control" required placeholder="e.g. Wireless Headphones">
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Slug (URL friendly)</label>
                            <input type="text" name="slug" class="form-control" required placeholder="e.g. wireless-headphones">
                        </div>

                        <!-- UPDATED CATEGORY DROPDOWN -->
                        <div class="mb-3">
                            <label class="form-label">Category</label>
                            <select name="category_id" class="form-select" required>
                                <option value="">Select Category...</option>
                                <?php foreach ($parents as $pid => $p): ?>
                                    <optgroup label="<?php echo htmlspecialchars($p['name']); ?>">
                                        <option value="<?php echo $pid; ?>">- All <?php echo htmlspecialchars($p['name']); ?> -</option>
                                        <?php if (isset($children[$pid])): ?>
                                            <?php foreach ($children[$pid] as $c): ?>
                                                <option value="<?php echo $c['id']; ?>"><?php echo htmlspecialchars($c['name']); ?></option>
                                            <?php endforeach; ?>
                                        <?php endif; ?>
                                    </optgroup>
                                <?php endforeach; ?>
                            </select>
                        </div>

                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Price (XAF)</label>
                                <input type="number" name="price" class="form-control" required placeholder="e.g. 25000">
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Stock Qty</label>
                                <input type="number" name="stock" class="form-control" value="10">
                            </div>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Description</label>
                            <textarea name="description" class="form-control" rows="4"></textarea>
                        </div>

                        <div class="mb-3">
                            <label class="form-label">Product Image</label>
                            <input type="file" name="image" class="form-control" required>
                        </div>

                        <button type="submit" class="btn btn-primary w-100">Save Product</button>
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