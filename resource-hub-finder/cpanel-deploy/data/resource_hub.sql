CREATE TABLE resource_hub (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  address VARCHAR(255),
  latitude DOUBLE,
  longitude DOUBLE,
  website VARCHAR(255),
  email VARCHAR(255),
  phone VARCHAR(50),
  location VARCHAR(255),
  resource_type TEXT,
  status VARCHAR(20),
  createdAt DATETIME,
  updatedAt DATETIME
);
