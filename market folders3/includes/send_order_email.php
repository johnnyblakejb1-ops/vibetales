<?php
// 1. TURN ON ERROR REPORTING (To see real errors instead of 500)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// 2. LOAD THE LIBRARY FILES (Using __DIR__ ensures it works from any file)
// Ensure you have uploaded the PHPMailer folder to 'includes/PHPMailer/'
require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

// 3. USE NAMESPACES
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

// --- EMAIL NOTIFICATION ENGINE ---
function sendOrderNotification($order_id, $customer_name, $total) {
    
    // Create a new instance
    $mail = new PHPMailer(true);
    
    try {
        // --- 1. SMTP CONFIGURATION ---
        $mail->isSMTP(); 
        $mail->Host       = 'smtp.gmail.com';       
        $mail->SMTPAuth   = true;
        $mail->Username   = 'johnnyblakejb1@gmail.com'; // Your Gmail
        $mail->Password   = 'sfcc nvjl lrwe goro'; // <--- PUT YOUR APP PASSWORD HERE
        $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; 
        $mail->Port       = 587;

        // --- 2. RECIPIENTS ---
        $mail->setFrom('johnnyblakejb1@gmail.com', 'MyShop'); 
        $mail->addAddress('johnnyblakejb1@gmail.com', 'Store Owner'); // Where to send the alert
        $mail->addReplyTo('johnnyblakejb1@gmail.com', 'Store Owner');
        // --- 3. CONTENT ---
        $mail->isHTML(true);
        $mail->Subject = "New Order Received: #$order_id";
        
        // --- UPDATE YOUR WEBSITE URL BELOW ---
        $admin_link = "https://cameroononlinesales.is-great.net/admin/index.php"; 
        
        $mail->Body    = "
            <div style='font-family: Arial, sans-serif; max-width: 600px; margin: auto;'>
                <h3 style='color: #0d6efd;'>New Order Received!</h3>
                <p>A new order has been placed on your store.</p>
                
                <!-- Order Details Table -->
                <table style='width: 100%; border-collapse: collapse; border: 1px solid #ddd; margin-top: 10px;'>
                    <tr>
                        <td style='padding: 10px; border-bottom: 1px solid #eee;'><strong>Order ID:</strong> #$order_id</td>
                        <td style='padding: 10px; border-bottom: 1px solid #eee;'><strong>Customer:</strong> $customer_name</td>
                    </tr>
                    <tr>
                        <td colspan='2' style='padding: 10px;'><strong>Total Paid:</strong> " . number_format($total, 0, ',', ' ') . " XAF</td>
                    </tr>
                </table>

                <!-- THE NEW BUTTON LINK -->
                <div style='text-align: center; margin-top: 25px; padding: 20px; background-color: #f8f9fa; border-radius: 8px;'>
                    <p>Click the button below to view full details in your Admin Panel:</p>
                    <a href='$admin_link' style='background-color: #0d6efd; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; font-size: 16px; display: inline-block;'>
                        View Order in Admin Panel
                    </a>
                </div>
                
                <p style='margin-top: 20px; font-size: 0.9em; color: #666;'>If the button doesn't work, copy and paste this link into your browser:<br>
                <a href='$admin_link' style='color: #0d6efd;'>$admin_link</a></p>
            </div>
            ";
        
        $mail->AltBody = "New Order #$order_id received from $customer_name. Total: " . number_format($total, 0, ',', ' ') . " XAF. View here: $admin_link";
      

        $mail->send();
        return true;

    } catch (Exception $e) {
        // Return error message so cart.php can handle it
        return "Mailer Error: " . $mail->ErrorInfo;
    }
}
?>