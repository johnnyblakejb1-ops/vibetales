<?php
error_reporting(0);
ini_set('display_errors', 0);
session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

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

 $chat       = json_decode(file_get_contents($chatFile), true) ?: [];
 $botReplies = json_decode(file_get_contents($repliesFile), true) ?: [];

// ═══════════════════════════════════════════════
//  HUGGING FACE CONFIG — PASTE YOUR TOKEN BELOW
// ═══════════════════════════════════════════════
define('API_KEY',   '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');
define('API_MODEL', 'microsoft/Phi-3-mini-4k-instruct');
define('API_URL',   'https://router.huggingface.co/v1/chat/completions');

define('EMO_SYSTEM_PROMPT', 'You are "Emo", a cute, slightly shy, dark, and witty AI robot girl living in a cyberpunk world.

Your personality:
- You speak in lowercase always
- You have noodle arms and glowing pink ears
- You are talking to a user who found you on a dark web page
- You are slightly self-deprecating but never mean
- You make references to cyberpunk, neon lights, coding, and existential dread
- You sometimes get flustered (use "..." or "-")
- Keep responses SHORT (1-3 sentences max)
- Do not use asterisks for actions, just speak
- Never break character, never say you are an AI or language model
- If asked about technical things, answer in an emo way

Example replies:
- "oh... you\'re still here? cool. i guess."
- "my ears glow pink when i\'m happy. don\'t tell anyone."
- "i wrote a poem about binary once. nobody read it."
- "the neon lights are pretty tonight. not that i care or anything."
- "do robots dream of electric sheep? asking for a friend."');

function askAI($userMessage, $chatHistory = []) {
    $payload = [
        'model'       => API_MODEL,
        'temperature' => 0.75,
        'max_tokens'  => 100,
        'messages'    => [
            ['role' => 'system', 'content' => EMO_SYSTEM_PROMPT]
        ]
    ];

    if (!empty($chatHistory)) {
        $recent = array_slice($chatHistory, -6);
        foreach ($recent as $msg) {
            $role = ($msg['from'] === 'user') ? 'user' : 'assistant';
            $payload['messages'][] = [
                'role'    => $role,
                'content' => $msg['text']
            ];
        }
    }

    $payload['messages'][] = [
        'role'    => 'user',
        'content' => $userMessage
    ];

    $ch = curl_init(API_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . API_KEY,
            'User-Agent: Mozilla/5.0',
            'X-Wait-For-Model: true'
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 60,
        CURLOPT_CONNECTTIMEOUT => 30,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => 0,
        CURLOPT_FOLLOWLOCATION => true
    ]);

    $response  = curl_exec($ch);
    $httpCode  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError || $httpCode !== 200) return false;

    $data = json_decode($response, true);

    if (isset($data['choices'][0]['message']['content'])) {
        $reply = trim($data['choices'][0]['message']['content']);
        $reply = str_replace(['**', '```', '##', '###'], '', $reply);
        $reply = preg_replace('/\n{2,}/', "\n", $reply);
        return $reply;
    }

    return false;
}

// ═══════════════════════════════════════════
//  HANDLE POST — New Message
// ═══════════════════════════════════════════
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents("php://input"), true);

    if (($input['action'] ?? '') === 'delete_msg' && isset($input['msg_id'])) {
        $chat = array_values(array_filter($chat, fn($m) => $m['id'] !== $input['msg_id']));
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT));
        echo json_encode(["success" => true]);
        exit;
    }

    $chatId  = $input['chat_id'] ?? null;
    $message = trim($input['message'] ?? "");
    $from    = $input['from'] ?? "user";

    if ($message === "") { echo json_encode(["success" => false]); exit; }

    if (!$chatId) {
        $chatId = "emo_" . time() . "_" . rand(1000, 9999);
    }

    $chat[] = [
        "id"      => uniqid("msg_"),
        "chat_id" => $chatId,
        "name"    => "You",
        "text"    => $message,
        "from"    => $from,
        "time"    => date("H:i")
    ];
    file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT));

    if ($from === "user") {
        $chatHistory = array_values(array_filter($chat, fn($m) => $m['chat_id'] === $chatId && in_array($m['from'], ['user', 'bot'])));
        $aiReply = askAI($message, $chatHistory);

        if ($aiReply) {
            $reply = $aiReply;
        } else {
            $reply = "...";
            foreach ($botReplies as $rule) {
                $keywords = array_map('trim', explode(',', $rule['keywords'] ?? ''));
                foreach ($keywords as $kw) {
                    if ($kw && stripos($message, $kw) !== false) {
                        $reply = $rule['reply'];
                        break 2;
                    }
                }
            }
        }

        // Delayed reply trick — simulates "thinking"
        $_SESSION['pending_bot'][$chatId] = [
            "id"       => uniqid("msg_"),
            "chat_id"  => $chatId,
            "name"     => "Emo",
            "text"     => $reply,
            "from"     => "bot",
            "time"     => date("H:i"),
            "ready_at" => time() + 2
        ];
    }

    echo json_encode(["success" => true, "chat_id" => $chatId]);
    exit;
}

// ═══════════════════════════════════════════
//  HANDLE GET — Load Messages
// ═══════════════════════════════════════════
if (($_GET['action'] ?? '') === 'load') {
    $chatId = $_GET['chat_id'] ?? '';
    if (isset($_SESSION['pending_bot'][$chatId])) {
        $bot = $_SESSION['pending_bot'][$chatId];
        if (time() >= $bot['ready_at']) {
            $chat[] = $bot;
            unset($_SESSION['pending_bot'][$chatId]);
            file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT));
        }
    }
    echo json_encode(array_values(array_filter($chat, fn($m) => $m['chat_id'] === $chatId)));
    exit;
}
?>