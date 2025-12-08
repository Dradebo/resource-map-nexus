<?php
require_once 'config.php';

// Set CORS headers
setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (json_last_error() !== JSON_ERROR_NONE) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid JSON format", "details" => json_last_error_msg()]);
    exit();
}

// Validate required fields with descriptive messages
$required_fields = [
    'name' => 'Organization name is required',
    'description' => 'Description is required', 
    'type' => 'Organization type is required',
    'address' => 'Address is required',
    'email' => 'Email address is required'
];

foreach ($required_fields as $field => $message) {
    if (empty($input[$field])) {
        http_response_code(400);
        echo json_encode(["error" => $message, "field" => $field]);
        exit();
    }
}

// Sanitize inputs
$name = trim($input['name']);
$description = trim($input['description']);
$type = trim($input['type']);
$target_groups = isset($input['target_groups']) ? trim($input['target_groups']) : '';
$address = trim($input['address']);
$latitude = isset($input['latitude']) ? floatval($input['latitude']) : null;
$longitude = isset($input['longitude']) ? floatval($input['longitude']) : null;
$website = isset($input['website']) ? trim($input['website']) : '';
$email = trim($input['email']);
$phone = isset($input['phone']) ? trim($input['phone']) : '';

// Validate email
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["error" => "Please enter a valid email address", "field" => "email"]);
    exit();
}

// Validate website URL if provided
if (!empty($website)) {
    // Add protocol if missing
    if (!preg_match('/^https?:\/\//', $website)) {
        $website = 'https://' . $website;
    }
    
    if (!filter_var($website, FILTER_VALIDATE_URL)) {
        http_response_code(400);
        echo json_encode(["error" => "Please enter a valid website URL", "field" => "website"]);
        exit();
    }
}

// Validate description length
if (strlen($description) < 100) {
    http_response_code(400);
    echo json_encode([
        "error" => "Description must be at least 100 characters long", 
        "field" => "description",
        "current_length" => strlen($description),
        "required_length" => 100
    ]);
    exit();
}

// Connect to database using config
try {
    $pdo = getDbConnection();
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed", "details" => $e->getMessage()]);
    exit();
}

// Check for duplicate email
try {
    $stmt = $pdo->prepare("SELECT id FROM resource_hubs WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->rowCount() > 0) {
        http_response_code(409);
        echo json_encode([
            "error" => "An organization with this email address is already registered", 
            "field" => "email"
        ]);
        exit();
    }
} catch (PDOException $e) {
    error_log("Database error checking duplicate email: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Database error occurred"]);
    exit();
}

// Insert new hub registration
try {
    $stmt = $pdo->prepare("
        INSERT INTO resource_hubs 
        (name, description, type, target_groups, address, latitude, longitude, website, email, phone, status, submitted_at) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', NOW())
    ");
    
    $stmt->execute([
        $name, $description, $type, $target_groups, $address, 
        $latitude, $longitude, $website, $email, $phone
    ]);
    
    $hub_id = $pdo->lastInsertId();
    
    // Log the registration
    error_log("New hub registration: ID $hub_id, Name: $name, Email: $email");
    
    echo json_encode([
        "success" => true,
        "message" => "Hub registration submitted successfully! You will receive an email confirmation once reviewed.",
        "hub_id" => $hub_id,
        "status" => "pending"
    ]);
    
} catch (PDOException $e) {
    error_log("Database error inserting hub: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(["error" => "Failed to submit registration. Please try again."]);
}
?>
