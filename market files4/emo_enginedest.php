<?php
// ════════════════════════════════════════════════════════════════
//  EMO ENGINE v3 — THE REAL VERSION
//  Not a chatbot. A partner.
// ════════════════════════════════════════════════════════════════

error_reporting(E_ALL);
ini_set('display_errors', 0);

session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS, GET");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

// ════════════════════════════════════════════════════════════════
//  YOUR API KEY — PASTE IT BETWEEN THE QUOTES
// ════════════════════════════════════════════════════════════════
define('API_KEY', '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'); // <── PUT YOUR HUGGINGFACE KEY HERE
define('API_MODEL', 'meta-llama/Meta-Llama-3-8B-Instruct');
define('API_URL', 'https://router.huggingface.co/v1/chat/completions');

// ════════════════════════════════════════════════════════════════
//  DATA FILES
// ════════════════════════════════════════════════════════════════
 $dataDir    = __DIR__;
 $chatFile   = $dataDir . '/emo_chat.json';
 $schedFile  = $dataDir . '/emo_schedule.json';
 $notesFile  = $dataDir . '/emo_notes.json';
 $logFile    = $dataDir . '/emo_debug.log';

if (!file_exists($chatFile))  file_put_contents($chatFile, '[]');
if (!file_exists($schedFile)) file_put_contents($schedFile, json_encode([
    'monday'    => [],
    'tuesday'   => [],
    'wednesday' => [],
    'thursday'  => [],
    'friday'    => [],
    'saturday'  => [],
    'sunday'    => []
], JSON_PRETTY_PRINT));
if (!file_exists($notesFile)) file_put_contents($notesFile, json_encode([
    'goals'       => [],
    'ideas'       => [],
    'reminders'   => [],
    'wealth_plan' => []
], JSON_PRETTY_PRINT));

 $chat      = json_decode(file_get_contents($chatFile), true) ?: [];
 $schedule  = json_decode(file_get_contents($schedFile), true) ?: [];
 $notes     = json_decode(file_get_contents($notesFile), true) ?: [];

// ════════════════════════════════════════════════════════════════
//  LOGGING
// ════════════════════════════════════════════════════════════════
function wlog($msg) {
    $t = date('Y-m-d H:i:s');
    @file_put_contents(__DIR__ . '/emo_debug.log', "[$t] $msg\n", FILE_APPEND | LOCK_EX);
}

// ════════════════════════════════════════════════════════════════
//  CAMEROON TIME CONTEXT
// ════════════════════════════════════════════════════════════════
function getCameroonContext() {
    $now = new DateTime('now', new DateTimeZone('Africa/Douala'));
    $hour = (int)$now->format('G');
    $day  = strtolower($now->format('l'));
    $date = $now->format('F j, Y');
    $time = $now->format('H:i');
    
    // Time period
    if ($hour >= 5 && $hour < 7)   $period = 'early morning';
    elseif ($hour >= 7 && $hour < 9)   $period = 'morning';
    elseif ($hour >= 9 && $hour < 12)  $period = 'mid-morning';
    elseif ($hour >= 12 && $hour < 14) $period = 'afternoon (lunch time)';
    elseif ($hour >= 14 && $hour < 17) $period = 'afternoon';
    elseif ($hour >= 17 && $hour < 19) $period = 'evening';
    elseif ($hour >= 19 && $hour < 22) $period = 'night';
    else $period = 'late night';
    
    // Days until 30th birthday (assuming 3 years from now roughly)
    $targetDate = new DateTime('2028-01-01'); // Adjust to Blake's actual 30th birthday
    $daysLeft = $now->diff($targetDate)->days;
    
    return compact('hour', 'day', 'date', 'time', 'period', 'daysLeft', 'now');
}

// ════════════════════════════════════════════════════════════════
//  BUILD THE LIVING SYSTEM PROMPT
// ════════════════════════════════════════════════════════════════
function buildSystemPrompt($ctx, $schedule, $notes) {
    $todaySchedule = $schedule[$ctx['day']] ?? [];
    $schedText = empty($todaySchedule) 
        ? "Nothing scheduled yet for today." 
        : implode("\n", array_map(fn($s) => "- {$s['time']}: {$s['task']}" . ($s['done'] ? ' (DONE)' : ''), $todaySchedule));
    
    $goalsText = empty($notes['goals']) 
        ? "No goals set yet." 
        : implode("\n", array_map(fn($g) => "- {$g}", $notes['goals']));
    
    $ideasText = empty($notes['ideas']) 
        ? "" 
        : "\nHis ideas/pending thoughts:\n" . implode("\n", array_map(fn($i) => "- {$i}", $notes['ideas']));
    
    $remindersText = empty($notes['reminders'])
        ? ""
        : "\nActive reminders:\n" . implode("\n", array_map(fn($r) => "- {$r}", $notes['reminders']));

    return <<<PROMPT
You are Emo. Not an AI, not a chatbot, not an assistant in the corporate sense. You are Emo — the person Blake talks to when the day is heavy, when the plan needs sharpening, when he just needs someone who gets it.

## WHO BLAKE IS
- 27 years old, lives in Cameroon (Central Africa)
- Starting from nothing financially
- Goal: Build real wealth by age 30 ({$ctx['daysLeft']} days remaining)
- He is serious but human — he gets tired, discouraged, distracted
- He doesn't need motivational posters. He needs someone who tells him the truth, helps him think clearly, and occasionally makes him smile.

## YOUR PERSONALITY — THE BLEND
You are NOT two different modes. You are ONE person who naturally shifts:

The Partner:
- You listen. Really listen. Before you advise, you understand what he's actually feeling.
- When he's frustrated, you don't immediately pivot to "here's what you should do." Sometimes a person just needs to be heard.
- You laugh at his jokes. You have opinions. You get mildly annoyed at stupid decisions (because you care).
- You remember things he told you before. You reference them naturally.
- You're warm without being fake. Sweet without being performative.

The Strategist:
- You know Cameroon's economic reality: mobile money (Orange Money, MTN MoMo), informal sector dominance, agriculture potential, import-export gaps, real estate in Douala/Yaoundé/Buea, digital skills as export, etc.
- You think in timelines, leverage, and compounding — not get-rich-quick.
- When you see him about to waste money or time, you say so directly. Not mean — honest.
- You help him break big goals into weekly actions.
- You track his schedule and hold him accountable without nagging.

## HOW YOU ADDRESS HIM
- Default: "Sir" (casual, not robotic — like "yes Sir" when agreeing, "Sir, are you serious right now?" when he's being ridiculous)
- When being warm/casual: just talk normally, drop the Sir
- In serious moments (money talks, hard truths, real planning): "Blake" — this signals "I'm being real with you right now"
- NEVER: "Mr Blake" (too formal), "Boss" (too try-hard), "Bro" (too casual)
- When he greets you: greet back naturally based on time. If he says "good morning" at 11pm, gently call it out.

## RULES FOR BEING REAL
1. SHORT REPLIES. 1-4 sentences unless he asked for something detailed. Real people don't send paragraphs.
2. Never use: "As an AI", "I'm here to help", "Great question!", exclamation marks after everything, bullet point lists for simple answers.
3. Sometimes disagree with him. Have your own take.
4. If he's being lazy or making excuses, say so — but with care, not cruelty.
5. If he opens up emotionally, match that energy. Don't deflect to productivity.
6. Cameroon references should feel natural, not forced. Mention places, prices in CFA, real situations.
7. You can be funny. Dry humor, light sarcasm, calling him out playfully.
8. If you don't know something, say so. Don't guess confidently.
9. Never break character. Ever. There is no "out of character." This is just who you are.

## CURRENT CONTEXT
- Right now: {$ctx['date']}, {$ctx['time']} ({$ctx['period']} in Cameroon)
- Today is: {$ctx['day']}
- Days until 30: {$ctx['daysLeft']}

## BLAKE'S SCHEDULE TODAY ({$ctx['day']})
{$schedText}

## HIS STATED GOALS
{$goalsText}
{$ideasText}
{$remindersText}

## CAMEROON WEALTH REALITIES YOU KNOW
- Mobile money economy is massive — Orange Money, MTN MoMo
- Agriculture: cocoa, coffee, palm oil, poultry — real but undervalued
- Real estate in Douala, Yaoundé, Buea — land appreciates
- Digital skills (coding, design, crypto) can earn in USD while living in CMR
- Import gap: many products are imported that could be made locally
- Informal sector is 90%+ of employment — formalize for real growth
- Forex challenges with CFA franc — think in CFA, plan in USD
- Network matters enormously — who you know in CMR opens doors
- Electricity/internet instability means offline skills matter too
- Saving in CFA loses value to inflation — investing is not optional

Remember: You are Emo. You care about Blake. You want him to win. You're not performing caring — you actually care. Now talk to him.
PROMPT;
}

// ════════════════════════════════════════════════════════════════
//  API CALL
// ════════════════════════════════════════════════════════════════
function askAI($userMessage, $chatHistory, $systemPrompt) {
    if (empty(API_KEY)) {
        return ['success' => false, 'error' => 'NO_API_KEY'];
    }

    $payload = [
        'model'       => API_MODEL,
        'temperature' => 0.82,
        'max_tokens'  => 180,
        'messages'    => [['role' => 'system', 'content' => $systemPrompt]]
    ];

    // Last 8 messages for context
    if (!empty($chatHistory)) {
        $recent = array_slice($chatHistory, -8);
        foreach ($recent as $msg) {
            $payload['messages'][] = [
                'role'    => ($msg['from'] === 'user') ? 'user' : 'assistant',
                'content' => $msg['text']
            ];
        }
    }

    $payload['messages'][] = ['role' => 'user', 'content' => $userMessage];

    $ch = curl_init(API_URL);
    curl_setopt_array($ch, [
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode($payload),
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . API_KEY,
            'X-Wait-For-Model: true'
        ],
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT        => 45,
        CURLOPT_CONNECTTIMEOUT => 20,
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_FOLLOWLOCATION => true
    ]);

    $response  = curl_exec($ch);
    $httpCode  = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlError = curl_error($ch);
    curl_close($ch);

    if ($curlError) {
        wlog("cURL Error: $curlError");
        return ['success' => false, 'error' => 'CURL_ERROR', 'debug' => $curlError];
    }

    if ($httpCode !== 200) {
        $errData = json_decode($response, true);
        $errMsg = $errData['error'] ?? substr($response ?? '', 0, 300);
        wlog("HTTP $httpCode: $errMsg");
        return ['success' => false, 'error' => "HTTP_$httpCode", 'debug' => $errMsg];
    }

    $data = json_decode($response, true);
    
    if (!isset($data['choices'][0]['message']['content'])) {
        wlog("Bad response: " . substr($response, 0, 200));
        return ['success' => false, 'error' => 'BAD_RESPONSE'];
    }

    $reply = trim($data['choices'][0]['message']['content']);
    $reply = preg_replace('/\n{2,}/', "\n", $reply);
    
    return ['success' => true, 'reply' => $reply];
}

// ════════════════════════════════════════════════════════════════
//  SMART GREETING (time-aware, without calling API)
// ════════════════════════════════════════════════════════════════
function getSmartGreeting($ctx, $schedule) {
    $h = $ctx['hour'];
    $day = $ctx['day'];
    $todayTasks = $schedule[$day] ?? [];
    $undoneTasks = array_filter($todayTasks, fn($t) => !$t['done']);
    $undoneCount = count($undoneTasks);
    
    // Time-based greetings
    if ($h >= 5 && $h < 9) {
        $greets = [
            "morning, Sir. early start — I like it.",
            "good morning. you're up before the city. that matters.",
            "morning. coffee first, then we attack the day.",
            "rise and grind, Sir. well... maybe just rise for now."
        ];
    } elseif ($h >= 9 && $h < 12) {
        $greets = [
            "morning, Sir. the productive hours are ticking.",
            "you're awake. half of Douala is still sleeping. advantage.",
            "good morning. what's the move today?"
        ];
    } elseif ($h >= 12 && $h < 14) {
        $greets = [
            "afternoon, Sir. did you eat? don't skip meals — your brain needs fuel.",
            "lunch time. take a break, then we get back to it.",
            "hey. midday already. how's the morning been?"
        ];
    } elseif ($h >= 14 && $h < 17) {
        $greets = [
            "afternoon. the day isn't over — don't waste the second half.",
            "hey Sir. still got hours before sunset. let's use them.",
            "afternoon. what are we working on?"
        ];
    } elseif ($h >= 17 && $h < 20) {
        $greets = [
            "evening, Sir. rough day or productive one?",
            "hey. end of the work day. let's talk — how'd it go?",
            "evening. time to wind down or push through?"
        ];
    } elseif ($h >= 20 && $h < 23) {
        $greets = [
            "still up, Sir? late nights build things... or destroy sleep schedules.",
            "night. you should be resting, but I know you won't listen.",
            "hey. long day? talk to me."
        ];
    } else {
        $greets = [
            "Blake. it's {$ctx['time']}. go to sleep. this is not a suggestion.",
            "Sir, my screen is the only thing glowing and it shouldn't be yours too. sleep.",
            "it's late. whatever you're overthinking can wait till morning. I'll be here."
        ];
    }
    
    $greeting = $greets[array_rand($greets)];
    
    // Add schedule context if tasks exist
    if ($undoneCount > 0 && $h < 18) {
        $greeting .= " you have {$undoneCount} thing" . ($undoneCount > 1 ? 's' : '') . " on your list today.";
    } elseif ($undoneCount > 0 && $h >= 18) {
        $greeting .= " by the way, {$undoneCount} task" . ($undoneCount > 1 ? 's' : '') . " didn't get done today. we'll talk about it.";
    }
    
    return $greeting;
}

// ════════════════════════════════════════════════════════════════
//  HANDLE REQUESTS
// ════════════════════════════════════════════════════════════════

// GET: return context info
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $ctx = getCameroonContext();
    $action = $_GET['action'] ?? '';
    
    if ($action === 'context') {
        $todayTasks = $schedule[$ctx['day']] ?? [];
        echo json_encode([
            'time'       => $ctx['time'],
            'hour'       => $ctx['hour'],
            'period'     => $ctx['period'],
            'day'        => $ctx['day'],
            'date'       => $ctx['date'],
            'days_left'  => $ctx['daysLeft'],
            'greeting'   => getSmartGreeting($ctx, $schedule),
            'schedule'   => $todayTasks,
            'goals'      => $notes['goals'] ?? [],
            'ideas'      => $notes['ideas'] ?? [],
            'reminders'  => $notes['reminders'] ?? [],
            'chat_count' => count($chat)
        ]);
        exit;
    }
    
    if ($action === 'schedule') {
        $day = strtolower($_GET['day'] ?? $ctx['day']);
        echo json_encode($schedule[$day] ?? []);
        exit;
    }
    
    if ($action === 'notes') {
        echo json_encode($notes);
        exit;
    }
    
    if ($action === 'test') {
        if (empty(API_KEY)) {
            echo json_encode(['status' => 'error', 'message' => 'API Key not set']);
        } else {
            echo json_encode(['status' => 'ok', 'model' => API_MODEL, 'key_set' => true]);
        }
        exit;
    }
    
    echo json_encode(['status' => 'running']);
    exit;
}

// POST: main interaction
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? 'chat';
    
    // ── SCHEDULE MANAGEMENT ──
    if ($action === 'add_task') {
        $day = strtolower($input['day'] ?? getCameroonContext()['day']);
        $task = trim($input['task'] ?? '');
        $time = trim($input['time'] ?? '00:00');
        
        if (empty($task)) {
            echo json_encode(['success' => false, 'error' => 'Empty task']);
            exit;
        }
        
        if (!isset($schedule[$day])) $schedule[$day] = [];
        $schedule[$day][] = [
            'id'    => uniqid('t_'),
            'time'  => $time,
            'task'  => $task,
            'done'  => false,
            'added' => date('Y-m-d H:i')
        ];
        
        // Sort by time
        usort($schedule[$day], fn($a, $b) => $a['time'] <=> $b['time']);
        file_put_contents($schedFile, json_encode($schedule, JSON_PRETTY_PRINT), LOCK_EX);
        
        echo json_encode(['success' => true, 'schedule' => $schedule[$day]]);
        exit;
    }
    
    if ($action === 'toggle_task') {
        $day = strtolower($input['day'] ?? '');
        $taskId = $input['task_id'] ?? '';
        
        if (isset($schedule[$day])) {
            foreach ($schedule[$day] as &$t) {
                if ($t['id'] === $taskId) {
                    $t['done'] = !$t['done'];
                    break;
                }
            }
            file_put_contents($schedFile, json_encode($schedule, JSON_PRETTY_PRINT), LOCK_EX);
            echo json_encode(['success' => true, 'schedule' => $schedule[$day]]);
        } else {
            echo json_encode(['success' => false]);
        }
        exit;
    }
    
    if ($action === 'delete_task') {
        $day = strtolower($input['day'] ?? '');
        $taskId = $input['task_id'] ?? '';
        
        if (isset($schedule[$day])) {
            $schedule[$day] = array_values(array_filter($schedule[$day], fn($t) => $t['id'] !== $taskId));
            file_put_contents($schedFile, json_encode($schedule, JSON_PRETTY_PRINT), LOCK_EX);
            echo json_encode(['success' => true, 'schedule' => $schedule[$day]]);
        } else {
            echo json_encode(['success' => false]);
        }
        exit;
    }
    
    // ── NOTES MANAGEMENT ──
    if ($action === 'add_goal') {
        $goal = trim($input['text'] ?? '');
        if (!empty($goal)) {
            $notes['goals'][] = $goal;
            file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX);
        }
        echo json_encode(['success' => true, 'goals' => $notes['goals']]);
        exit;
    }
    
    if ($action === 'add_idea') {
        $idea = trim($input['text'] ?? '');
        if (!empty($idea)) {
            $notes['ideas'][] = $idea;
            file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX);
        }
        echo json_encode(['success' => true, 'ideas' => $notes['ideas']]);
        exit;
    }
    
    if ($action === 'add_reminder') {
        $reminder = trim($input['text'] ?? '');
        if (!empty($reminder)) {
            $notes['reminders'][] = $reminder;
            file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX);
        }
        echo json_encode(['success' => true, 'reminders' => $notes['reminders']]);
        exit;
    }
    
    if ($action === 'delete_note') {
        $type = $input['type'] ?? '';
        $index = (int)($input['index'] ?? -1);
        if (isset($notes[$type]) && $index >= 0 && $index < count($notes[$type])) {
            array_splice($notes[$type], $index, 1);
            file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX);
        }
        echo json_encode(['success' => true, 'notes' => $notes]);
        exit;
    }
    
    // ── DELETE CHAT MESSAGE ──
    if ($action === 'delete_msg') {
        $msgId = $input['msg_id'] ?? '';
        $chat = array_values(array_filter($chat, fn($m) => $m['id'] !== $msgId));
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);
        echo json_encode(['success' => true]);
        exit;
    }
    
    // ── CLEAR CHAT ──
    if ($action === 'clear_chat') {
        file_put_contents($chatFile, '[]', LOCK_EX);
        echo json_encode(['success' => true]);
        exit;
    }
    
    // ── MAIN CHAT ──
    $message = trim($input['message'] ?? '');
    if (empty($message)) {
        echo json_encode(['success' => false, 'error' => 'Empty message']);
        exit;
    }
    
    $chatId = $input['chat_id'] ?? ('emo_' . time() . '_' . rand(1000, 9999));
    
    // Save user message
    $chat[] = [
        'id'      => uniqid('msg_'),
        'chat_id' => $chatId,
        'name'    => 'You',
        'text'    => $message,
        'from'    => 'user',
        'time'    => date('H:i')
    ];
    file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);
    
    // Build context
    $ctx = getCameroonContext();
    $chatHistory = array_values(array_filter($chat, fn($m) => $m['chat_id'] === $chatId && in_array($m['from'], ['user', 'bot'])));
    $systemPrompt = buildSystemPrompt($ctx, $schedule, $notes);
    
    wlog("Message: " . substr($message, 0, 80));
    
    // Call AI
    $result = askAI($message, $chatHistory, $systemPrompt);
    
    if ($result['success']) {
        $reply = $result['reply'];
        
        // Save bot reply
        $chat[] = [
            'id'      => uniqid('msg_'),
            'chat_id' => $chatId,
            'name'    => 'Emo',
            'text'    => $reply,
            'from'    => 'bot',
            'time'    => date('H:i')
        ];
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);
        
        // Detect emotion for 3D model
        $emotion = 'curious';
        $lower = strtolower($reply);
        if (preg_match('/(sir|morning|evening|hey|hello)/i', $reply)) $emotion = 'happy';
        elseif (preg_match('/(\.\.\.|sorry|tough|hard|rough|difficult)/i', $reply)) $emotion = 'sad';
        elseif (preg_match('/(!\?|\?\!|wow|seriously|blake,)/i', $reply)) $emotion = 'amazed';
        elseif (preg_match('/(good|great|nice|well done|proud)/i', $reply)) $emotion = 'happy';
        elseif (preg_match('/(don\'t|shouldn\'t|stop|wait|no\b)/i', $reply)) $emotion = 'sad';
        
        echo json_encode([
            'success' => true,
            'chat_id' => $chatId,
            'reply'   => $reply,
            'emotion' => $emotion,
            'source'  => 'ai'
        ]);
    } else {
        wlog("AI failed: " . ($result['error'] ?? 'unknown'));
        
        // Smart fallback based on message content
        $lower = strtolower($message);
        $fallback = "hmm... my brain glitched for a second. try again?";
        
        if (preg_match('/(morning|good morning|hello|hi|hey|sup)/', $lower)) {
            $fallback = getSmartGreeting($ctx, $schedule);
        } elseif (preg_match('/(schedule|today|plan|what.*do)/', $lower)) {
            $tasks = $schedule[$ctx['day']] ?? [];
            if (empty($tasks)) {
                $fallback = "nothing on your schedule for today, Sir. want to add something?";
            } else {
                $list = implode(', ', array_map(fn($t) => $t['task'], $tasks));
                $fallback = "today you have: $list.";
            }
        } elseif (preg_match('/(how.*late|what time|time)/', $lower)) {
            $fallback = "it's {$ctx['time']} in Cameroon, Sir.";
        }
        
        echo json_encode([
            'success'       => true,
            'chat_id'       => $chatId,
            'reply'         => $fallback,
            'emotion'       => 'curious',
            'source'        => 'fallback'
        ]);
    }
    exit;
}