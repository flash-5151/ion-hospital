<?php
require 'db_connection.php';
require 'includes/functions.php';

header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);

    if (!$data) {
        sendResponse(false, 'Invalid JSON payload.');
    }

    $username = $data['username'] ?? null;
    $email = $data['email'] ?? null;
    $password = $data['password'] ?? null;

    if (empty($username) || empty($email) || empty($password)) {
        sendResponse(false, 'All fields are required.');
    }

    // Check if the email already exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $stmt->store_result();

    if ($stmt->num_rows > 0) {
        sendResponse(false, 'Email already exists.');
    }

    // Hash the password
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);

    // Insert the user into the database
    $stmt = $conn->prepare("INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)");
    $stmt->bind_param("sss", $username, $email, $passwordHash);

    if ($stmt->execute()) {
        sendResponse(true, 'Signup successful.');
    } else {
        sendResponse(false, 'Signup failed.');
    }
} else {
    sendResponse(false, 'Invalid request method.');
}
?>