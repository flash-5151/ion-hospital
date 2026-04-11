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
    $patient_name = trim($data['patient_name'] ?? '');
    $department = trim($data['department'] ?? '');

    if (empty($patient_name) || empty($department)) {
        sendResponse(false, 'Patient name and department are required');
    }

    $stmt = $conn->prepare("SELECT id FROM tokens WHERE user_id = ? AND status = 'Waiting'");
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $stmt->store_result();
    if ($stmt->num_rows > 0) {
        sendResponse(false, 'You already have an active token waiting. Please check Live Queue.');
    }

    $token_number = 'TKN-' . strtoupper(substr(uniqid(), -4)) . rand(10, 99);

    $stmt = $conn->prepare("INSERT INTO tokens (user_id, patient_name, department, token_number, status) VALUES (?, ?, ?, ?, 'Waiting')");
    $stmt->bind_param("isss", $user_id, $patient_name, $department, $token_number);

    if ($stmt->execute()) {
        sendResponse(true, 'Token generated successfully', ['token' => $token_number]);
    } else {
        sendResponse(false, 'Database error while generating token');
    }
} else {
    sendResponse(false, 'Invalid request method');
}
?>
