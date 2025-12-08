<?php
header('Content-Type: text/plain'); // Set content type to plain text for easier debugging

$mysqli = new mysqli("db", "db_user", "db_pass", "resource_hub_db");
if ($mysqli->connect_errno) {
    die("Failed to connect to MySQL: " . $mysqli->connect_error);
}

$file = fopen("../data/resource_hub.csv", "r");
if (!$file) {
    die("Failed to open CSV file.");
}

// Skip header row
fgetcsv($file);

$imported_count = 0;
$errors = [];

while (($data = fgetcsv($file)) !== FALSE) {
    // Assuming CSV columns are: id,name,description,website,email,phone,address,location,resource_type,status,createdAt,updatedAt
    // And DB columns are: id,name,description,type,target_groups,address,latitude,longitude,website,email,phone,photos,status,rejection_reason,reviewed_by,reviewed_at,submitted_at,created_at,updated_at

    // Map CSV data to DB columns
    $name = $mysqli->real_escape_string($data[1]);
    $description = $mysqli->real_escape_string($data[2]);
    $website = $mysqli->real_escape_string($data[3]);
    $email = $mysqli->real_escape_string($data[4]);
    $phone = $mysqli->real_escape_string($data[5]);
    $address = $mysqli->real_escape_string($data[6]);
    $location = $mysqli->real_escape_string($data[7]);
    $type = $mysqli->real_escape_string($data[8]); // resource_type in CSV maps to type in DB
    $status = $mysqli->real_escape_string($data[9]);
    $createdAt = $mysqli->real_escape_string($data[10]);
    $updatedAt = $mysqli->real_escape_string($data[11]);

    // For now, latitude and longitude are NULL, photos is NULL, target_groups is NULL
    $sql = "INSERT INTO resource_hubs (name, description, website, email, phone, address, location, type, status, created_at, updated_at, latitude, longitude, photos, target_groups) VALUES (
        '$name',
        '$description',
        '$website',
        '$email',
        '$phone',
        '$address',
        '$location',
        '$type',
        '$status',
        '$createdAt',
        '$updatedAt',
        NULL,
        NULL,
        NULL,
        NULL
    )";

    if ($mysqli->query($sql) === TRUE) {
        $imported_count++;
    } else {
        $errors[] = "Error inserting row: " . $mysqli->error . " (Data: " . implode(",", $data) . ")";
    }
}

fclose($file);
$mysqli->close();

echo "Import complete.\n";
echo "Rows imported: " . $imported_count . "\n";
if (!empty($errors)) {
    echo "Errors:\n";
    foreach ($errors as $error) {
        echo "- " . $error . "\n";
    }
}
?>
