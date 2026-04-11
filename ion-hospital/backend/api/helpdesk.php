<?php
session_start();
require_once '../db_connection.php';
header("Content-Type: application/json");

function sendResponse($success, $message, $data = null) {
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

$input = json_decode(file_get_contents("php://input"), true);
$query = isset($input['query']) ? strtolower(trim($input['query'])) : '';
$state = isset($input['state']) ? $input['state'] : ['lastIntent' => null, 'lastDepartment' => null, 'lastAction' => null];
$user_id = isset($_SESSION['user_id']) ? $_SESSION['user_id'] : null;

if (empty($query)) {
    sendResponse(false, 'No message provided');
}

// 1. Fetch Last State from Database (if logged in)
if ($user_id) {
    $res = $conn->query("SELECT state FROM helpdesk_logs WHERE user_id = $user_id ORDER BY created_at DESC LIMIT 1");
    if ($row = $res->fetch_assoc()) {
        $state = json_decode($row['state'], true) ?: $state;
    }
}

// 2. Domain Check
$hospital_keywords = ['token', 'doctor', 'queue', 'wait', 'appointment', 'timing', 'hour', 'location', 'where', 'specialist', 'department', 'cardiology', 'neurology', 'pediatrics', 'orthopedics', 'pain', 'fever', 'sick', 'help', 'emergency', 'hi', 'hello', 'thanks', 'thank', 'yes', 'ok', 'show', 'more', 'tell'];
$is_related = false;
foreach ($hospital_keywords as $kw) {
    if (strpos($query, $kw) !== false) {
        $is_related = true;
        break;
    }
}

if (!$is_related) {
    $reply = "I apologize, but I am specifically trained to assist with ION Hospital services and medical-related inquiries. How may I help you today?";
    saveLog($user_id, $query, $reply, $state, $conn);
    sendResponse(true, 'Reply generated', ['reply' => $reply, 'state' => $state]);
}

// 3. Fetch Real-time Data
$doctor_counts = [];
$res = $conn->query("SELECT dept, COUNT(*) as count FROM doctors GROUP BY dept");
while($row = $res->fetch_assoc()) { $doctor_counts[$row['dept']] = $row['count']; }

$queue_counts = [];
$res = $conn->query("SELECT department, COUNT(*) as count FROM tokens WHERE status = 'waiting' GROUP BY department");
while($row = $res->fetch_assoc()) { $queue_counts[$row['department']] = $row['count']; }

// 4. Contextual Follow-up
$follow_ups = ['yes', 'ok', 'show', 'more', 'tell me more', 'sure', 'proceed'];
$is_follow_up = false;
foreach ($follow_ups as $fu) { if (trim($query) === $fu) { $is_follow_up = true; break; } }

if ($is_follow_up && $state['lastIntent']) {
    if ($state['lastIntent'] === 'symptom' && $state['lastDepartment']) { $query = "show doctors for " . $state['lastDepartment']; }
    elseif ($state['lastIntent'] === 'queue' && $state['lastDepartment']) { $query = "check queue for " . $state['lastDepartment']; }
    elseif ($state['lastIntent'] === 'token' && $state['lastDepartment']) { $query = "get token for " . $state['lastDepartment']; }
}

// 5. Response Logic
$reply = "";
$newState = $state;

if (strpos($query, 'chest pain') !== false || strpos($query, 'heart') !== false) {
    $reply = "Chest pain is a serious symptom. We recommend immediate consultation with our **Cardiology** department. Would you like to view our cardiologists or check their current wait time?";
    $newState = ['lastIntent' => 'symptom', 'lastDepartment' => 'Cardiology', 'lastAction' => 'suggested_cardio'];
} 
elseif (strpos($query, 'fever') !== false || strpos($query, 'headache') !== false) {
    $reply = "For persistent fever or headaches, we suggest a consultation with a **General Physician** or our **Neurology** department. Shall I show you the available specialists?";
    $newState = ['lastIntent' => 'symptom', 'lastDepartment' => 'Neurology', 'lastAction' => 'suggested_neuro'];
}
elseif (strpos($query, 'doctor') !== false || strpos($query, 'specialist') !== false) {
    $dept = findDept($query, $state['lastDepartment']);
    if ($dept) {
        $count = $doctor_counts[$dept] ?? 0;
        $reply = "We have **$count specialists** in **$dept**. You can view them on the **Doctors** page. Would you like to check the queue status for $dept?";
        $newState = ['lastIntent' => 'doctor', 'lastDepartment' => $dept, 'lastAction' => 'showed_doctors'];
    } else {
        $total = array_sum($doctor_counts);
        $reply = "ION Hospital has **$total specialists** available. Which department are you interested in (e.g., Cardiology, Neurology)?";
        $newState = ['lastIntent' => 'doctor', 'lastDepartment' => null, 'lastAction' => 'asked_dept'];
    }
}
elseif (strpos($query, 'queue') !== false || strpos($query, 'wait') !== false) {
    $dept = findDept($query, $state['lastDepartment']);
    if ($dept) {
        $wait = $queue_counts[$dept] ?? 0;
        $reply = "The current wait list for **$dept** is **$wait patient(s)**. You can track this live on the **Live Queue** page. Would you like to get a token?";
        $newState = ['lastIntent' => 'queue', 'lastDepartment' => $dept, 'lastAction' => 'showed_queue'];
    } else {
        $total = array_sum($queue_counts);
        $reply = "There are **$total patients** waiting globally. Which department would you like to check?";
        $newState = ['lastIntent' => 'queue', 'lastDepartment' => null, 'lastAction' => 'asked_dept_queue'];
    }
}
elseif (strpos($query, 'token') !== false) {
    $reply = "You can generate a digital token via the **Get Token** page by selecting your department. Shall I check the wait time for a specific department for you first?";
    $newState = ['lastIntent' => 'token', 'lastDepartment' => $state['lastDepartment'], 'lastAction' => 'explained_token'];
}
elseif (strpos($query, 'hi') !== false || strpos($query, 'hello') !== false) {
    $reply = "Greetings! I'm your ION Assistant. I'm here to help with specialists, tokens, and queue updates. How can I assist you today?";
}
else {
    $reply = "I'm here to assist with ION Hospital services. Could you please specify if you're looking for **doctors**, **queue status**, or **token information**?";
}

// 6. Save Log and Send Response
saveLog($user_id, $query, $reply, $newState, $conn);
sendResponse(true, 'Reply generated', ['reply' => $reply, 'state' => $newState]);

function findDept($q, $last) {
    foreach(['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics'] as $d) {
        if (strpos($q, strtolower($d)) !== false) return $d;
    }
    return $last;
}

function saveLog($uid, $q, $r, $s, $conn) {
    if (!$uid) return;
    $stateJson = json_encode($s);
    $stmt = $conn->prepare("INSERT INTO helpdesk_logs (user_id, query, response, state) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("isss", $uid, $q, $r, $stateJson);
    $stmt->execute();
}
?>
