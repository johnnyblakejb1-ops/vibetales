<?php
require 'includes/db_connect.php';
 $page_title = "Contact Us";

// 1. IMPORT PHPMAILER LIBRARY
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

// Ensure this path matches where you uploaded the folder
require 'PHPMailer/src/Exception.php';
require 'PHPMailer/src/PHPMailer.php';
require 'PHPMailer/src/SMTP.php';

// 2. HANDLE FORM SUBMISSION
 $message_status = "";
 $msg_class = "";

if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $name = trim($_POST['name']);
    $email = trim($_POST['email']);
    $user_message = trim($_POST['message']);

    if (!empty($name) && !empty($user_message)) {
        
        $mail = new PHPMailer(true);

        try {
            // --- SMTP / API CONFIGURATION (FILL THIS IN) ---
            $mail->isSMTP(); 
            $mail->Host       = 'smtp.gmail.com';              // CHANGE: smtp.gmail.com
            $mail->SMTPAuth   = true;
            $mail->Username   = 'johnnyblakejb1@gmail.com';         // CHANGE: Your Gmail address
            $mail->Password   = 'sfcc nvjl lrwe goro'; // CHANGE: The App Password you generated
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS; 
            $mail->Port       = 587; // CHANGE: Port 587

            // --- EMAIL SETTINGS ---
            $mail->setFrom('johnnyblakejb1@gmail.com', 'MyShop');  // CHANGE: Your "From" email (usually same as username)
            $mail->addAddress('johnnyblakejb1@gmail.com', 'Owner'); // CHANGE: Where you want to receive emails (usually same)
            $mail->addReplyTo($email, $name);
            
            $mail->isHTML(true); // Set email format to HTML
            $mail->Subject = "New Enquiry from MyShop: $name";
            
            // Build the Email Body
            $mail->Body    = "
                <h3>New Message from Website</h3>
                <p><strong>Name:</strong> $name</p>
                <p><strong>Email:</strong> $email</p>
                <p><strong>Message:</strong></p>
                <p>$user_message</p>
            ";
            
            // Plain text version for clients that don't support HTML
            $mail->AltBody = "Name: $name\nEmail: $email\nMessage: $user_message";

            $mail->send();
            
            $message_status = "Thank you, $name! Your message has been sent successfully,Marie will reply you soon.";
            $msg_class = "alert-success";

        } catch (Exception $e) {
            // Error details (This is the part you were missing: the 'catch' block)
            $message_status = "Message could not be sent. Error: " . $mail->ErrorInfo; 
            $msg_class = "alert-danger";
        }

    } else {
        $message_status = "Please fill in all required fields.";
        $msg_class = "alert-warning";
    }
}

include 'includes/header.php';
?>

<div class="container py-5">
    <div class="row justify-content-center">
        <div class="col-lg-8">
            <h1 class="fw-bold mb-4 text-center">Get in Touch</h1>
            <p class="text-center text-muted mb-5">Have a question about a product or delivery? We are here to help.</p>
            
            <!-- ALERT BOX FOR SUCCESS/ERROR -->
            <?php if (!empty($message_status)): ?>
                <div class="alert <?php echo $msg_class; ?> text-center mb-4 shadow-sm">
                    <?php echo $message_status; ?>
                </div>
            <?php endif; ?>

            <div class="row g-4 mb-5">
                <div class="col-md-6">
                    <div class="card h-100 border-0 shadow-sm p-4 text-center bg-primary text-white">
                        <div class="mb-3"><i class="fas fa-phone fa-2x"></i></div>
                        <h5>Call Us</h5>
                        <p>+237 6 80 12 62 84</p>
                        <p class="small opacity-75">Available 8am - 8pm</p>
                    </div>
                </div>
                <div class="col-md-6">
                    <div class="card h-100 border-0 shadow-sm p-4 text-center" style="background-color: #25D366; color: white;">
                        <div class="mb-3"><i class="fab fa-whatsapp fa-2x"></i></div>
                        <h5>WhatsApp</h5>
                        <p>+237 6 80 12 62 84</p>
                        <p class="small opacity-75">Fastest response time</p>
                    </div>
                </div>
            </div>

            <!-- CONTACT FORM -->
            <div class="card border-0 shadow-lg">
                <div class="card-body p-5">
                    <h4 class="mb-4">Send us a Message</h4>
                    
                    <form method="post">
                        <div class="row">
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Your Name <span class="text-danger">*</span></label>
                                <input type="text" name="name" class="form-control" placeholder="John Doe" required>
                            </div>
                            <div class="col-md-6 mb-3">
                                <label class="form-label">Your Email <span class="text-danger">*</span></label>
                                <input type="email" name="email" class="form-control" placeholder="john@example.com" required>
                            </div>
                        </div>
                        
                        <div class="mb-3">
                            <label class="form-label">Message <span class="text-danger">*</span></label>
                            <textarea name="message" class="form-control" rows="5" placeholder="How can we help you?" required></textarea>
                        </div>

                        <button type="submit" class="btn btn-primary btn-lg w-100 rounded-pill">Send Message</button>
                    </form>
                </div>
            </div>

        </div>
    </div>
</div>

<?php include 'includes/footer.php'; ?>