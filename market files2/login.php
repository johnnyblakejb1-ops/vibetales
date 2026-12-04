<?php
session_start();
require 'includes/db_connect.php';
 $page_title = "Login";
include 'includes/header.php';

 $msg = "";
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $email = $_POST['email'];
    $password = $_POST['password'];

    $stmt = $pdo->prepare("SELECT * FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password'])) {
        $_SESSION['customer_logged_in'] = true;
        $_SESSION['customer_id'] = $user['id'];
        $_SESSION['customer_name'] = $user['name'];
        
        // Redirect to Cart if they came from checkout
        header("Location: cart.php");
        exit;
    } else {
        $msg = "Invalid email or password.";
    }
}
?>

<div class="container py-5" style="max-width: 400px;">
    <div class="card shadow-lg p-4">
        <h3 class="text-center mb-4">Customer Login</h3>
        <?php if($msg): ?><div class="alert alert-danger"><?php echo $msg; ?></div><?php endif; ?>
        <form method="post">
            <div class="mb-3">
                <label>Email Address</label>
                <input type="email" name="email" class="form-control" required>
            </div>
            <div class="mb-3">
                <label>Password</label>
                <input type="password" name="password" class="form-control" required>
            </div>
            <button type="submit" class="btn btn-primary w-100">Login</button>
        </form>
        <div class="text-center mt-3">
            <a href="register.php">Don't have an account? Sign Up</a>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>