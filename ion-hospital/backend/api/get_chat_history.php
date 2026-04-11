<?php
session_start();
require_once '../db_connection.php';
header("Content-Type: application/json");

function sendResponse($success, $message, $data = null) {
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

if (!isset($_SESSION['user_id'])) {
    sendResponse(false, 'User not authenticated');
}

$user_id = $_SESSION['user_id'];

$sql = "SELECT id, query as user_message, response as bot_message, created_at, state 
        FROM helpdesk_logs 
        WHERE user_id = ? 
        ORDER BY created_at ASC";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$history = [];
while ($row = $result->fetch_assoc()) {
    $history[] = [
        'user' => $row['user_message'],
        'bot' => $row['bot_message'],
        'timestamp' => $row['created_at']
    ];
}

sendResponse(true, 'History retrieved', ['history' => $history]);
?>
