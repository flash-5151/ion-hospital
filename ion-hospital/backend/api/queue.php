<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");
session_start();

if (!isLoggedIn()) {
    sendResponse(false, 'Not logged in');
}

$user_id = $_SESSION['user_id'];

$stmt = $conn->prepare("SELECT COUNT(*) AS total FROM tokens WHERE status = 'Waiting'");
$stmt->execute();
$res = $stmt->get_result();
$totalWaiting = $res->fetch_assoc()['total'];

// Fetch global live queue
$globalQueue = [];
$stmt = $conn->prepare("SELECT token_number, department, created_at FROM tokens WHERE status = 'Waiting' ORDER BY created_at ASC");
$stmt->execute();
$resQueue = $stmt->get_result();
$pos = 1;
while ($row = $resQueue->fetch_assoc()) {
    $globalQueue[] = [
        'position' => $pos,
        'token_number' => $row['token_number'],
        'department' => $row['department'],
        'wait_time' => ($pos * 10) . ' mins'
    ];
    $pos++;
}

$stmt = $conn->prepare("SELECT id, token_number, created_at, department FROM tokens WHERE user_id = ? AND status = 'Waiting' ORDER BY created_at DESC LIMIT 1");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$res = $stmt->get_result();

if ($res->num_rows > 0) {
    $token = $res->fetch_assoc();
    
    $stmt = $conn->prepare("SELECT COUNT(*) AS pos FROM tokens WHERE status = 'Waiting' AND created_at <= ?");
    $stmt->bind_param("s", $token['created_at']);
    $stmt->execute();
    $posRes = $stmt->get_result();
    $position = $posRes->fetch_assoc()['pos'];

    $estWaitTime = $position * 10; 

    sendResponse(true, 'Queue fetched', [
        'has_token' => true,
        'token_number' => $token['token_number'],
        'department' => $token['department'],
        'position' => $position,
        'total_waiting' => $totalWaiting,
        'estimated_time' => $estWaitTime,
        'global_queue' => $globalQueue
    ]);
} else {
    sendResponse(true, 'Queue fetched', [
        'has_token' => false,
        'total_waiting' => $totalWaiting,
        'global_queue' => $globalQueue
    ]);
}
?>
