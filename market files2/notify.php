<?php
// ════════════════════════════════════════════════════
// CORS HEADERS (so Netlify HTML can talk to this)
// ════════════════════════════════════════════════════
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// ════════════════════════════════════════════════════
// YOUR PHPMAILER SETUP (same paths you already use)
// ════════════════════════════════════════════════════
ini_set('display_errors', 0);
error_reporting(0);

require __DIR__ . '/PHPMailer/src/Exception.php';
require __DIR__ . '/PHPMailer/src/PHPMailer.php';
require __DIR__ . '/PHPMailer/src/SMTP.php';

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;
use PHPMailer\PHPMailer\SMTP;

// ════════════════════════════════════════════════════
// SETTINGS — change only what you need
// ════════════════════════════════════════════════════
 $YOUR_EMAIL    = 'johnnyblakejb1@gmail.com';
 $APP_PASSWORD  = 'sfcc nvjl lrwe goro'; // <--- PUT YOUR APP PASSWORD HERE
 $SECRET_KEY    = 'mysecret2025'; // <--- to view dashboard
 $DATA_FILE     = __DIR__ . '/her_answer.json';

// ════════════════════════════════════════════════════
// DASHBOARD — visit: notify.php?key=mysecret2025
// ════════════════════════════════════════════════════
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    if (!isset($_GET['key']) || $_GET['key'] !== $SECRET_KEY) {
        http_response_code(404);
        echo "<h1>404 Not Found</h1>";
        exit;
    }

    // Reset button
    if (isset($_GET['reset'])) {
        if (file_exists($DATA_FILE)) unlink($DATA_FILE);
        header('Location: ' . strtok($_SERVER['REQUEST_URI'], '?') . '?key=' . urlencode($SECRET_KEY));
        exit;
    }

    $data = ['answered' => false];
    if (file_exists($DATA_FILE)) {
        $raw = file_get_contents($DATA_FILE);
        $data = json_decode($raw, true) ?: ['answered' => false];
    }

    if ($data['answered']) {
        $time_ago = time() - strtotime($data['timestamp_iso']);
        if ($time_ago < 60) $ago = $time_ago . " sec ago";
        elseif ($time_ago < 3600) $ago = floor($time_ago / 60) . " min ago";
        elseif ($time_ago < 86400) $ago = floor($time_ago / 3600) . " hrs ago";
        else $ago = floor($time_ago / 86400) . " days ago";

        echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Her Answer</title>
        <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,sans-serif;background:#0a0810;color:#f5e6d3;display:flex;align-items:center;justify-content:center;min-height:100vh;padding:2rem}.card{background:rgba(255,255,255,0.04);border:1px solid rgba(232,168,124,0.15);border-radius:20px;padding:2.5rem;max-width:420px;width:100%;text-align:center}.heart{font-size:3rem;margin-bottom:1rem;animation:pulse 2s infinite}@keyframes pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.15)}}.label{color:#8a7e72;font-size:.75rem;letter-spacing:.15em;text-transform:uppercase;margin-bottom:.4rem}.value{font-size:1.3rem;font-weight:700;color:#e8a87c;margin-bottom:1.2rem}.name-val{font-size:1.5rem;font-weight:700;color:#f5e6d3;margin-bottom:.3rem}.time{color:#8a7e72;font-size:.85rem;margin-top:.8rem}.reset{margin-top:1.5rem;padding:.5rem 1.2rem;background:transparent;border:1px solid rgba(255,255,255,0.1);color:#8a7e72;border-radius:30px;cursor:pointer;font-size:.75rem}.reset:hover{border-color:#d4736e;color:#d4736e}</style></head><body>
        <div class="card">
            <div class="heart">&#10084;&#65039;</div>
            <div class="label">Elle a répondu</div>
            <div class="name-val">' . htmlspecialchars($data['name']) . '</div>
            <div class="label">Son choix</div>
            <div class="value">' . htmlspecialchars($data['choice']) . '</div>
            <div class="time">' . $ago . ' &middot; ' . htmlspecialchars($data['timestamp']) . '</div>
            <a class="reset" href="?key=' . urlencode($SECRET_KEY) . '&reset=1">Effacer</a>
        </div></body></html>';
    } else {
        echo '<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Her Answer</title>
        <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:-apple-system,sans-serif;background:#0a0810;color:#f5e6d3;display:flex;align-items:center;justify-content:center;min-height:100vh}.card{background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.06);border-radius:20px;padding:2.5rem;max-width:380px;text-align:center}.icon{font-size:2.5rem;margin-bottom:1rem;opacity:.3}.msg{color:#8a7e72;font-size:1rem;line-height:1.6}</style></head><body>
        <div class="card"><div class="icon">&#9899;</div><div class="msg">Pas encore de réponse.<br>Patience.</div></div></body></html>';
    }
    exit;
}

// ════════════════════════════════════════════════════
// RECEIVE HER ANSWER → SAVE FILE + SEND EMAIL
// ════════════════════════════════════════════════════
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $name      = isset($_POST['name']) ? $_POST['name'] : 'Unknown';
    $choice    = isset($_POST['choice']) ? $_POST['choice'] : 'None';
    $timestamp = isset($_POST['timestamp']) ? $_POST['timestamp'] : date('d/m/Y H:i:s');
    $ip        = $_SERVER['REMOTE_ADDR'];

    // Save to file (dashboard backup)
    $data = [
        'answered'      => true,
        'name'          => $name,
        'choice'        => $choice,
        'timestamp'     => $timestamp,
        'timestamp_iso' => date('c'),
        'ip'            => $ip
    ];
    file_put_contents($DATA_FILE, json_encode($data, JSON_PRETTY_PRINT));

    // Send email using YOUR PHPMailer setup
    $email_sent = false;
    $email_error = '';

    if (!empty($APP_PASSWORD)) {
        try {
            $mail = new PHPMailer(true);

            // Your exact SMTP config
            $mail->isSMTP();
            $mail->Host       = 'smtp.gmail.com';
            $mail->SMTPAuth   = true;
            $mail->Username   = $YOUR_EMAIL;
            $mail->Password   = $APP_PASSWORD;
            $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
            $mail->Port       = 587;

            $mail->setFrom($YOUR_EMAIL, 'Her Answer');
            $mail->addAddress($YOUR_EMAIL, 'You');
            $mail->addReplyTo($YOUR_EMAIL, 'You');

            $mail->isHTML(true);
            $mail->Subject = "She answered - " . $name;

            $mail->Body = "
            <div style='font-family: Arial, sans-serif; max-width: 500px; margin: auto; padding: 20px;'>
                <div style='text-align: center; margin-bottom: 20px;'>
                    <span style='font-size: 40px;'>&#10084;&#65039;</span>
                    <h2 style='color: #e8a87c; margin-top: 10px;'>Elle a répondu</h2>
                </div>
                <table style='width: 100%; border-collapse: collapse; background: #f8f9fa; border-radius: 10px; overflow: hidden;'>
                    <tr>
                        <td style='padding: 14px; border-bottom: 1px solid #eee; color: #666;'><strong>Name</strong></td>
                        <td style='padding: 14px; border-bottom: 1px solid #eee; font-weight: bold;'>$name</td>
                    </tr>
                    <tr>
                        <td style='padding: 14px; border-bottom: 1px solid #eee; color: #666;'><strong>Her Choice</strong></td>
                        <td style='padding: 14px; border-bottom: 1px solid #eee; font-weight: bold; color: #e8a87c;'>$choice</td>
                    </tr>
                    <tr>
                        <td style='padding: 14px; border-bottom: 1px solid #eee; color: #666;'><strong>When</strong></td>
                        <td style='padding: 14px; border-bottom: 1px solid #eee;'>$timestamp</td>
                    </tr>
                    <tr>
                        <td style='padding: 14px; color: #666;'><strong>IP</strong></td>
                        <td style='padding: 14px;'>$ip</td>
                    </tr>
                </table>
                <div style='text-align: center; margin-top: 20px;'>
                    <a href='" . (isset($_SERVER['HTTPS']) ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . strtok($_SERVER['REQUEST_URI'], '?') . "?key=" . urlencode($SECRET_KEY) . "'
                       style='background: #e8a87c; color: #0a0810; padding: 12px 28px; text-decoration: none; border-radius: 30px; font-weight: bold; display: inline-block;'>
                        View Dashboard
                    </a>
                </div>
            </div>";

            $mail->AltBody = "She answered! Name: $name. Choice: $choice. When: $timestamp. IP: $ip";

            $mail->send();
            $email_sent = true;

        } catch (Exception $e) {
            $email_error = $mail->ErrorInfo;
        }
    }

    // Respond to the HTML page
    echo json_encode([
        'ok'          => true,
        'email_sent'  => $email_sent,
        'email_error' => $email_error
    ]);
    exit;
}

http_response_code(404);
echo "<h1>404 Not Found</h1>";