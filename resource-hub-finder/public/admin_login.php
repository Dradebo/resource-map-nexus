<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

try {
    // Get JSON input
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON input');
    }
    
    $username = trim($input['username'] ?? '');
    $password = trim($input['password'] ?? '');
    
    if (empty($username) || empty($password)) {
        throw new Exception('Username and password are required');
    }
    
    // Admin credentials (in production, these should be stored securely in database with hashed passwords)
    $admin_credentials = [
        'admin' => 'admin123',  // Default admin credentials
        'superadmin' => 'super123',  // Super admin credentials
        'hubadmin' => 'hub456'   // Hub admin credentials
    ];
    
    // Check credentials
    if (!isset($admin_credentials[$username]) || $admin_credentials[$username] !== $password) {
        // Add a small delay to prevent brute force attacks
        sleep(1);
        throw new Exception('Invalid username or password');
    }
    
    // Generate a simple token (in production, use proper JWT or session management)
    $token = base64_encode($username . ':' . time() . ':' . bin2hex(random_bytes(16)));
    
    // Log successful login (optional)
    $log_entry = date('Y-m-d H:i:s') . " - Admin login: $username from " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . "\n";
    file_put_contents('admin_login.log', $log_entry, FILE_APPEND | LOCK_EX);
    
    echo json_encode([
        'success' => true,
        'token' => $token,
        'username' => $username,
        'message' => 'Login successful'
    ]);
    
} catch (Exception $e) {
    // Log failed login attempt
    $log_entry = date('Y-m-d H:i:s') . " - Failed login attempt: " . ($username ?? 'unknown') . " from " . ($_SERVER['REMOTE_ADDR'] ?? 'unknown') . " - " . $e->getMessage() . "\n";
    file_put_contents('admin_login.log', $log_entry, FILE_APPEND | LOCK_EX);
    
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
