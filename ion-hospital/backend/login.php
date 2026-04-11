<?php
require 'db_connection.php';
require 'includes/functions.php';

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    $username = $data['username'];
    $password = $data['password'];

    if (empty($username) || empty($password)) {
        sendResponse(false, 'All fields are required.');
    }

    // Fetch user from the database
    $stmt = $conn->prepare("SELECT id, username, password_hash FROM users WHERE username = ?");
    $stmt->bind_param("s", $username);
    $stmt->execute();
    $result = $stmt->get_result();

    if ($result->num_rows === 0) {
        sendResponse(false, 'Invalid username or password.');
    }

    $user = $result->fetch_assoc();

    // Verify the password
    if (password_verify($password, $user['password_hash'])) {
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];
        sendResponse(true, 'Login successful.');
    } else {
        sendResponse(false, 'Invalid username or password.');
    }
} else {
    sendResponse(false, 'Invalid request method.');
}
?>