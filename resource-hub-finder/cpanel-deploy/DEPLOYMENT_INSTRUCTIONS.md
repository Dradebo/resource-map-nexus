# cPanel Deployment Instructions

## Prerequisites
1. cPanel hosting account with PHP 7.4+ and MySQL support
2. Access to File Manager or FTP
3. Database creation privileges

## Deployment Steps

### 1. Upload Files - CRITICAL STRUCTURE
**The application has two deployment modes:**

#### Option A: Root Domain Deployment (Recommended)
- Upload ALL files from `cpanel-deploy` folder to your `public_html/` directory
- PHP files must be at domain root for API calls to work
- Frontend will be accessible at: `https://yourdomain.com/hub/`
- API endpoints will be at: `https://yourdomain.com/*.php`

#### Option B: Subdirectory Deployment (Requires Code Changes)
- Upload to `public_html/hub/` 
- **Requires updating all API calls in frontend code**
- Not recommended for production

### 2. Database Setup
1. Create a new MySQL database in cPanel (name: `kii_resource_hub_finder`)
2. Import the SQL file: `data/prd_schema.sql`
3. Copy `.env.production` to root and update with actual credentials:
   ```
   DB_HOST=localhost
   DB_NAME=kii_resource_hub_finder
   DB_USER=your_actual_db_user
   DB_PASS=your_actual_db_password
   ```

### 3. Configuration
1. Edit `config.php` with your actual database credentials
2. Update email settings in `config.php`
3. Ensure `.env.production` file is accessible by PHP

### 4. File Permissions
Set the following permissions:
- PHP files: 644
- Directories: 755
- .env.production: 600 (secure)

### 5. Testing
1. Visit `https://yourdomain.com/hub/` to test the application
2. Test hub registration: `https://yourdomain.com/submit_hub.php` should be accessible
3. Test hubs fetching: `https://yourdomain.com/get_hubs.php` should return JSON
4. Test admin dashboard access

## Troubleshooting

### API 404 Errors (Current Issue)
**Problem**: Frontend calls `/submit_hub.php` but gets 404
**Solution**: Ensure PHP files are at domain root, not in subdirectory
- ✅ Correct: `public_html/submit_hub.php` → `https://yourdomain.com/submit_hub.php`
- ❌ Incorrect: `public_html/hub/submit_hub.php` → `https://yourdomain.com/hub/submit_hub.php`

### Common Issues
1. **500 Internal Server Error**: Check file permissions and PHP error logs
2. **Database Connection Failed**: Verify database credentials in config.php
3. **CORS Errors**: Ensure setCorsHeaders() is called in PHP files
4. **404 on PHP files**: PHP files must be at domain root level

### Required File Structure
```
public_html/                    # Domain root
├── index.html                  # Next.js homepage at /hub/
├── hub/                        # Frontend routes
│   ├── admin.html
│   ├── hubs.html
│   ├── map.html
│   └── register/
├── submit_hub.php             # API endpoint (MUST be at root)
├── get_hubs.php              # API endpoint (MUST be at root)
├── get_pending_hubs.php      # API endpoint (MUST be at root)
├── hub_admin_action.php      # API endpoint (MUST be at root)
├── admin_login.php           # API endpoint (MUST be at root)
├── config.php                # Database configuration
├── .env.production           # Environment variables
└── data/
    └── prd_schema.sql
```

## Support
For issues, check the PHP error logs in cPanel or contact your hosting provider.
