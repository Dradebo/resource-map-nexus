<?php
header('Content-Type: application/json');
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit();
}

// Get query parameters
$status = isset($_GET['status']) ? $_GET['status'] : 'pending';
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 50;
$offset = isset($_GET['offset']) ? intval($_GET['offset']) : 0;
$search = isset($_GET['search']) ? trim($_GET['search']) : '';

// Validate status
$valid_statuses = ['pending', 'approved', 'rejected', 'all'];
if (!in_array($status, $valid_statuses)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid status parameter"]);
    exit();
}

// Connect to database
$mysqli = new mysqli("db", "db_user", "db_pass", "resource_hub_db");
if ($mysqli->connect_errno) {
    http_response_code(500);
    echo json_encode(["error" => "Database connection failed"]);
    exit();
}

// Build query
$where_conditions = [];
$params = [];
$types = "";

// Status filter
if ($status !== 'all') {
    $where_conditions[] = "status = ?";
    $params[] = $status;
    $types .= "s";
}

// Search filter
if (!empty($search)) {
    $where_conditions[] = "(name LIKE ? OR email LIKE ? OR address LIKE ?)";
    $search_param = "%$search%";
    $params[] = $search_param;
    $params[] = $search_param;
    $params[] = $search_param;
    $types .= "sss";
}

$where_clause = !empty($where_conditions) ? "WHERE " . implode(" AND ", $where_conditions) : "";

// Get total count
$count_query = "SELECT COUNT(*) as total FROM resource_hubs $where_clause";
$count_stmt = $mysqli->prepare($count_query);
if (!empty($params)) {
    $count_stmt->bind_param($types, ...$params);
}
$count_stmt->execute();
$count_result = $count_stmt->get_result();
$total_count = $count_result->fetch_assoc()['total'];
$count_stmt->close();

// Get hubs with pagination
$query = "
    SELECT 
        id, name, description, type, target_groups, address, 
        latitude, longitude, website, email, phone, status,
        rejection_reason, reviewed_by, reviewed_at, submitted_at,
        created_at, updated_at
    FROM resource_hubs 
    $where_clause 
    ORDER BY submitted_at DESC 
    LIMIT ? OFFSET ?
";

$stmt = $mysqli->prepare($query);

// Add limit and offset to params
$params[] = $limit;
$params[] = $offset;
$types .= "ii";

$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$hubs = [];
while ($row = $result->fetch_assoc()) {
    // Convert numeric strings to appropriate types
    $row['id'] = intval($row['id']);
    $row['latitude'] = $row['latitude'] ? floatval($row['latitude']) : null;
    $row['longitude'] = $row['longitude'] ? floatval($row['longitude']) : null;
    $row['reviewed_by'] = $row['reviewed_by'] ? intval($row['reviewed_by']) : null;
    
    $hubs[] = $row;
}

$stmt->close();
$mysqli->close();

// Return response with pagination info
echo json_encode([
    "success" => true,
    "data" => $hubs,
    "pagination" => [
        "total" => intval($total_count),
        "limit" => $limit,
        "offset" => $offset,
        "has_more" => ($offset + $limit) < $total_count
    ],
    "filters" => [
        "status" => $status,
        "search" => $search
    ]
]);
?>
