<?php
require 'includes/db_connect.php';
 $page_title = "Delivery Guide";
include 'includes/header.php';
?>

<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-lg-8">
            <h1 class="fw-bold mb-4">Delivery & Import Guide</h1>
            
            <div class="card shadow-sm mb-4 border-0">
                <div class="card-body p-4">
                    <h4 class="text-primary mb-3">1. How to Order</h4>
                    <p>Browse our catalog or request a specific item via our <a href="contact.php">Contact Page</a>. Add items to your cart and proceed to checkout.</p>
                </div>
            </div>

            <div class="card shadow-sm mb-4 border-0">
                <div class="card-body p-4">
                    <h4 class="text-primary mb-3">2. Payment Methods</h4>
                    <ul class="list-group list-group-flush">
                        <li class="list-group-item"><strong>MTN MoMo / Orange Money:</strong> Pay 70% upfront to confirm the order. Pay the remaining 30% upon delivery.</li>
                        <li class="list-group-item"><strong>Cash on Delivery:</strong> Available in major cities (Douala, Yaoundé, Bafoussam). A small deposit may be required for high-value items.</li>
                    </ul>
                </div>
            </div>

            <div class="card shadow-sm mb-4 border-0">
                <div class="card-body p-4">
                    <h4 class="text-primary mb-3">3. Delivery Timeline</h4>
                    <p><strong>In-stock items:</strong> Delivered within 24-48 hours.</p>
                    <p><strong>Imported on Demand:</strong> Takes 7-14 days depending on the origin country (USA, China, Europe). We provide tracking numbers.</p>
                </div>
            </div>

            <a href="index.php" class="btn btn-primary rounded-pill px-4">Back to Shop</a>
        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>