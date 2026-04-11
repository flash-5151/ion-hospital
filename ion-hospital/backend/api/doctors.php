<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");

$query = "SELECT id, name, dept, image, experience, description, qualifications, timings, rating FROM doctors";
$result = $conn->query($query);

$doctors = [];
if ($result && $result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        $doctors[] = $row;
    }
}

echo json_encode($doctors);
?>
