<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");
session_start();

if (!isLoggedIn()) {
    sendResponse(false, 'You must be logged in to book an appointment.');
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents("php://input"), true);
    $user_id = $_SESSION['user_id'];
    $doctor_id = $data['doctor_id'] ?? null;

    if (!$doctor_id) {
        sendResponse(false, 'Missing doctor selection.');
        exit;
    }

    // Default appointment date: tomorrow
    $appointment_date = date('Y-m-d', strtotime('+1 day'));

    $stmt = $conn->prepare("INSERT INTO appointments (user_id, doctor_id, appointment_date, status) VALUES (?, ?, ?, 'Pending')");
    $stmt->bind_param("iis", $user_id, $doctor_id, $appointment_date);

    if ($stmt->execute()) {
        sendResponse(true, 'Appointment booked successfully for ' . $appointment_date . '. Status: Pending.');
    } else {
        sendResponse(false, 'Database error while booking appointment.');
    }
} else {
    sendResponse(false, 'Invalid request method.');
}
?>
