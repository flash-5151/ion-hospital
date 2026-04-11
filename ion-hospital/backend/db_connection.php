<?php
$host = 'localhost';
$db = 'ION_HOSPITAL_DB';
$user = 'root'; // Replace with your MySQL username
$pass = 'root';     // Replace with your MySQL password

$conn = new mysqli($host, $user, $pass, $db);

if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}
?>