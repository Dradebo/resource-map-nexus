#!/bin/bash

# cPanel Deployment Script for Resource Hub Finder
# This script builds the Next.js app for static export and prepares it for cPanel hosting

echo "🚀 Starting cPanel deployment process..."

# Check if Node.js and npm are available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build the Next.js application for static export
echo "🔨 Building Next.js application..."
npm run build

# Check if build was successful
if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please check the errors above."
    exit 1
fi

# Create deployment directory
echo "📁 Creating deployment directory..."
rm -rf cpanel-deploy
mkdir -p cpanel-deploy

# Copy static files from Next.js build
echo "📋 Copying Next.js static files..."
cp -r out/* cpanel-deploy/

# Copy PHP backend files
echo "🐘 Copying PHP backend files..."
cp public/*.php cpanel-deploy/

# Copy database files
echo "🗄️ Copying database files..."
mkdir -p cpanel-deploy/data
cp data/*.sql cpanel-deploy/data/

# Create .htaccess for proper routing
echo "⚙️ Creating .htaccess file..."
cat > cpanel-deploy/.htaccess << 'EOF'
# Enable rewrite engine
RewriteEngine On

# Handle Next.js static files
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteCond %{REQUEST_URI} !^/hub/.*\.php$
RewriteRule ^hub/(.*)$ /hub/$1 [L]

# Handle PHP API endpoints
RewriteCond %{REQUEST_FILENAME} !-f
RewriteRule ^hub/api/(.*)$ /hub/$1.php [L,QSA]

# Security headers
<IfModule mod_headers.c>
    Header always set X-Content-Type-Options nosniff
    Header always set X-Frame-Options DENY
    Header always set X-XSS-Protection "1; mode=block"
    Header always set Referrer-Policy "strict-origin-when-cross-origin"
</IfModule>

# Compress files
<IfModule mod_deflate.c>
    AddOutputFilterByType DEFLATE text/plain
    AddOutputFilterByType DEFLATE text/html
    AddOutputFilterByType DEFLATE text/xml
    AddOutputFilterByType DEFLATE text/css
    AddOutputFilterByType DEFLATE application/xml
    AddOutputFilterByType DEFLATE application/xhtml+xml
    AddOutputFilterByType DEFLATE application/rss+xml
    AddOutputFilterByType DEFLATE application/javascript
    AddOutputFilterByType DEFLATE application/x-javascript
</IfModule>

# Cache static assets
<IfModule mod_expires.c>
    ExpiresActive on
    ExpiresByType text/css "access plus 1 year"
    ExpiresByType application/javascript "access plus 1 year"
    ExpiresByType image/png "access plus 1 year"
    ExpiresByType image/jpg "access plus 1 year"
    ExpiresByType image/jpeg "access plus 1 year"
    ExpiresByType image/gif "access plus 1 year"
    ExpiresByType image/svg+xml "access plus 1 year"
</IfModule>
EOF

# Create database configuration file for PHP
echo "🔧 Creating database configuration..."
cat > cpanel-deploy/config.php << 'EOF'
<?php
// Database configuration for cPanel hosting
// Update these values with your actual cPanel database credentials

$db_config = [
    'host' => 'localhost',
    'database' => 'your_database_name',
    'username' => 'your_database_user',
    'password' => 'your_database_password',
    'charset' => 'utf8mb4'
];

// Email configuration
$email_config = [
    'smtp_host' => 'mail.yourdomain.com',
    'smtp_port' => 587,
    'smtp_user' => 'noreply@yourdomain.com',
    'smtp_pass' => 'your_email_password',
    'from_email' => 'noreply@yourdomain.com',
    'from_name' => 'Resource Hub Finder'
];

// Application settings
$app_config = [
    'app_name' => 'Resource Hub Finder',
    'app_url' => 'https://yourdomain.com/hub',
    'admin_email' => 'admin@yourdomain.com'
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
        echo json_encode(['error' => 'Database connection failed']);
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
EOF

# Create deployment instructions
echo "📝 Creating deployment instructions..."
cat > cpanel-deploy/DEPLOYMENT_INSTRUCTIONS.md << 'EOF'
# cPanel Deployment Instructions

## Prerequisites
1. cPanel hosting account with PHP 7.4+ and MySQL support
2. Access to File Manager or FTP
3. Database creation privileges

## Deployment Steps

### 1. Upload Files
1. Upload all files from this `cpanel-deploy` folder to your cPanel public_html directory
2. If deploying to a subdirectory, upload to `public_html/hub/`

### 2. Database Setup
1. Create a new MySQL database in cPanel
2. Import the SQL file: `data/prd_schema.sql`
3. Update database credentials in `config.php`

### 3. Configuration
1. Edit `config.php` with your actual database credentials
2. Update email settings in `config.php`
3. Update domain URLs in the configuration

### 4. File Permissions
Set the following permissions:
- PHP files: 644
- Directories: 755
- .htaccess: 644

### 5. Testing
1. Visit your domain/hub to test the application
2. Test hub registration functionality
3. Test admin dashboard access

## Troubleshooting

### Common Issues
1. **500 Internal Server Error**: Check file permissions and PHP error logs
2. **Database Connection Failed**: Verify database credentials in config.php
3. **CORS Errors**: Ensure setCorsHeaders() is called in PHP files
4. **Routing Issues**: Verify .htaccess file is uploaded and mod_rewrite is enabled

### File Structure
```
public_html/hub/
├── index.html (Next.js homepage)
├── admin/
├── hubs/
├── map/
├── register/
├── *.php (API endpoints)
├── config.php (database configuration)
├── .htaccess (routing rules)
└── data/
    └── prd_schema.sql
```

## Support
For issues, check the PHP error logs in cPanel or contact your hosting provider.
EOF

# Create a zip file for easy upload
echo "📦 Creating deployment package..."
cd cpanel-deploy
zip -r ../cpanel-deployment.zip .
cd ..

echo "✅ Deployment package created successfully!"
echo ""
echo "📋 Next steps:"
echo "1. Upload 'cpanel-deployment.zip' to your cPanel File Manager"
echo "2. Extract the zip file in your public_html directory (or subdirectory)"
echo "3. Follow the instructions in DEPLOYMENT_INSTRUCTIONS.md"
echo "4. Update config.php with your database credentials"
echo "5. Import the database schema from data/prd_schema.sql"
echo ""
echo "🎉 Your Resource Hub Finder is ready for cPanel deployment!"
