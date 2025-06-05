<?php
header('Content-Type: application/json');
$mysqli = new mysqli("localhost", "db_user", "db_pass", "db_name");
if ($mysqli->connect_errno) {
    echo json_encode(["error" => "Failed to connect to MySQL"]);
    exit();
}
$result = $mysqli->query("SELECT * FROM resource_hub");
$hubs = [];
while ($row = $result->fetch_assoc()) {
    $hubs[] = $row;
}
echo json_encode($hubs);
$mysqli->close();
?>
