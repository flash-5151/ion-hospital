<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");
session_start();

if (!isLoggedIn()) {
    sendResponse(false, 'Not logged in');
    exit;
}

$user_id = $_SESSION['user_id'];

$query = "SELECT a.id, d.name as doctor_name, d.dept, a.appointment_date, a.status 
          FROM appointments a 
          JOIN doctors d ON a.doctor_id = d.id 
          WHERE a.user_id = ? 
          ORDER BY a.appointment_date DESC";

$stmt = $conn->prepare($query);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$appointments = [];
while ($row = $result->fetch_assoc()) {
    $appointments[] = $row;
}

sendResponse(true, 'Appointments fetched', $appointments);
?>
