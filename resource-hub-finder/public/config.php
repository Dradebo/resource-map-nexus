<?php
// Database configuration for cPanel hosting
// Load from environment variables or use defaults

$db_config = [
    'host' => $_ENV['DB_HOST'] ?? 'localhost',
    'database' => $_ENV['DB_NAME'] ?? 'kii_resource_hub_finder',
    'username' => $_ENV['DB_USER'] ?? 'kii_database_user',
    'password' => $_ENV['DB_PASS'] ?? 'your_database_password',
    'charset' => 'utf8mb4'
];

// Development fallback - remove in production
if (!isset($_ENV['DB_HOST']) && file_exists(__DIR__ . '/.env.production')) {
    $env_file = file_get_contents(__DIR__ . '/.env.production');
    $lines = explode("\n", $env_file);
    foreach ($lines as $line) {
        if (strpos($line, '=') !== false && !str_starts_with($line, '#')) {
            list($key, $value) = explode('=', $line, 2);
            $_ENV[trim($key)] = trim($value);
        }
    }
    
    // Reload config with env values
    $db_config = [
        'host' => $_ENV['DB_HOST'] ?? 'localhost',
        'database' => $_ENV['DB_NAME'] ?? 'kii_resource_hub_finder',
        'username' => $_ENV['DB_USER'] ?? 'kii_database_user',
        'password' => $_ENV['DB_PASS'] ?? 'your_database_password',
        'charset' => 'utf8mb4'
    ];
}

// Email configuration
$email_config = [
    'smtp_host' => $_ENV['SMTP_HOST'] ?? 'mail.kii-impact.org',
    'smtp_port' => $_ENV['SMTP_PORT'] ?? 587,
    'smtp_user' => $_ENV['SMTP_USER'] ?? 'noreply@kii-impact.org',
    'smtp_pass' => $_ENV['SMTP_PASS'] ?? 'your_email_password',
    'from_email' => $_ENV['FROM_EMAIL'] ?? 'noreply@kii-impact.org',
    'from_name' => $_ENV['FROM_NAME'] ?? 'Resource Hub Finder'
];

// Application settings
$app_config = [
    'app_name' => $_ENV['APP_NAME'] ?? 'Resource Hub Finder',
    'app_url' => $_ENV['APP_URL'] ?? 'https://kii-impact.org/hub',
    'admin_email' => $_ENV['ADMIN_EMAIL'] ?? 'admin@kii-impact.org'
];

// Create database connection
function getDbConnection() {
    global $db_config;
    
    try {
        $dsn = "mysql:host={$db_config['host']};dbname={$db_config['database']};charset={$db_config['charset']}";
        $pdo = new PDO($dsn, $db_config['username'], $db_config['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
        return $pdo;
    } catch (PDOException $e) {
        error_log("Database connection failed: " . $e->getMessage());
        http_response_code(500);
        echo json_encode(['error' => 'Database connection failed', 'details' => $e->getMessage()]);
        exit;
    }
}

// CORS headers for API endpoints
function setCorsHeaders() {
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    header('Content-Type: application/json');
    
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(200);
        exit;
    }
}
?>