<?php
session_start();
require 'includes/db_connect.php';
 $page_title = "My Orders";
include 'includes/header.php';

// Security: Check if logged in
if (!isset($_SESSION['customer_logged_in'])) {
    header("Location: login.php");
    exit;
}

// Fetch User's Orders
 $stmt = $pdo->prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC");
 $stmt->execute([$_SESSION['customer_id']]);
 $orders = $stmt->fetchAll();
?>

<div class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <h2>My Order History</h2>
        <a href="logout.php" class="btn btn-outline-danger btn-sm">Logout</a>
    </div>

    <?php if (count($orders) > 0): ?>
        <div class="table-responsive">
            <table class="table table-bordered">
                <thead class="table-dark">
                    <tr>
                        <th>Order ID</th>
                        <th>Date</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    <?php foreach ($orders as $order): ?>
                    <tr>
                        <td>#<?php echo $order['id']; ?></td>
                        <td><?php echo date('M d, Y', strtotime($order['created_at'])); ?></td>
                        <td><?php echo number_format($order['total_amount'], 0, ',', ' '); ?> XAF</td>
                        <td><span class="badge bg-warning text-dark"><?php echo htmlspecialchars($order['order_status']); ?></span></td>
                        <td>
                            <!-- You can link to a details page later -->
                            <button class="btn btn-sm btn-secondary" disabled>View</button>
                        </td>
                    </tr>
                    <?php endforeach; ?>
                </tbody>
            </table>
        </div>
    <?php else: ?>
        <div class="alert alert-info">You haven't placed any orders yet. <a href="index.php">Start Shopping</a></div>
    <?php endif; ?>
</div>

<?php include 'includes/footer.php'; ?>