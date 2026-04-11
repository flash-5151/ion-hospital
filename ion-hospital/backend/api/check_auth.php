<?php
require_once '../db_connection.php';
require_once '../includes/functions.php';

header("Content-Type: application/json");

if (isLoggedIn()) {
    sendResponse(true, 'Authenticated', ['username' => $_SESSION['username']]);
} else {
    sendResponse(false, 'Not authenticated');
}
?>