<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");
session_start();

if (!isLoggedIn()) {
    sendResponse(false, 'Not logged in');
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $user_id = $_SESSION['user_id'];
    $username = trim($data['username'] ?? '');
    $email = trim($data['email'] ?? '');
    $password = $data['password'] ?? '';

    if (empty($username) || empty($email)) {
        sendResponse(false, 'Username and email are required');
    }

    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ? AND id != ?");
    $stmt->bind_param("si", $email, $user_id);
    $stmt->execute();
    $stmt->store_result();
    if ($stmt->num_rows > 0) {
        sendResponse(false, 'Email already in use by another account');
    }

    if (!empty($password)) {
        $passwordHash = password_hash($password, PASSWORD_BCRYPT);
        $stmt = $conn->prepare("UPDATE users SET username=?, email=?, password_hash=? WHERE id=?");
        $stmt->bind_param("sssi", $username, $email, $passwordHash, $user_id);
    } else {
        $stmt = $conn->prepare("UPDATE users SET username=?, email=? WHERE id=?");
        $stmt->bind_param("ssi", $username, $email, $user_id);
    }

    if ($stmt->execute()) {
        $_SESSION['username'] = $username;
        sendResponse(true, 'Profile updated successfully');
    } else {
        sendResponse(false, 'Failed to update profile');
    }
} else {
    sendResponse(false, 'Invalid request method');
}
?>
