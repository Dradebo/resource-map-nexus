-- Add coordinates to resources table
ALTER TABLE resources
ADD COLUMN latitude DECIMAL(10, 8),
ADD COLUMN longitude DECIMAL(11, 8);

-- Add index for faster geospatial queries
CREATE INDEX idx_resources_coordinates ON resources (latitude, longitude); 