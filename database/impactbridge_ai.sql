-- ImpactBridge AI Database Schema
-- MySQL Database for NGO Transparency Platform

CREATE DATABASE IF NOT EXISTS impactbridge_ai;
USE impactbridge_ai;

-- Users table for all user types (donors, NGOs, admins, volunteers)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20),
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('donor', 'ngo', 'admin', 'volunteer') NOT NULL,
    status ENUM('active', 'inactive', 'suspended', 'pending') DEFAULT 'pending',
    email_verified BOOLEAN DEFAULT FALSE,
    phone_verified BOOLEAN DEFAULT FALSE,
    avatar VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_status (status)
);

-- NGOs table for organization details
CREATE TABLE ngos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    organization_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100) UNIQUE NOT NULL,
    pan_number VARCHAR(20),
    address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pincode VARCHAR(10),
    website VARCHAR(255),
    description TEXT,
    mission TEXT,
    vision TEXT,
    founded_year YEAR,
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    verification_date TIMESTAMP NULL,
    verified_by INT NULL,
    transparency_score DECIMAL(3,2) DEFAULT 0.00,
    total_donations DECIMAL(15,2) DEFAULT 0.00,
    total_campaigns INT DEFAULT 0,
    beneficiaries_count INT DEFAULT 0,
    logo VARCHAR(500),
    documents JSON, -- Store verification documents
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id),
    INDEX idx_verification_status (verification_status),
    INDEX idx_transparency_score (transparency_score)
);

-- Campaigns table for fundraising campaigns
CREATE TABLE campaigns (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ngo_id INT NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category ENUM('education', 'healthcare', 'environment', 'water_sanitation', 'food_security', 'disaster_relief', 'women_empowerment', 'child_welfare', 'elderly_care', 'animal_welfare') NOT NULL,
    goal_amount DECIMAL(15,2) NOT NULL,
    raised_amount DECIMAL(15,2) DEFAULT 0.00,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('draft', 'active', 'paused', 'completed', 'cancelled') DEFAULT 'draft',
    featured_image VARCHAR(500),
    gallery JSON, -- Store multiple images
    location VARCHAR(255),
    beneficiaries_target INT,
    beneficiaries_reached INT DEFAULT 0,
    approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by INT NULL,
    approval_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_category (category),
    INDEX idx_status (status),
    INDEX idx_approval_status (approval_status),
    INDEX idx_end_date (end_date)
);

-- Donations table for tracking all donations
CREATE TABLE donations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    donor_id INT NOT NULL,
    ngo_id INT NOT NULL,
    campaign_id INT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    payment_method ENUM('upi', 'card', 'netbanking', 'wallet', 'bank_transfer') NOT NULL,
    payment_gateway VARCHAR(50),
    transaction_id VARCHAR(255) UNIQUE NOT NULL,
    gateway_transaction_id VARCHAR(255),
    status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
    is_anonymous BOOLEAN DEFAULT FALSE,
    message TEXT,
    receipt_url VARCHAR(500),
    tax_benefit_claimed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    INDEX idx_donor_id (donor_id),
    INDEX idx_ngo_id (ngo_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Impact reports table for NGO impact reporting
CREATE TABLE impact_reports (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ngo_id INT NOT NULL,
    campaign_id INT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    report_type ENUM('monthly', 'quarterly', 'annual', 'project_completion', 'milestone') NOT NULL,
    reporting_period_start DATE,
    reporting_period_end DATE,
    beneficiaries_count INT DEFAULT 0,
    funds_utilized DECIMAL(15,2) DEFAULT 0.00,
    impact_metrics JSON, -- Store various impact measurements
    photos JSON, -- Store photo URLs
    videos JSON, -- Store video URLs
    documents JSON, -- Store document URLs
    location_data JSON, -- Store geo-tagged information
    verification_status ENUM('pending', 'verified', 'rejected') DEFAULT 'pending',
    verified_by INT NULL,
    verification_date TIMESTAMP NULL,
    ai_summary TEXT, -- AI-generated summary
    ai_score DECIMAL(3,2), -- AI-calculated impact score
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    FOREIGN KEY (verified_by) REFERENCES users(id),
    INDEX idx_ngo_id (ngo_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_report_type (report_type),
    INDEX idx_verification_status (verification_status)
);

-- Expenses table for tracking NGO expenses
CREATE TABLE expenses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ngo_id INT NOT NULL,
    campaign_id INT NULL,
    category ENUM('program_expenses', 'administrative', 'fundraising', 'staff_salaries', 'infrastructure', 'supplies', 'transportation', 'utilities', 'other') NOT NULL,
    description TEXT NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    expense_date DATE NOT NULL,
    vendor_name VARCHAR(255),
    invoice_number VARCHAR(100),
    invoice_url VARCHAR(500),
    receipt_url VARCHAR(500),
    approval_status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    approved_by INT NULL,
    approval_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    FOREIGN KEY (approved_by) REFERENCES users(id),
    INDEX idx_ngo_id (ngo_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_category (category),
    INDEX idx_expense_date (expense_date)
);

-- Beneficiaries table for tracking people helped
CREATE TABLE beneficiaries (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ngo_id INT NOT NULL,
    campaign_id INT NULL,
    name VARCHAR(255),
    age INT,
    gender ENUM('male', 'female', 'other'),
    location VARCHAR(255),
    category ENUM('child', 'adult', 'elderly', 'family', 'community'),
    status ENUM('active', 'completed', 'discontinued'),
    enrollment_date DATE,
    completion_date DATE NULL,
    impact_story TEXT,
    photos JSON,
    progress_data JSON, -- Store progress metrics
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    INDEX idx_ngo_id (ngo_id),
    INDEX idx_campaign_id (campaign_id),
    INDEX idx_status (status)
);

-- Notifications table for system notifications
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    type ENUM('donation_received', 'campaign_update', 'impact_report', 'verification_status', 'fraud_alert', 'system_message') NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON, -- Additional notification data
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
);

-- Transactions table for financial transaction logging
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    donation_id INT NULL,
    expense_id INT NULL,
    type ENUM('donation', 'expense', 'refund', 'transfer') NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    description TEXT,
    reference_number VARCHAR(255),
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE SET NULL,
    FOREIGN KEY (expense_id) REFERENCES expenses(id) ON DELETE SET NULL,
    INDEX idx_type (type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Reviews table for donor reviews and ratings
CREATE TABLE reviews (
    id INT PRIMARY KEY AUTO_INCREMENT,
    donor_id INT NOT NULL,
    ngo_id INT NOT NULL,
    campaign_id INT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    title VARCHAR(255),
    comment TEXT,
    is_verified BOOLEAN DEFAULT FALSE,
    is_anonymous BOOLEAN DEFAULT FALSE,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    FOREIGN KEY (donor_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (ngo_id) REFERENCES ngos(id) ON DELETE CASCADE,
    FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE SET NULL,
    INDEX idx_donor_id (donor_id),
    INDEX idx_ngo_id (ngo_id),
    INDEX idx_rating (rating),
    INDEX idx_status (status)
);

-- Fraud alerts table for AI fraud detection
CREATE TABLE fraud_alerts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    alert_type ENUM('suspicious_expense', 'duplicate_beneficiary', 'unusual_pattern', 'document_mismatch', 'ai_detection') NOT NULL,
    severity ENUM('low', 'medium', 'high', 'critical') NOT NULL,
    entity_type ENUM('ngo', 'campaign', 'donation', 'expense', 'report') NOT NULL,
    entity_id INT NOT NULL,
    description TEXT NOT NULL,
    ai_confidence DECIMAL(3,2), -- AI confidence score
    evidence JSON, -- Store evidence data
    status ENUM('open', 'investigating', 'resolved', 'false_positive') DEFAULT 'open',
    assigned_to INT NULL,
    resolution_notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    
    FOREIGN KEY (assigned_to) REFERENCES users(id),
    INDEX idx_alert_type (alert_type),
    INDEX idx_severity (severity),
    INDEX idx_entity_type (entity_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- AI logs table for tracking AI operations
CREATE TABLE ai_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    operation_type ENUM('impact_analysis', 'fraud_detection', 'recommendation', 'report_summary', 'risk_assessment') NOT NULL,
    entity_type ENUM('ngo', 'campaign', 'donation', 'report', 'user') NOT NULL,
    entity_id INT NOT NULL,
    input_data JSON,
    output_data JSON,
    confidence_score DECIMAL(3,2),
    processing_time_ms INT,
    api_provider VARCHAR(50), -- OpenAI, etc.
    model_version VARCHAR(50),
    status ENUM('success', 'error', 'timeout') NOT NULL,
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    INDEX idx_operation_type (operation_type),
    INDEX idx_entity_type (entity_type),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
);

-- Admin logs table for audit trail
CREATE TABLE admin_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    admin_id INT NOT NULL,
    action ENUM('user_verification', 'ngo_approval', 'campaign_approval', 'fraud_investigation', 'system_config', 'data_export') NOT NULL,
    entity_type ENUM('user', 'ngo', 'campaign', 'donation', 'report', 'system') NOT NULL,
    entity_id INT NULL,
    description TEXT NOT NULL,
    old_values JSON,
    new_values JSON,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_admin_id (admin_id),
    INDEX idx_action (action),
    INDEX idx_entity_type (entity_type),
    INDEX idx_created_at (created_at)
);

-- Insert sample data
INSERT INTO users (name, email, phone, password_hash, role, status, email_verified, phone_verified) VALUES
('Admin User', 'admin@impactbridge.ai', '+919876543210', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'active', TRUE, TRUE),
('John Donor', 'donor@demo.com', '+919876543211', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'donor', 'active', TRUE, TRUE),
('NGO Manager', 'ngo@demo.com', '+919876543212', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'ngo', 'active', TRUE, TRUE),
('Volunteer User', 'volunteer@demo.com', '+919876543213', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'volunteer', 'active', TRUE, TRUE);

INSERT INTO ngos (user_id, organization_name, registration_number, pan_number, address, city, state, pincode, website, description, mission, founded_year, verification_status, transparency_score) VALUES
(3, 'Smile Foundation', 'NGO/2020/001', 'AABCS1234F', '123 Charity Street, Sector 15', 'Gurgaon', 'Haryana', '122001', 'https://smilefoundation.org', 'Working for underprivileged children education and healthcare', 'To ensure every child gets quality education and healthcare', 2002, 'verified', 4.8),
(3, 'Teach for India', 'NGO/2020/002', 'AABCT5678G', '456 Education Lane, Bandra', 'Mumbai', 'Maharashtra', '400050', 'https://teachforindia.org', 'Eliminating educational inequity in India', 'To expand educational opportunity for all children', 2009, 'verified', 4.7);

INSERT INTO campaigns (ngo_id, title, description, category, goal_amount, raised_amount, start_date, end_date, status, beneficiaries_target, approval_status) VALUES
(1, 'Education for All Campaign', 'Providing quality education to underprivileged children in rural areas', 'education', 1000000.00, 750000.00, '2024-01-01', '2024-12-31', 'active', 500, 'approved'),
(1, 'Healthcare for Children', 'Basic healthcare services for children in slums', 'healthcare', 500000.00, 300000.00, '2024-02-01', '2024-11-30', 'active', 200, 'approved'),
(2, 'Clean Water Project', 'Installing water purification systems in villages', 'water_sanitation', 800000.00, 480000.00, '2024-03-01', '2024-10-31', 'active', 1000, 'approved');

INSERT INTO donations (donor_id, ngo_id, campaign_id, amount, payment_method, transaction_id, status, message) VALUES
(2, 1, 1, 5000.00, 'upi', 'TXN001', 'completed', 'Happy to support education'),
(2, 1, 2, 3000.00, 'card', 'TXN002', 'completed', 'For children healthcare'),
(2, 2, 3, 2500.00, 'netbanking', 'TXN003', 'completed', 'Clean water is essential');

-- Create indexes for better performance
CREATE INDEX idx_donations_created_at ON donations(created_at DESC);
CREATE INDEX idx_campaigns_raised_amount ON campaigns(raised_amount DESC);
CREATE INDEX idx_ngos_transparency_score ON ngos(transparency_score DESC);
CREATE INDEX idx_impact_reports_created_at ON impact_reports(created_at DESC);

-- Create views for common queries
CREATE VIEW donor_dashboard_stats AS
SELECT 
    d.donor_id,
    COUNT(*) as total_donations,
    SUM(d.amount) as total_donated,
    COUNT(DISTINCT d.ngo_id) as ngos_supported,
    COUNT(DISTINCT d.campaign_id) as campaigns_supported,
    AVG(r.rating) as avg_rating_given
FROM donations d
LEFT JOIN reviews r ON d.donor_id = r.donor_id
WHERE d.status = 'completed'
GROUP BY d.donor_id;

CREATE VIEW ngo_dashboard_stats AS
SELECT 
    n.id as ngo_id,
    n.organization_name,
    COUNT(DISTINCT d.id) as total_donations_received,
    SUM(d.amount) as total_amount_raised,
    COUNT(DISTINCT d.donor_id) as unique_donors,
    COUNT(DISTINCT c.id) as total_campaigns,
    AVG(r.rating) as avg_rating,
    n.transparency_score
FROM ngos n
LEFT JOIN donations d ON n.id = d.ngo_id AND d.status = 'completed'
LEFT JOIN campaigns c ON n.id = c.ngo_id
LEFT JOIN reviews r ON n.id = r.ngo_id AND r.status = 'approved'
GROUP BY n.id;

-- Create stored procedures for common operations
DELIMITER //

CREATE PROCEDURE UpdateCampaignRaisedAmount(IN campaign_id INT)
BEGIN
    UPDATE campaigns 
    SET raised_amount = (
        SELECT COALESCE(SUM(amount), 0) 
        FROM donations 
        WHERE campaign_id = campaign_id AND status = 'completed'
    )
    WHERE id = campaign_id;
END //

CREATE PROCEDURE CalculateNGOTransparencyScore(IN ngo_id INT)
BEGIN
    DECLARE report_score DECIMAL(3,2) DEFAULT 0;
    DECLARE expense_score DECIMAL(3,2) DEFAULT 0;
    DECLARE review_score DECIMAL(3,2) DEFAULT 0;
    DECLARE final_score DECIMAL(3,2) DEFAULT 0;
    
    -- Calculate report submission score (30%)
    SELECT LEAST(COUNT(*) * 0.5, 3.0) INTO report_score
    FROM impact_reports 
    WHERE ngo_id = ngo_id AND verification_status = 'verified'
    AND created_at >= DATE_SUB(NOW(), INTERVAL 1 YEAR);
    
    -- Calculate expense transparency score (40%)
    SELECT LEAST(COUNT(*) * 0.1, 4.0) INTO expense_score
    FROM expenses 
    WHERE ngo_id = ngo_id AND approval_status = 'approved'
    AND expense_date >= DATE_SUB(NOW(), INTERVAL 1 YEAR);
    
    -- Calculate review score (30%)
    SELECT COALESCE(AVG(rating) * 0.6, 0) INTO review_score
    FROM reviews 
    WHERE ngo_id = ngo_id AND status = 'approved';
    
    SET final_score = LEAST(report_score + expense_score + review_score, 5.0);
    
    UPDATE ngos SET transparency_score = final_score WHERE id = ngo_id;
END //

DELIMITER ;

-- Create triggers for automatic updates
DELIMITER //

CREATE TRIGGER update_campaign_raised_amount_after_donation
AFTER INSERT ON donations
FOR EACH ROW
BEGIN
    IF NEW.status = 'completed' AND NEW.campaign_id IS NOT NULL THEN
        CALL UpdateCampaignRaisedAmount(NEW.campaign_id);
    END IF;
END //

CREATE TRIGGER update_campaign_raised_amount_after_donation_update
AFTER UPDATE ON donations
FOR EACH ROW
BEGIN
    IF NEW.status = 'completed' AND OLD.status != 'completed' AND NEW.campaign_id IS NOT NULL THEN
        CALL UpdateCampaignRaisedAmount(NEW.campaign_id);
    END IF;
END //

CREATE TRIGGER update_ngo_transparency_score_after_report
AFTER INSERT ON impact_reports
FOR EACH ROW
BEGIN
    IF NEW.verification_status = 'verified' THEN
        CALL CalculateNGOTransparencyScore(NEW.ngo_id);
    END IF;
END //

DELIMITER ;