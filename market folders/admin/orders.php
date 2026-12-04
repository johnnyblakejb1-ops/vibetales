<?php
require '../includes/db_connect.php';
?>

<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>View Orders - Admin</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
</head>
<body>

<nav class="navbar navbar-dark bg-dark mb-4">
    <div class="container">
        <span class="navbar-brand mb-0 h1">Admin Dashboard</span>
        <div>
            <a href="index.php" class="btn btn-outline-light btn-sm me-2">Products</a>
            <a href="orders.php" class="btn btn-primary btn-sm">Orders</a>
            <a href="../index.php" class="btn btn-outline-light btn-sm">View Shop</a>
        </div>
    </div>
</nav>

<div class="container">
    <h3 class="mb-4">Customer Orders</h3>

    <div class="accordion" id="accordionOrders">
        <?php
        $sql = "SELECT * FROM orders ORDER BY created_at DESC";
        $stmt = $pdo->query($sql);

        while ($order = $stmt->fetch()):
            // Get items for this specific order
            $item_stmt = $pdo->prepare("SELECT oi.*, p.name 
                                        FROM order_items oi 
                                        JOIN products p ON oi.product_id = p.id 
                                        WHERE oi.order_id = ?");
            $item_stmt->execute([$order['id']]);
            $items = $item_stmt->fetchAll();
        ?>
        
        <div class="accordion-item">
            <h2 class="accordion-header" id="heading<?php echo $order['id']; ?>">
                <button class="accordion-button <?php echo ($order['id'] == $stmt->fetchColumn()) ? '' : 'collapsed'; ?>" type="button" data-bs-toggle="collapse" data-bs-target="#collapse<?php echo $order['id']; ?>">
                    <strong>Order #<?php echo $order['id']; ?></strong> 
                    - <?php echo htmlspecialchars($order['customer_name']); ?> 
                    (<?php echo number_format($order['total_amount'], 0, ',', ' '); ?> XAF)
                    <span class="badge bg-secondary ms-2"><?php echo $order['order_status']; ?></span>
                </button>
            </h2>
            <div id="collapse<?php echo $order['id']; ?>" class="accordion-collapse collapse" data-bs-parent="#accordionOrders">
                <div class="accordion-body">
                    <p><strong>Phone:</strong> <?php echo htmlspecialchars($order['customer_phone']); ?></p>
                    <p><strong>Date:</strong> <?php echo $order['created_at']; ?></p>
                    <hr>
                    <h5>Items:</h5>
                    <ul class="list-group mb-3">
                        <?php foreach ($items as $item): ?>
                        <li class="list-group-item d-flex justify-content-between align-items-center">
                            <?php echo htmlspecialchars($item['name']); ?>
                            <span>
                                <?php echo $item['quantity']; ?> x <?php echo number_format($item['price'], 0, ',', ' '); ?> XAF
                            </span>
                        </li>
                        <?php endforeach; ?>
                    </ul>
                    
                    <form method="post" action="update_status.php">
                        <input type="hidden" name="order_id" value="<?php echo $order['id']; ?>">
                        <div class="input-group">
                            <select name="status" class="form-select">
                                <option value="Pending" <?php echo $order['order_status'] == 'Pending' ? 'selected' : ''; ?>>Pending</option>
                                <option value="Processing" <?php echo $order['order_status'] == 'Processing' ? 'selected' : ''; ?>>Processing</option>
                                <option value="Shipped" <?php echo $order['order_status'] == 'Shipped' ? 'selected' : ''; ?>>Shipped</option>
                                <option value="Completed" <?php echo $order['order_status'] == 'Completed' ? 'selected' : ''; ?>>Completed</option>
                            </select>
                            <button type="submit" class="btn btn-success">Update Status</button>
                        </div>
                    </form>
                </div>
            </div>
        </div>

        <?php endwhile; ?>
        
        <?php if ($stmt->rowCount() == 0): ?>
            <p class="text-center text-muted">No orders found yet.</p>
        <?php endif; ?>
    </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>
</body>
</html>