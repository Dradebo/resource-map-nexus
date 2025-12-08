<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

// Validate required fields
if (empty($input['hub_id']) || empty($input['action'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing required fields: hub_id and action"]);
    exit();
}

$hub_id = intval($input['hub_id']);
$action = trim($input['action']);
$rejection_reason = isset($input['rejection_reason']) ? trim($input['rejection_reason']) : '';
$admin_id = isset($input['admin_id']) ? intval($input['admin_id']) : 1; // Default admin ID for now

// Validate action
if (!in_array($action, ['approve', 'reject'])) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid action. Must be 'approve' or 'reject'"]);
    exit();
}

// Validate rejection reason if rejecting
if ($action === 'reject' && empty($rejection_reason)) {
    http_response_code(400);
    echo json_encode(["error" => "Rejection reason is required when rejecting a hub"]);
    exit();
}

// Connect to database
$mysqli = new mysqli("db", "db_user", "db_pass", "resource_hub_db");
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Check if hub exists and is pending
$stmt = $mysqli->prepare("SELECT id, name, email, status FROM resource_hubs WHERE id = ?");
$stmt->bind_param("i", $hub_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(["error" => "Hub not found"]);
    $stmt->close();
    $mysqli->close();
    exit();
}

$hub = $result->fetch_assoc();
$stmt->close();

if ($hub['status'] !== 'pending') {
    http_response_code(400);
    echo json_encode(["error" => "Hub is not in pending status. Current status: " . $hub['status']]);
    $mysqli->close();
    exit();
}

// Update hub status
$new_status = $action === 'approve' ? 'approved' : 'rejected';

if ($action === 'approve') {
    $stmt = $mysqli->prepare("
        UPDATE resource_hubs 
        SET status = ?, reviewed_by = ?, reviewed_at = NOW(), updated_at = NOW()
        WHERE id = ?
    ");
    $stmt->bind_param("sii", $new_status, $admin_id, $hub_id);
} else {
    $stmt = $mysqli->prepare("
        UPDATE resource_hubs 
        SET status = ?, rejection_reason = ?, reviewed_by = ?, reviewed_at = NOW(), updated_at = NOW()
        WHERE id = ?
    ");
    $stmt->bind_param("ssii", $new_status, $rejection_reason, $admin_id, $hub_id);
}

if ($stmt->execute()) {
    // Log the action
    $log_message = "Hub $action: ID $hub_id, Name: {$hub['name']}, Email: {$hub['email']}, Admin: $admin_id";
    if ($action === 'reject') {
        $log_message .= ", Reason: $rejection_reason";
    }
    error_log($log_message);
    
    // Prepare response
    $response = [
        "success" => true,
        "message" => "Hub " . ($action === 'approve' ? 'approved' : 'rejected') . " successfully",
        "hub_id" => $hub_id,
        "new_status" => $new_status,
        "action" => $action,
        "reviewed_at" => date('Y-m-d H:i:s'),
        "reviewed_by" => $admin_id
    ];
    
    if ($action === 'reject') {
        $response['rejection_reason'] = $rejection_reason;
    }
    
    echo json_encode($response);
    
    // TODO: Send email notification to hub owner
    // This would be implemented in email_notification.php
    
} else {
    http_response_code(500);
    echo json_encode(["error" => "Failed to update hub status: " . $stmt->error]);
}

$stmt->close();
$mysqli->close();
?>
