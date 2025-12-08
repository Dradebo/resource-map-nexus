<?php
require_once 'config.php';

header('Content-Type: text/plain');
echo "Resource Hub Import Script\n";
echo "==========================\n\n";

try {
    // Get database connection
    $pdo = getDbConnection();
    echo "✓ Database connection established\n";

    // Check if CSV file exists
    $csvFile = __DIR__ . '/../data/resource_hub.csv';
    if (!file_exists($csvFile)) {
        throw new Exception("CSV file not found at: " . $csvFile);
    }
    echo "✓ CSV file found: " . $csvFile . "\n";

    // Open CSV file
    $file = fopen($csvFile, 'r');
    if (!$file) {
        throw new Exception("Failed to open CSV file");
    }

    // Read header row to understand structure
    $headers = fgetcsv($file);
    echo "✓ CSV headers: " . implode(', ', $headers) . "\n\n";

    // Prepare insert statement for resource_hubs table
    $sql = "INSERT INTO resource_hubs (
        name, description, website, email, phone, address, type, status, 
        latitude, longitude, target_groups, submitted_at, created_at, updated_at
    ) VALUES (
        :name, :description, :website, :email, :phone, :address, :type, :status,
        :latitude, :longitude, :target_groups, :submitted_at, :created_at, :updated_at
    )";
    
    $stmt = $pdo->prepare($sql);

    $imported_count = 0;
    $errors = [];
    $row_number = 1; // Start at 1 since we skip header

    echo "Starting import...\n";
    echo "==================\n";

    while (($data = fgetcsv($file)) !== FALSE) {
        $row_number++;
        
        try {
            // Map CSV columns to database fields
            // CSV: id,name,description,website,email,phone,address,location,resource_type,status,createdAt,updatedAt
            $name = trim($data[1]);
            $description = trim($data[2]);
            $website = trim($data[3]);
            $email = trim($data[4]);
            $phone = trim($data[5]);
            $address = trim($data[6]);
            $location = trim($data[7]); // This was the location field, we'll use it for coordinates if possible
            $resource_type = trim($data[8]);
            $status = trim($data[9]);
            $created_at = $data[10];
            $updated_at = $data[11];

            // Convert resource_type to target_groups (basic mapping)
            $target_groups = null;
            if (!empty($resource_type)) {
                // Convert resource types to probable target groups
                $resource_types_array = explode(',', $resource_type);
                $probable_targets = [];
                
                foreach ($resource_types_array as $type) {
                    $type = trim($type);
                    switch (strtolower($type)) {
                        case 'training':
                            $probable_targets[] = 'Students';
                            $probable_targets[] = 'Entrepreneurs';
                            break;
                        case 'mentorship':
                            $probable_targets[] = 'Entrepreneurs';
                            $probable_targets[] = 'Youth';
                            break;
                        case 'funding':
                            $probable_targets[] = 'Entrepreneurs';
                            $probable_targets[] = 'SMEs';
                            break;
                        case 'networking':
                            $probable_targets[] = 'Entrepreneurs';
                            $probable_targets[] = 'Professionals';
                            break;
                        case 'workspace':
                            $probable_targets[] = 'Entrepreneurs';
                            $probable_targets[] = 'Freelancers';
                            break;
                        default:
                            $probable_targets[] = 'Entrepreneurs';
                    }
                }
                
                $target_groups = implode(',', array_unique($probable_targets));
            }

            // Try to extract coordinates from location if it contains lat/lng
            $latitude = null;
            $longitude = null;
            
            // For now, set default coordinates for major Ugandan cities
            if (stripos($location, 'kampala') !== false) {
                $latitude = 0.3476;
                $longitude = 32.5825;
            } elseif (stripos($location, 'wakiso') !== false) {
                $latitude = 0.4040;
                $longitude = 32.4597;
            } elseif (stripos($location, 'arua') !== false) {
                $latitude = 3.0330;
                $longitude = 30.9110;
            }

            // Insert into database
            $result = $stmt->execute([
                ':name' => $name,
                ':description' => $description,
                ':website' => $website,
                ':email' => $email,
                ':phone' => $phone,
                ':address' => $address,
                ':type' => $resource_type,
                ':status' => $status,
                ':latitude' => $latitude,
                ':longitude' => $longitude,
                ':target_groups' => $target_groups,
                ':submitted_at' => $created_at,
                ':created_at' => $created_at,
                ':updated_at' => $updated_at
            ]);

            if ($result) {
                $imported_count++;
                echo "✓ Row {$row_number}: {$name}\n";
            }

        } catch (Exception $e) {
            $errors[] = "Row {$row_number}: " . $e->getMessage() . " (Data: " . implode(',', array_slice($data, 0, 3)) . "...)";
            echo "✗ Row {$row_number}: Error - " . $e->getMessage() . "\n";
        }
    }

    fclose($file);

    echo "\n";
    echo "Import Summary\n";
    echo "==============\n";
    echo "Total rows processed: " . ($row_number - 1) . "\n";
    echo "Successfully imported: " . $imported_count . "\n";
    echo "Errors: " . count($errors) . "\n";

    if (!empty($errors)) {
        echo "\nError Details:\n";
        foreach ($errors as $error) {
            echo "- " . $error . "\n";
        }
    }

    if ($imported_count > 0) {
        echo "\n✓ Import completed successfully!\n";
        echo "Your resource hubs should now be visible on the website.\n";
    }

} catch (Exception $e) {
    echo "✗ Import failed: " . $e->getMessage() . "\n";
    echo "Please check your database configuration and try again.\n";
}
?>