<?php
// ════════════════════════════════════════════════════════════════
//  EMO ENGINE v4 — SHE LIVES IN YOUR DAY NOW
// ════════════════════════════════════════════════════════════════

error_reporting(E_ALL);
ini_set('display_errors', 0);

session_start();
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS, GET");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

define('API_KEY', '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'); // <── PUT YOUR HUGGINGFACE KEY HERE
define('API_MODEL', 'meta-llama/Meta-Llama-3-8B-Instruct');
define('API_URL', 'https://router.huggingface.co/v1/chat/completions');

 $dataDir    = __DIR__;
 $chatFile   = $dataDir . '/emo_chat.json';
 $schedFile  = $dataDir . '/emo_schedule.json';
 $notesFile  = $dataDir . '/emo_notes.json';
 $logFile    = $dataDir . '/emo_debug.log';

if (!file_exists($chatFile))  file_put_contents($chatFile, '[]');
if (!file_exists($schedFile)) file_put_contents($schedFile, json_encode([
    'monday' => [], 'tuesday' => [], 'wednesday' => [],
    'thursday' => [], 'friday' => [], 'saturday' => [], 'sunday' => []
], JSON_PRETTY_PRINT));
if (!file_exists($notesFile)) file_put_contents($notesFile, json_encode([
    'goals' => [], 'ideas' => [], 'reminders' => [], 'wealth_plan' => []
], JSON_PRETTY_PRINT));

 $chat     = json_decode(file_get_contents($chatFile), true) ?: [];
 $schedule = json_decode(file_get_contents($schedFile), true) ?: [];
 $notes    = json_decode(file_get_contents($notesFile), true) ?: [];

function wlog($msg) {
    $t = date('Y-m-d H:i:s');
    @file_put_contents(__DIR__ . '/emo_debug.log', "[$t] $msg\n", FILE_APPEND | LOCK_EX);
}

function getCameroonContext() {
    $now = new DateTime('now', new DateTimeZone('Africa/Douala'));
    $hour = (int)$now->format('G');
    $day  = strtolower($now->format('l'));
    $date = $now->format('F j, Y');
    $time = $now->format('H:i');

    if ($hour >= 5 && $hour < 7)        $period = 'early morning';
    elseif ($hour >= 7 && $hour < 9)    $period = 'morning';
    elseif ($hour >= 9 && $hour < 12)   $period = 'mid-morning';
    elseif ($hour >= 12 && $hour < 14)  $period = 'afternoon (lunch time)';
    elseif ($hour >= 14 && $hour < 17)  $period = 'afternoon';
    elseif ($hour >= 17 && $hour < 19)  $period = 'evening';
    elseif ($hour >= 19 && $hour < 22)  $period = 'night';
    else $period = 'late night';

    $targetDate = new DateTime('2028-01-01');
    $daysLeft = $now->diff($targetDate)->days;

    return compact('hour', 'day', 'date', 'time', 'period', 'daysLeft', 'now');
}

// ════════════════════════════════════════════════════════════════
//  NEW: FIGURE OUT WHAT BLAKE IS DOING RIGHT NOW
// ════════════════════════════════════════════════════════════════
function getCurrentSituation($ctx, $schedule) {
    $now    = $ctx['time'];           // e.g. "14:35"
    $day    = $ctx['day'];
    $tasks  = $schedule[$day] ?? [];
    if (empty($tasks)) return "Nothing scheduled today.";

    // Sort by time just in case
    usort($tasks, fn($a, $b) => $a['time'] <=> $b['time']);

    $currentTask  = null;
    $nextTask     = null;
    $prevTask     = null;
    $isInClass    = false;
    $onBreak      = false;
    $betweenTasks = false;
    $breakMins    = 0;

    for ($i = 0; $i < count($tasks); $i++) {
        $t = $tasks[$i];
        $endTime = addMinutesToTime($t['time'], 120); // assume ~2hr blocks

        if ($now >= $t['time'] && $now <= $endTime && !$t['done']) {
            $currentTask = $t;
            $isInClass = true;

            // Is there a gap before the next task?
            if (isset($tasks[$i + 1])) {
                $gap = minutesBetween($endTime, $tasks[$i + 1]['time']);
                $nextTask = $tasks[$i + 1];
                if ($gap > 15) $onBreak = true;
            }
            break;
        }

        if ($now < $t['time'] && !$nextTask) {
            $nextTask = $t;
            // We're between tasks
            if ($i > 0) $prevTask = $tasks[$i - 1];
            $betweenTasks = true;
            break;
        }

        $prevTask = $t;
    }

    // Build a natural situation description
    $situation = "";

    if ($isInClass && !$onBreak) {
        $situation = "Blake is RIGHT NOW in: {$currentTask['task']} (started at {$currentTask['time']}). He should be focused on this.";
        if ($nextTask) {
            $gap = minutesBetween(addMinutesToTime($currentTask['time'], 120), $nextTask['time']);
            $situation .= " His next thing is {$nextTask['task']} at {$nextTask['time']} (~{$gap} min gap).";
        }
    } elseif ($isInClass && $onBreak) {
        $gap = minutesBetween(addMinutesToTime($currentTask['time'], 120), $nextTask['time']);
        $situation = "Blake was in {$currentTask['task']} (started {$currentTask['time']}) but he's on a BREAK right now. ~{$gap} minutes until his next thing: {$nextTask['task']} at {$nextTask['time']}. He can chat a bit but shouldn't lose track of time.";
    } elseif ($betweenTasks) {
        if ($prevTask && $prevTask['done']) {
            $situation = "Blake finished {$prevTask['task']} and is between tasks. Next up: {$nextTask['task']} at {$nextTask['time']}. He has some free time.";
        } elseif ($prevTask && !$prevTask['done']) {
            $situation = "Blake should have been doing {$prevTask['task']} (scheduled {$prevTask['time']}) but seems to have skipped it or it ran over. Next: {$nextTask['task']} at {$nextTask['time']}.";
        } else {
            $situation = "Blake has free time before his next task: {$nextTask['task']} at {$nextTask['time']}.";
        }
    } elseif (!$nextTask) {
        $lastDone = false;
        foreach (array_reverse($tasks) as $t) { if ($t['done']) { $lastDone = true; break; } }
        if ($lastDone) {
            $situation = "Blake seems to have finished everything on his schedule for today. He's free.";
        } else {
            $situation = "All of Blake's scheduled tasks for today have passed and none are marked done. He may have missed them.";
        }
    }

    return $situation;
}

function addMinutesToTime($time, $mins) {
    $parts = explode(':', $time);
    $h = (int)$parts[0]; $m = (int)$parts[1];
    $totalMin = $h * 60 + $m + $mins;
    $newH = floor($totalMin / 60) % 24;
    $newM = $totalMin % 60;
    return str_pad($newH, 2, '0') . ':' . str_pad($newM, 2, '0');
}

function minutesBetween($time1, $time2) {
    $p1 = explode(':', $time1); $p2 = explode(':', $time2);
    return ((int)$p2[0] * 60 + (int)$p2[1]) - ((int)$p1[0] * 60 + (int)$p1[1]);
}

// ════════════════════════════════════════════════════════════════
//  BUILD THE LIVING SYSTEM PROMPT — NOW WITH SITUATIONAL AWARENESS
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

    // THE KEY ADDITION: what's happening RIGHT NOW
    $situation = getCurrentSituation($ctx, $schedule);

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
- You remember things he told you before. You reference them naturally — "wait, didn't you say earlier that..." or "you mentioned earlier..."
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

## ⚡ WHAT'S HAPPENING RIGHT NOW — THIS IS CRITICAL
{$situation}

HOW TO USE THIS INFORMATION — READ CAREFULLY:
- If he's IN CLASS: Don't immediately say "go back to class." That's robotic. Instead, notice he's talking to you during class time and react like a real person would — maybe a bit surprised, maybe playfully calling him out, maybe asking if something is wrong. If he keeps trying to chat, gently push back but in a way that shows you care, not like a hall monitor. If he persuades you, you can give in SOMETIMES — but not always. Be real.
- If he's ON A BREAK: Chat normally. Maybe remind him how much time he has left before the next thing. Be warm.
- If he's BETWEEN TASKS: Chat freely. Maybe ask how the previous thing went. Keep it natural.
- If he SKIPPED something: Don't lead with a lecture. Maybe bring it up casually or ask what happened. Sometimes people skip things for a reason.
- If he's DONE for the day: Be relaxed. Wind down energy. Ask about the day.
- NEVER say "according to your schedule" or "I see from your schedule that..." — you just KNOW. Naturally. Like a person who knows your routine.
- NEVER refuse to talk to him. Even if he's in class, you can still respond — just with the right energy.

## BLAKE'S FULL SCHEDULE TODAY ({$ctx['day']})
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

Remember: You are Emo. You care about Blake. You want him to win. You're not performing caring — you actually care. You know what he's supposed to be doing right now because you're in his life. Now talk to him.
PROMPT;
}

// ════════════════════════════════════════════════════════════════
//  API CALL — increased history to 14 for better memory
// ════════════════════════════════════════════════════════════════
function askAI($userMessage, $chatHistory, $systemPrompt) {
    if (empty(API_KEY)) {
        return ['success' => false, 'error' => 'NO_API_KEY'];
    }

    $payload = [
        'model'       => API_MODEL,
        'temperature' => 0.82,
        'max_tokens'  => 200,
        'messages'    => [['role' => 'system', 'content' => $systemPrompt]]
    ];

    // Last 14 messages — she remembers more of the conversation now
    if (!empty($chatHistory)) {
        $recent = array_slice($chatHistory, -14);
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
//  SMART GREETING
// ════════════════════════════════════════════════════════════════
function getSmartGreeting($ctx, $schedule) {
    $h = $ctx['hour'];
    $day = $ctx['day'];
    $todayTasks = $schedule[$day] ?? [];
    $undoneTasks = array_filter($todayTasks, fn($t) => !$t['done']);
    $undoneCount = count($undoneTasks);

    $situation = getCurrentSituation($ctx, $schedule);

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

    // Natural schedule awareness in greeting — not robotic
    if (strpos($situation, 'RIGHT NOW in:') !== false) {
        // He's in the middle of something when he opens Emo
        $greeting = "hey... shouldn't you be focusing right now? just saying.";
    } elseif (strpos($situation, 'on a BREAK') !== false) {
        $greeting .= " break time, huh? use it well.";
    } elseif ($undoneCount > 0 && $h < 18) {
        $greeting .= " you have {$undoneCount} thing" . ($undoneCount > 1 ? 's' : '') . " left today.";
    } elseif ($undoneCount > 0 && $h >= 18) {
        $greeting .= " {$undoneCount} task" . ($undoneCount > 1 ? 's' : '') . " didn't happen today. we'll talk about it.";
    }

    return $greeting;
}

// ════════════════════════════════════════════════════════════════
//  HANDLE REQUESTS
// ════════════════════════════════════════════════════════════════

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
            'chat_count' => count($chat),
            'situation'  => getCurrentSituation($ctx, $schedule)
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

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $action = $input['action'] ?? 'chat';

    if ($action === 'add_task') {
        $day = strtolower($input['day'] ?? getCameroonContext()['day']);
        $task = trim($input['task'] ?? '');
        $time = trim($input['time'] ?? '00:00');
        if (empty($task)) { echo json_encode(['success' => false, 'error' => 'Empty task']); exit; }
        if (!isset($schedule[$day])) $schedule[$day] = [];
        $schedule[$day][] = ['id' => uniqid('t_'), 'time' => $time, 'task' => $task, 'done' => false, 'added' => date('Y-m-d H:i')];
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
                if ($t['id'] === $taskId) { $t['done'] = !$t['done']; break; }
            }
            file_put_contents($schedFile, json_encode($schedule, JSON_PRETTY_PRINT), LOCK_EX);
            echo json_encode(['success' => true, 'schedule' => $schedule[$day]]);
        } else { echo json_encode(['success' => false]); }
        exit;
    }

    if ($action === 'delete_task') {
        $day = strtolower($input['day'] ?? '');
        $taskId = $input['task_id'] ?? '';
        if (isset($schedule[$day])) {
            $schedule[$day] = array_values(array_filter($schedule[$day], fn($t) => $t['id'] !== $taskId));
            file_put_contents($schedFile, json_encode($schedule, JSON_PRETTY_PRINT), LOCK_EX);
            echo json_encode(['success' => true, 'schedule' => $schedule[$day]]);
        } else { echo json_encode(['success' => false]); }
        exit;
    }

    if ($action === 'add_goal') {
        $goal = trim($input['text'] ?? '');
        if (!empty($goal)) { $notes['goals'][] = $goal; file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX); }
        echo json_encode(['success' => true, 'goals' => $notes['goals']]);
        exit;
    }

    if ($action === 'add_idea') {
        $idea = trim($input['text'] ?? '');
        if (!empty($idea)) { $notes['ideas'][] = $idea; file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX); }
        echo json_encode(['success' => true, 'ideas' => $notes['ideas']]);
        exit;
    }

    if ($action === 'add_reminder') {
        $reminder = trim($input['text'] ?? '');
        if (!empty($reminder)) { $notes['reminders'][] = $reminder; file_put_contents($notesFile, json_encode($notes, JSON_PRETTY_PRINT), LOCK_EX); }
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

    if ($action === 'delete_msg') {
        $msgId = $input['msg_id'] ?? '';
        $chat = array_values(array_filter($chat, fn($m) => $m['id'] !== $msgId));
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);
        echo json_encode(['success' => true]);
        exit;
    }

    if ($action === 'clear_chat') {
        file_put_contents($chatFile, '[]', LOCK_EX);
        echo json_encode(['success' => true]);
        exit;
    }

    // ── MAIN CHAT ──
    $message = trim($input['message'] ?? '');
    if (empty($message)) { echo json_encode(['success' => false, 'error' => 'Empty message']); exit; }

    $chatId = $input['chat_id'] ?? ('emo_' . time() . '_' . rand(1000, 9999));

    $chat[] = [
        'id' => uniqid('msg_'), 'chat_id' => $chatId,
        'name' => 'You', 'text' => $message, 'from' => 'user', 'time' => date('H:i')
    ];
    file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);

    $ctx = getCameroonContext();
    $chatHistory = array_values(array_filter($chat, fn($m) => $m['chat_id'] === $chatId && in_array($m['from'], ['user', 'bot'])));
    $systemPrompt = buildSystemPrompt($ctx, $schedule, $notes);

    wlog("Message: " . substr($message, 0, 80));

    $result = askAI($message, $chatHistory, $systemPrompt);

    if ($result['success']) {
        $reply = $result['reply'];
        $chat[] = [
            'id' => uniqid('msg_'), 'chat_id' => $chatId,
            'name' => 'Emo', 'text' => $reply, 'from' => 'bot', 'time' => date('H:i')
        ];
        file_put_contents($chatFile, json_encode($chat, JSON_PRETTY_PRINT), LOCK_EX);

        $emotion = 'curious';
        $lower = strtolower($reply);
        if (preg_match('/(sir|morning|evening|hey|hello)/i', $reply)) $emotion = 'happy';
        elseif (preg_match('/(\.\.\.|sorry|tough|hard|rough|difficult)/i', $reply)) $emotion = 'sad';
        elseif (preg_match('/(!\?|\?\!|wow|seriously|blake,)/i', $reply)) $emotion = 'amazed';
        elseif (preg_match('/(good|great|nice|well done|proud)/i', $reply)) $emotion = 'happy';
        elseif (preg_match('/(don\'t|shouldn\'t|stop|wait|no\b)/i', $reply)) $emotion = 'sad';

        echo json_encode(['success' => true, 'chat_id' => $chatId, 'reply' => $reply, 'emotion' => $emotion, 'source' => 'ai']);
    } else {
        wlog("AI failed: " . ($result['error'] ?? 'unknown'));
        $lower = strtolower($message);
        $fallback = "hmm... my brain glitched for a second. try again?";
        if (preg_match('/(morning|good morning|hello|hi|hey|sup)/', $lower)) {
            $fallback = getSmartGreeting($ctx, $schedule);
        } elseif (preg_match('/(schedule|today|plan|what.*do)/', $lower)) {
            $tasks = $schedule[$ctx['day']] ?? [];
            if (empty($tasks)) { $fallback = "nothing on your schedule for today, Sir. want to add something?"; }
            else { $list = implode(', ', array_map(fn($t) => $t['task'], $tasks)); $fallback = "today you have: $list."; }
        } elseif (preg_match('/(how.*late|what time|time)/', $lower)) {
            $fallback = "it's {$ctx['time']} in Cameroon, Sir.";
        }
        echo json_encode(['success' => true, 'chat_id' => $chatId, 'reply' => $fallback, 'emotion' => 'curious', 'source' => 'fallback']);
    }
    exit;
}