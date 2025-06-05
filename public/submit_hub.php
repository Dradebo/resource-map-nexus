<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Get POST data (JSON or form-encoded)
$input = file_get_contents('php://input');
$data = json_decode($input, true);
if (!$data) {
    $data = $_POST;
}

// Basic validation (add more as needed)
$required = ['name', 'type', 'address', 'description', 'website', 'email', 'phone', 'location'];
foreach ($required as $field) {
    if (empty($data[$field])) {
        http_response_code(400);
        echo json_encode(['error' => "Missing field: $field"]);
        exit();
    }
}

// Prepare new hub entry
$newHub = [
    'id' => uniqid(),
    'name' => $data['name'],
    'type' => $data['type'],
    'address' => $data['address'],
    'created_at' => date('Y-m-d H:i:s'),
    'latitude' => null,
    'longitude' => null,
    'description' => $data['description'],
    'website' => $data['website'],
    'email' => $data['email'],
    'phone' => $data['phone'],
    'location' => $data['location'],
    'status' => 'pending'
];

$pendingFile = __DIR__ . '/pending_hubs.json';
$pending = file_exists($pendingFile) ? json_decode(file_get_contents($pendingFile), true) : [];
$pending[] = $newHub;
file_put_contents($pendingFile, json_encode($pending, JSON_PRETTY_PRINT));

echo json_encode(['success' => true, 'message' => 'Submission received and pending approval.']);
