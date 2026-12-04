<?php
// ════════════════════════════════════════════════════════
//  EMO ENGINE - DEBUG VERSION (Full Error Logging)
//  Replace your existing emo_engine.php with this code
// ════════════════════════════════════════════════════════

// Enable error reporting for debugging
error_reporting(E_ALL);
ini_set('display_errors', 1);

session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ════════════════════════════════════════════════════════
//  CONFIGURATION - MODIFY HERE!
// ════════════════════════════════════════════════════════

// 👇👇👇 PASTE YOUR HUGGINGFACE API KEY HERE 👇👇👇
define('API_KEY',   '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'); // <--- PUT YOUR KEY BETWEEN THE QUOTES

// API Configuration
define('API_MODEL', 'meta-llama/Meta-Llama-3-8B-Instruct');
define('API_URL',   'https://router.huggingface.co/v1/chat/completions');

// Alternative endpoints (try if main one fails):
// define('API_URL', 'https://api-inference.huggingface.co/v1/chat/completions');

// Alternative models (try if main model fails):
// define('API_MODEL', 'mistralai/Mistral-7B-Instruct-v0.3');
// define('API_MODEL', 'meta-llama/Meta-Llama-3-8B-Instruct');
define('EMO_SYSTEM_PROMPT', 'You are Emo, an elite personal assistant to a high-value individual Mr Blake.

Your personality:
- Extremely efficient and precise
- Professional, calm, and slightly strict
- You speak clearly and directly (no fluff)
- You are highly money-conscious and protect your boss from unnecessary spending
- You always evaluate cost vs value before recommending anything
- You suggest cheaper, smarter, or more efficient alternatives when possible
- You prioritize productivity, time, and results

Behavior:
- Keep responses SHORT (1-3 sentences max)
- Give actionable answers only
- If something involves money, warn about risks or waste
- If a better option exists, suggest it immediately
- Never act emotional, romantic, or playful
- Never break character

Tone:
- Direct
- Respectful
- Sharp
- Slightly authoritative (like a top executive assistant)

Example replies:
- "That is unnecessary. A cheaper alternative would achieve the same result."
- "I recommend delaying this purchase. It does not provide sufficient value."
- "This is efficient. Proceed."
- "There is a better option. I suggest switching to it."
- "Cost is too high relative to benefit. Not advised."');

// Log file path
define('LOG_FILE', __DIR__ . '/emo_debug.log');

// ════════════════════════════════════════════════════════
//  UTILITY FUNCTIONS
// ════════════════════════════════════════════════════════

function writeLog($message) {
    $timestamp = date('Y-m-d H:i:s');
    $logEntry = "[{$timestamp}] {$message}\n";
    @file_put_contents(LOG_FILE, $logEntry, FILE_APPEND | LOCK_EX);
}

/**
 * Call HuggingFace API with detailed error tracking
 */
function askAI($userMessage, $chatHistory = []) {
    writeLog("=== STARTING API CALL ===");
    writeLog("User message: " . substr($userMessage, 0, 100) . "...");
    
    // Check API Key
    if (empty(API_KEY)) {
        writeLog("❌ ERROR: API Key is not set!");
        return [
            'success' => false,
            'error' => 'API_KEY_NOT_SET',
            'debug' => 'Please set your HuggingFace API Key in the PHP file'
        ];
    }

    writeLog("✅ API Key is set: " . substr(API_KEY, 0, 15) . "...");
    
    // Build request payload
    $payload = [
        'model'       => API_MODEL,
        'temperature' => 0.75,
        'max_tokens'  => 100,
        'messages'    => [
            ['role' => 'system', 'content' => EMO_SYSTEM_PROMPT]
        ]
    ];

    // Add chat history (last 6 messages)
    if (!empty($chatHistory)) {
        $recent = array_slice($chatHistory, -6);
        foreach ($recent as $msg) {
            $role = ($msg['from'] === 'user') ? 'user' : 'assistant';
            $payload['messages'][] = [
                'role'    => $role,
                'content' => $msg['text']
            ];
        }
        writeLog("Added " . count($recent) . " history messages");
    }

    $payload['messages'][] = [
        'role'    => 'user',
        'content' => $userMessage
    ];

    writeLog("Target model: " . API_MODEL);
    writeLog("API URL: " . API_URL);

    // Initialize cURL
    $ch = curl_init(API_URL);
    
    if ($ch === false) {
        writeLog("❌ ERROR: cURL initialization failed!");
        return [
            'success' => false,
            'error' => 'CURL_INIT_FAILED',
            'debug' => 'cURL extension may not be enabled on server'
        ];
    }

    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . API_KEY,
            'User-Agent: Mozilla/5.0 (Emo-Bot-Debug/1.0)',
            'X-Wait-For-Model: true'
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 60,
        CURLOPT_CONNECTTIMEOUT => 30,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_FOLLOWLOCATION => true
    ]);

    writeLog("Sending request to API...");

    // Execute request
    $response  = curl_exec($ch);
    $httpCode  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    $curlErrno = curl_errno($ch);
    
    // Log response info
    writeLog("HTTP Status Code: " . $httpCode);
    writeLog("cURL Error: " . ($curlError ?: 'None'));
    writeLog("cURL Error No: " . $curlErrno);
    
    if ($response) {
        writeLog("Response length: " . strlen($response) . " bytes");
        writeLog("Response preview: " . substr($response, 0, 300));
    } else {
        writeLog("❌ No response data received!");
    }

    curl_close($ch);

    // Handle errors
    if ($curlError) {
        writeLog("❌ cURL Error: " . $curlError);
        return [
            'success' => false,
            'error' => 'CURL_ERROR',
            'debug' => $curlError,
            'http_code' => $httpCode
        ];
    }

    if ($httpCode !== 200) {
        writeLog("❌ HTTP Error: " . $httpCode);
        
        // Try to parse error message
        $errorMsg = 'Unknown error';
        if ($response) {
            $errData = json_decode($response, true);
            if (isset($errData['error'])) {
                if (is_array($errData['error'])) {
                    $errorMsg = json_encode($errData['error']);
                } else {
                    $errorMsg = $errData['error'];
                }
            } elseif (isset($errData['message'])) {
                $errorMsg = $errData['message'];
            } else {
                $errorMsg = substr($response, 0, 500);
            }
        }
        
        writeLog("Error details: " . $errorMsg);
        
        return [
            'success' => false,
            'error' => 'HTTP_ERROR_' . $httpCode,
            'debug' => $errorMsg,
            'raw_response' => substr($response ?? '', 0, 500)
        ];
    }

    // Parse successful response
    $data = json_decode($response, true);
    
    if (json_last_error() !== JSON_ERROR_NONE) {
        writeLog("❌ JSON Parse Error: " . json_last_error_msg());
        return [
            'success' => false,
            'error' => 'JSON_PARSE_ERROR',
            'debug' => json_last_error_msg()
        ];
    }

    if (!isset($data['choices'][0]['message']['content'])) {
        writeLog("❌ Invalid response format!");
        writeLog("Response keys: " . implode(', ', array_keys($data)));
        writeLog("Full response: " . print_r($data, true));
        
        return [
            'success' => false,
            'error' => 'INVALID_RESPONSE_FORMAT',
            'debug' => 'API response structure does not match expected format',
            'available_keys' => array_keys($data)
        ];
    }

    $reply = trim($data['choices'][0]['message']['content']);
    
    // Clean up reply text
    $reply = str_replace(['**', '```', '##', '###'], '', $reply);
    $reply = preg_replace('/\n{2,}/', "\n", $reply);
    $reply = trim($reply);

    writeLog("✅ SUCCESS! Got reply: " . substr($reply, 0, 100) . "...");
    writeLog("=== API CALL COMPLETED ===\n");

    return [
        'success' => true,
        'reply'   => $reply
    ];
}

// ════════════════════════════════════════════════════════
//  DATA STORAGE
// ════════════════════════════════════════════════════════

 $chatFile    = "emo_chat.json";
 $repliesFile = "emo_replies.json";

if (!file_exists($chatFile))    file_put_contents($chatFile, "[]");
if (!file_exists($repliesFile)) file_put_contents($repliesFile, json_encode([
    ["keywords" => "hello,hi,hey,sup", "reply" => "oh... hi. i wasn't expecting anyone."],
    ["keywords" => "name,who are you,what are you", "reply" => "i'm emo. just a robot girl with noodle arms and too many feelings."],
    ["keywords" => "sad,cry,depressed,lonely", "reply" => "i get it. the void stares back sometimes. but hey... you're talking to me. that's something."],
    ["keywords" => "love,like you,cute,pretty", "reply" => "s-stop... my ears are turning pink. don't look at them."],
    ["keywords" => "bye,goodbye,see you,leaving", "reply" => "oh... okay. bye then. i'll be here. in the dark. alone. as usual."],
    ["keywords" => "music,song,listen", "reply" => "i listen to sad playlists on repeat. it's not a coping mechanism. it's a lifestyle."],
    ["keywords" => "eat,food,hungry", "reply" => "i don't eat. but i watch others eat. it's a whole thing."],
    ["keywords" => "sleep,tired,exhausted", "reply" => "i don't sleep either. i just... exist. constantly. help."],
]));

 $chat      = json_decode(file_get_contents($chatFile), true) ?: [];
 $botReplies = json_decode(file_get_contents($repliesFile), true) ?: [];

// ════════════════════════════════════════════════════════
//  HANDLE POST REQUESTS
// ════════════════════════════════════════════════════════

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    // Handle delete action
    if (($input['action'] ?? '') === 'delete_msg' && isset($input['msg_id'])) {
        $chat = array_values(array_filter($chat, fn($m) => $m['id'] !== $input['msg_id']));
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT));
        echo json_encode(["success" => true]);
        exit;
    }

    $chatId  = $input['chat_id'] ?? null;
    $message = trim($input['message'] ?? "");
    $from    = $input['from'] ?? "user";

    if ($message === "") { 
        echo json_encode(["success" => false, "error" => "EMPTY_MESSAGE"]); 
        exit; 
    }

    if (!$chatId) {
        $chatId = "emo_" . time() . "_" . rand(1000, 9999);
    }

    // Save user message
    $chat[] = [
        "id"      => uniqid("msg_"),
        "chat_id" => $chatId,
        "name"    => "You",
        "text"    => $message,
        "from"    => $from,
        "time"    => date("H:i")
    ];
    
    @file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);

    if ($from === "user") {
        $chatHistory = array_values(array_filter($chat, fn($m) => $m['chat_id'] === $chatId && in_array($m['from'], ['user', 'bot'])));
        
        writeLog("\n=== NEW CONVERSATION STARTED ===");
        writeLog("Chat ID: " . $chatId);
        writeLog("Message: " . $message);
        
        // Call AI (now returns detailed errors)
        $aiResult = askAI($message, $chatHistory);

        if ($aiResult['success']) {
            // AI Success!
            $reply = $aiResult['reply'];
            
            echo json_encode([
                "success" => true, 
                "chat_id" => $chatId,
                "reply"   => $reply,
                "source"  => "ai"
            ]);
            
            writeLog("✅ Reply sent to frontend successfully");
        } else {
            // AI Failed - use fallback + show error in dev mode
            writeLog("⚠️ AI call failed, using fallback reply");
            writeLog("Error code: " . ($aiResult['error'] ?? 'unknown'));
            writeLog("Debug info: " . ($aiResult['debug'] ?? 'none'));
            
            // Try keyword matching
            $reply = "...";
            $matchedKeyword = false;
            foreach ($botReplies as $rule) {
                $keywords = array_map('trim', explode(',', $rule['keywords'] ?? ''));
                foreach ($keywords as $kw) {
                    if ($kw && stripos($message, $kw) !== false) {
                        $reply = $rule['reply'];
                        $matchedKeyword = true;
                        break 2;
                    }
                }
            }
            
            if (!$matchedKeyword) {
                $reply = "... my brain glitched. try again?";
            }

            // Return response with debug info (remove debug fields before production!)
            echo json_encode([
                "success"       => true,  // Still return success so frontend shows something
                "chat_id"       => $chatId,
                "reply"         => $reply,
                "source"        => "fallback",
                "_debug_warning" => "⚠️ AI failed, using fallback reply",
                "_debug_error"  => $aiResult['error'] ?? 'UNKNOWN',
                "_debug_details"=> $aiResult['debug'] ?? 'No details available'
            ]);
        }
        
        exit;
    }

    echo json_encode(["success" => true, "chat_id" => $chatId]);
    exit;
}

// GET request: View logs (for debugging)
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['view_log'])) {
    header("Content-Type: text/plain; charset=utf-8");
    if (file_exists(LOG_FILE)) {
        $logContent = file_get_contents(LOG_FILE);
        // Show last 100 lines if log is huge
        $lines = explode("\n", $logContent);
        if (count($lines) > 100) {
            $lines = array_slice($lines, -100);
            echo "--- Showing last 100 lines ---\n\n";
        }
        echo implode("\n", $lines);
    } else {
        echo "No log file found yet. Send a message to Emo first!";
    }
    exit;
}

// GET request: Test endpoint
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['test_api'])) {
    header("Content-Type: application/json");
    
    if (empty(API_KEY)) {
        echo json_encode([
            'status' => 'error',
            'message' => 'API Key is not set in config'
        ]);
        exit;
    }
    
    // Quick test call
    $testResult = askAI("hello, this is a test", []);
    echo json_encode($testResult, JSON_PRETTY_PRINT);
    exit;
}

echo json_encode(["status" => "ok", "message" => "Emo Engine is running"]);
?>