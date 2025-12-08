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
if (empty($input['hub_id']) || empty($input['email_type'])) {
    http_response_code(400);
    echo json_encode(["error" => "Missing required fields: hub_id and email_type"]);
    exit();
}

$hub_id = intval($input['hub_id']);
$email_type = trim($input['email_type']);
$rejection_reason = isset($input['rejection_reason']) ? trim($input['rejection_reason']) : '';

// Validate email type
$valid_types = ['registration', 'approval', 'rejection'];
if (!in_array($email_type, $valid_types)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid email type. Must be: " . implode(', ', $valid_types)]);
    exit();
}

// Connect to database
$mysqli = new mysqli("db", "db_user", "db_pass", "resource_hub_db");
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Get hub details
$stmt = $mysqli->prepare("SELECT name, email, status, submitted_at FROM resource_hubs WHERE id = ?");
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

// Prepare email content based on type
$subject = "";
$message = "";
$to_email = $hub['email'];
$hub_name = $hub['name'];

switch ($email_type) {
    case 'registration':
        $subject = "Hub Registration Received - " . $hub_name;
        $message = "
Dear $hub_name Team,

Thank you for registering your hub with Resource Hub Finder!

We have received your registration and it is currently under review. Our team will review your submission and get back to you within 2-3 business days.

Hub Details:
- Name: $hub_name
- Email: {$hub['email']}
- Submitted: {$hub['submitted_at']}

You will receive another email once your hub has been reviewed.

Best regards,
Resource Hub Finder Team
        ";
        break;
        
    case 'approval':
        $subject = "Hub Approved - Welcome to Resource Hub Finder!";
        $message = "
Dear $hub_name Team,

Congratulations! Your hub registration has been approved and is now live on Resource Hub Finder.

Your hub is now visible to entrepreneurs and other users looking for resources in your area. You can view your hub listing at: [Hub URL will be added here]

What's next?
- Keep your contact information up to date
- Respond promptly to inquiries from entrepreneurs
- Consider updating your services and description as needed

Thank you for joining our community!

Best regards,
Resource Hub Finder Team
        ";
        break;
        
    case 'rejection':
        $subject = "Hub Registration Update - " . $hub_name;
        $message = "
Dear $hub_name Team,

Thank you for your interest in joining Resource Hub Finder.

After reviewing your registration, we are unable to approve your hub at this time for the following reason:

$rejection_reason

If you believe this decision was made in error or if you would like to address the concerns raised, please feel free to contact us or submit a new registration with the necessary corrections.

We appreciate your understanding and encourage you to reapply once the issues have been addressed.

Best regards,
Resource Hub Finder Team
        ";
        break;
}

// For development/testing, we'll simulate email sending
// In production, this would integrate with a real email service like SendGrid, AWS SES, etc.

$email_sent = true; // Simulate successful email sending

if ($email_sent) {
    // Log email in database
    $log_stmt = $mysqli->prepare("
        INSERT INTO email_logs (hub_id, email_type, recipient_email, sent_at, status) 
        VALUES (?, ?, ?, NOW(), 'sent')
    ");
    $log_stmt->bind_param("iss", $hub_id, $email_type, $to_email);
    $log_stmt->execute();
    $log_stmt->close();
    
    // Log to error log for development
    error_log("Email sent: Type=$email_type, Hub=$hub_name, To=$to_email");
    
    echo json_encode([
        "success" => true,
        "message" => "Email notification sent successfully",
        "email_type" => $email_type,
        "recipient" => $to_email,
        "hub_id" => $hub_id,
        "subject" => $subject
    ]);
} else {
    // Log failed email
    $log_stmt = $mysqli->prepare("
        INSERT INTO email_logs (hub_id, email_type, recipient_email, sent_at, status) 
        VALUES (?, ?, ?, NOW(), 'failed')
    ");
    $log_stmt->bind_param("iss", $hub_id, $email_type, $to_email);
    $log_stmt->execute();
    $log_stmt->close();
    
    http_response_code(500);
    echo json_encode(["error" => "Failed to send email notification"]);
}

$mysqli->close();

// Function to send actual email (to be implemented with real email service)
function sendEmail($to, $subject, $message) {
    // This is a placeholder for actual email sending
    // In production, integrate with:
    // - SendGrid API
    // - AWS SES
    // - PHPMailer with SMTP
    // - Or cPanel's built-in mail function
    
    // For now, just return true to simulate success
    return true;
}
?>
