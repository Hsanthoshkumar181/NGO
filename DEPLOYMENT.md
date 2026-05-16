# ImpactBridge AI - Deployment Guide

## 🚀 Quick Start Deployment

### Prerequisites
- Web server (Apache/Nginx)
- PHP 8.0 or higher
- MySQL 5.7 or higher
- Modern web browser

### Local Development Setup (XAMPP)

#### 1. Install XAMPP
- Download XAMPP from [https://www.apachefriends.org/](https://www.apachefriends.org/)
- Install and start Apache and MySQL services

#### 2. Setup Project
```bash
# Navigate to XAMPP htdocs directory
cd C:\xampp\htdocs  # Windows
cd /Applications/XAMPP/htdocs  # macOS
cd /opt/lampp/htdocs  # Linux

# Extract project files
# Copy all project files to: htdocs/impactbridge-ai/
```

#### 3. Database Setup
1. Open phpMyAdmin: `http://localhost/phpmyadmin`
2. Create new database: `impactbridge_ai`
3. Import SQL file: `database/impactbridge_ai.sql`
4. Verify tables are created successfully

#### 4. Configuration
Edit `config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USERNAME', 'root');
define('DB_PASSWORD', '');  // Usually empty for XAMPP
define('DB_NAME', 'impactbridge_ai');
```

#### 5. File Permissions
Create required directories:
```bash
mkdir assets/uploads
mkdir assets/uploads/images
mkdir assets/uploads/documents
mkdir cache
chmod 755 assets/uploads
chmod 755 cache
```

#### 6. Access Application
- Homepage: `http://localhost/impactbridge-ai/`
- Admin Panel: `http://localhost/impactbridge-ai/admin/`
- API Docs: `http://localhost/impactbridge-ai/api/`

### Production Deployment

#### 1. Shared Hosting (cPanel)

**Step 1: Upload Files**
```bash
# Via FTP or File Manager
# Upload all files to public_html/ or subdirectory
```

**Step 2: Database Setup**
1. Create MySQL database via cPanel
2. Create database user with full privileges
3. Import `database/impactbridge_ai.sql`
4. Update `config/database.php` with production credentials

**Step 3: Configuration**
```php
// config/database.php
define('DB_HOST', 'localhost');  // or provided host
define('DB_USERNAME', 'your_db_user');
define('DB_PASSWORD', 'your_db_password');
define('DB_NAME', 'your_db_name');
```

**Step 4: File Permissions**
```bash
chmod 755 assets/uploads
chmod 755 cache
chmod 644 *.php
chmod 644 *.html
chmod 644 *.css
chmod 644 *.js
```

#### 2. VPS/Dedicated Server (Ubuntu)

**Step 1: Server Setup**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install LAMP stack
sudo apt install apache2 mysql-server php8.1 php8.1-mysql php8.1-curl php8.1-gd php8.1-mbstring php8.1-xml -y

# Enable Apache modules
sudo a2enmod rewrite
sudo systemctl restart apache2
```

**Step 2: MySQL Setup**
```bash
# Secure MySQL installation
sudo mysql_secure_installation

# Create database
sudo mysql -u root -p
CREATE DATABASE impactbridge_ai;
CREATE USER 'impactbridge_user'@'localhost' IDENTIFIED BY 'strong_password';
GRANT ALL PRIVILEGES ON impactbridge_ai.* TO 'impactbridge_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Import database
mysql -u impactbridge_user -p impactbridge_ai < database/impactbridge_ai.sql
```

**Step 3: Apache Configuration**
```bash
# Create virtual host
sudo nano /etc/apache2/sites-available/impactbridge.conf
```

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/impactbridge-ai
    
    <Directory /var/www/impactbridge-ai>
        AllowOverride All
        Require all granted
    </Directory>
    
    ErrorLog ${APACHE_LOG_DIR}/impactbridge_error.log
    CustomLog ${APACHE_LOG_DIR}/impactbridge_access.log combined
</VirtualHost>
```

```bash
# Enable site
sudo a2ensite impactbridge.conf
sudo systemctl reload apache2
```

**Step 4: SSL Certificate (Let's Encrypt)**
```bash
# Install Certbot
sudo apt install certbot python3-certbot-apache -y

# Get SSL certificate
sudo certbot --apache -d your-domain.com
```

#### 3. Docker Deployment

**Dockerfile:**
```dockerfile
FROM php:8.1-apache

# Install extensions
RUN docker-php-ext-install mysqli pdo pdo_mysql gd

# Enable Apache modules
RUN a2enmod rewrite

# Copy application files
COPY . /var/www/html/

# Set permissions
RUN chown -R www-data:www-data /var/www/html/
RUN chmod -R 755 /var/www/html/assets/uploads
RUN chmod -R 755 /var/www/html/cache

EXPOSE 80
```

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  web:
    build: .
    ports:
      - "80:80"
    volumes:
      - ./:/var/www/html/
    depends_on:
      - db
    environment:
      - DB_HOST=db
      - DB_NAME=impactbridge_ai
      - DB_USER=root
      - DB_PASSWORD=rootpassword

  db:
    image: mysql:8.0
    environment:
      MYSQL_ROOT_PASSWORD: rootpassword
      MYSQL_DATABASE: impactbridge_ai
    volumes:
      - db_data:/var/lib/mysql
      - ./database/impactbridge_ai.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  db_data:
```

```bash
# Deploy with Docker
docker-compose up -d
```

## 🔧 Configuration

### Environment Variables
Create `.env` file:
```env
# Database
DB_HOST=localhost
DB_NAME=impactbridge_ai
DB_USER=your_username
DB_PASS=your_password

# Security
JWT_SECRET=your-super-secret-jwt-key
ENCRYPTION_KEY=your-32-character-encryption-key

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Payment Gateway (Optional)
RAZORPAY_KEY_ID=your_razorpay_key
RAZORPAY_KEY_SECRET=your_razorpay_secret

# AI Services (Optional)
OPENAI_API_KEY=your_openai_api_key
```

### Security Configuration

#### 1. .htaccess (Apache)
```apache
# Prevent direct access to sensitive files
<Files "*.php">
    Order Deny,Allow
    Deny from all
</Files>

<Files "index.php">
    Order Allow,Deny
    Allow from all
</Files>

# Enable HTTPS redirect
RewriteEngine On
RewriteCond %{HTTPS} off
RewriteRule ^(.*)$ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

# Security headers
Header always set X-Content-Type-Options nosniff
Header always set X-Frame-Options DENY
Header always set X-XSS-Protection "1; mode=block"
Header always set Strict-Transport-Security "max-age=63072000; includeSubDomains; preload"
Header always set Content-Security-Policy "default-src 'self'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; img-src 'self' data: https:; font-src 'self' https://cdnjs.cloudflare.com;"
```

#### 2. PHP Security
```php
// php.ini recommendations
display_errors = Off
log_errors = On
error_log = /var/log/php_errors.log
expose_php = Off
allow_url_fopen = Off
allow_url_include = Off
session.cookie_httponly = On
session.cookie_secure = On
session.use_strict_mode = On
```

## 📊 Performance Optimization

### 1. Database Optimization
```sql
-- Add indexes for better performance
CREATE INDEX idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX idx_campaigns_status_end_date ON campaigns(status, end_date);
CREATE INDEX idx_users_role_status ON users(role, status);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);
```

### 2. Caching
```php
// Enable OPcache in php.ini
opcache.enable=1
opcache.memory_consumption=128
opcache.interned_strings_buffer=8
opcache.max_accelerated_files=4000
opcache.revalidate_freq=2
opcache.fast_shutdown=1
```

### 3. Image Optimization
```bash
# Install image optimization tools
sudo apt install jpegoptim optipng pngquant gifsicle -y

# Optimize images
find assets/images -name "*.jpg" -exec jpegoptim --max=85 {} \;
find assets/images -name "*.png" -exec optipng -o2 {} \;
```

## 🔍 Monitoring & Maintenance

### 1. Log Monitoring
```bash
# Monitor error logs
tail -f /var/log/apache2/error.log
tail -f /var/log/php_errors.log

# Monitor access logs
tail -f /var/log/apache2/access.log
```

### 2. Database Backup
```bash
#!/bin/bash
# backup.sh
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u username -p impactbridge_ai > backup_$DATE.sql
gzip backup_$DATE.sql

# Add to crontab for daily backups
# 0 2 * * * /path/to/backup.sh
```

### 3. Health Checks
```php
// health-check.php
<?php
$checks = [
    'database' => checkDatabase(),
    'uploads' => is_writable('assets/uploads'),
    'cache' => is_writable('cache'),
    'disk_space' => disk_free_space('.') > 1024*1024*100 // 100MB
];

function checkDatabase() {
    try {
        require_once 'config/database.php';
        $db = getDB();
        return $db->query('SELECT 1')->fetch() !== false;
    } catch (Exception $e) {
        return false;
    }
}

header('Content-Type: application/json');
echo json_encode([
    'status' => array_reduce($checks, function($carry, $check) {
        return $carry && $check;
    }, true) ? 'healthy' : 'unhealthy',
    'checks' => $checks,
    'timestamp' => date('c')
]);
?>
```

## 🚨 Troubleshooting

### Common Issues

#### 1. Database Connection Error
```
Error: Database connection failed
```
**Solution:**
- Check database credentials in `config/database.php`
- Verify MySQL service is running
- Check database user permissions

#### 2. File Upload Issues
```
Error: Failed to move uploaded file
```
**Solution:**
```bash
# Fix permissions
chmod 755 assets/uploads
chown www-data:www-data assets/uploads
```

#### 3. 500 Internal Server Error
**Solution:**
- Check Apache error logs
- Verify PHP syntax errors
- Check file permissions
- Enable error display temporarily:
```php
ini_set('display_errors', 1);
error_reporting(E_ALL);
```

#### 4. CSS/JS Not Loading
**Solution:**
- Check file paths in HTML
- Verify Apache rewrite module is enabled
- Check .htaccess configuration

### Performance Issues

#### 1. Slow Database Queries
```sql
-- Enable slow query log
SET GLOBAL slow_query_log = 'ON';
SET GLOBAL long_query_time = 2;

-- Analyze slow queries
SHOW PROCESSLIST;
EXPLAIN SELECT * FROM your_slow_query;
```

#### 2. High Memory Usage
```php
// Monitor memory usage
echo "Memory usage: " . memory_get_usage(true) / 1024 / 1024 . " MB\n";
echo "Peak memory: " . memory_get_peak_usage(true) / 1024 / 1024 . " MB\n";
```

## 📞 Support

### Getting Help
- **Documentation**: Check this deployment guide
- **Logs**: Always check error logs first
- **Community**: GitHub Issues for bug reports
- **Email**: support@impactbridge.ai

### Maintenance Schedule
- **Daily**: Monitor logs and performance
- **Weekly**: Database backup verification
- **Monthly**: Security updates and patches
- **Quarterly**: Full system review and optimization

---

**🎉 Congratulations! Your ImpactBridge AI platform is now deployed and ready to create transparent social impact!**