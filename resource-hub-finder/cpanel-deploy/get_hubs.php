<?php
// Include database configuration
require_once 'config.php';

// Set CORS headers
setCorsHeaders();

try {
    $pdo = getDbConnection();
    
    // Query only approved hubs for public display
    $stmt = $pdo->prepare("SELECT * FROM resource_hubs WHERE status = 'approved' ORDER BY created_at DESC");
    $stmt->execute();
    $hubs = $stmt->fetchAll();
    
    echo json_encode($hubs);
    
} catch (Exception $e) {
    error_log("Error in get_hubs.php: " . $e->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Failed to fetch hubs']);
}
?>
