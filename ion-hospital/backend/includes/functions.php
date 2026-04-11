<?php
// backend/includes/functions.php

session_start();

function sendResponse($success, $message, $data = []) {
    echo json_encode(['success' => $success, 'message' => $message, 'data' => $data]);
    exit;
}

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}
?>
