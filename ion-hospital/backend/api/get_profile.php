<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");
session_start();

if (!isLoggedIn()) {
    sendResponse(false, 'Not logged in');
}

$user_id = $_SESSION['user_id'];
$stmt = $conn->prepare("SELECT id, username, email FROM users WHERE id = ?");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    sendResponse(true, 'Profile loaded', $result->fetch_assoc());
} else {
    sendResponse(false, 'User not found');
}
?>
