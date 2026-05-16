<?php
/**
 * Authentication API Endpoints
 * ImpactBridge AI Platform
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once '../config/database.php';
require_once '../includes/functions.php';

$method = $_SERVER['REQUEST_METHOD'];
$endpoint = $_GET['endpoint'] ?? '';

try {
    switch ($method) {
        case 'POST':
            handlePostRequest($endpoint);
            break;
        case 'GET':
            handleGetRequest($endpoint);
            break;
        default:
            throw new Exception('Method not allowed', 405);
    }
} catch (Exception $e) {
    http_response_code($e->getCode() ?: 500);
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
}

function handlePostRequest($endpoint) {
    $input = json_decode(file_get_contents('php://input'), true);
    
    switch ($endpoint) {
        case 'login':
            handleLogin($input);
            break;
        case 'register':
            handleRegister($input);
            break;
        case 'forgot-password':
            handleForgotPassword($input);
            break;
        case 'reset-password':
            handleResetPassword($input);
            break;
        case 'verify-email':
            handleEmailVerification($input);
            break;
        case 'send-otp':
            handleSendOTP($input);
            break;
        case 'verify-otp':
            handleVerifyOTP($input);
            break;
        default:
            throw new Exception('Endpoint not found', 404);
    }
}

function handleGetRequest($endpoint) {
    switch ($endpoint) {
        case 'profile':
            handleGetProfile();
            break;
        case 'logout':
            handleLogout();
            break;
        default:
            throw new Exception('Endpoint not found', 404);
    }
}

function handleLogin($input) {
    // Validate input
    if (empty($input['email']) || empty($input['password'])) {
        throw new Exception('Email and password are required', 400);
    }
    
    $email = filter_var($input['email'], FILTER_VALIDATE_EMAIL);
    if (!$email) {
        throw new Exception('Invalid email format', 400);
    }
    
    // Check user credentials
    $user = fetchOne(
        "SELECT u.*, n.organization_name, n.verification_status as ngo_verification 
         FROM users u 
         LEFT JOIN ngos n ON u.id = n.user_id 
         WHERE u.email = ? AND u.status = 'active'",
        [$email]
    );
    
    if (!$user || !password_verify($input['password'], $user['password_hash'])) {
        throw new Exception('Invalid credentials', 401);
    }
    
    // Generate JWT token
    $token = generateJWT($user['id'], $user['role']);
    
    // Update last login
    updateRecord('users', 
        ['last_login' => date('Y-m-d H:i:s')], 
        'id = ?', 
        [$user['id']]
    );
    
    // Prepare user data (exclude sensitive information)
    $userData = [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role'],
        'avatar' => $user['avatar'],
        'email_verified' => (bool)$user['email_verified'],
        'phone_verified' => (bool)$user['phone_verified']
    ];
    
    if ($user['role'] === 'ngo') {
        $userData['organization_name'] = $user['organization_name'];
        $userData['ngo_verification'] = $user['ngo_verification'];
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'Login successful',
        'token' => $token,
        'user' => $userData
    ]);
}

function handleRegister($input) {
    // Validate input
    $required = ['name', 'email', 'password', 'role'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            throw new Exception("Field '{$field}' is required", 400);
        }
    }
    
    $email = filter_var($input['email'], FILTER_VALIDATE_EMAIL);
    if (!$email) {
        throw new Exception('Invalid email format', 400);
    }
    
    if (strlen($input['password']) < 6) {
        throw new Exception('Password must be at least 6 characters', 400);
    }
    
    $allowedRoles = ['donor', 'ngo', 'volunteer'];
    if (!in_array($input['role'], $allowedRoles)) {
        throw new Exception('Invalid role', 400);
    }
    
    // Check if email already exists
    $existingUser = fetchOne("SELECT id FROM users WHERE email = ?", [$email]);
    if ($existingUser) {
        throw new Exception('Email already registered', 409);
    }
    
    // Hash password
    $passwordHash = password_hash($input['password'], PASSWORD_DEFAULT);
    
    // Insert user
    $userData = [
        'name' => $input['name'],
        'email' => $email,
        'phone' => $input['phone'] ?? null,
        'password_hash' => $passwordHash,
        'role' => $input['role'],
        'status' => 'pending'
    ];
    
    $userId = insertRecord('users', $userData);
    
    // If NGO, create NGO record
    if ($input['role'] === 'ngo') {
        $ngoData = [
            'user_id' => $userId,
            'organization_name' => $input['organization_name'] ?? $input['name'],
            'registration_number' => $input['registration_number'] ?? '',
            'description' => $input['description'] ?? ''
        ];
        insertRecord('ngos', $ngoData);
    }
    
    // Send verification email (simulate)
    $verificationToken = generateVerificationToken($userId);
    
    echo json_encode([
        'success' => true,
        'message' => 'Registration successful. Please check your email for verification.',
        'user_id' => $userId,
        'verification_token' => $verificationToken
    ]);
}

function handleForgotPassword($input) {
    if (empty($input['email'])) {
        throw new Exception('Email is required', 400);
    }
    
    $email = filter_var($input['email'], FILTER_VALIDATE_EMAIL);
    if (!$email) {
        throw new Exception('Invalid email format', 400);
    }
    
    $user = fetchOne("SELECT id, name FROM users WHERE email = ?", [$email]);
    if (!$user) {
        // Don't reveal if email exists or not
        echo json_encode([
            'success' => true,
            'message' => 'If the email exists, a reset link has been sent.'
        ]);
        return;
    }
    
    // Generate reset token
    $resetToken = generateResetToken($user['id']);
    
    // In a real application, send email here
    
    echo json_encode([
        'success' => true,
        'message' => 'Password reset link sent to your email.',
        'reset_token' => $resetToken // Only for demo
    ]);
}

function handleSendOTP($input) {
    if (empty($input['phone'])) {
        throw new Exception('Phone number is required', 400);
    }
    
    $phone = preg_replace('/[^0-9]/', '', $input['phone']);
    if (strlen($phone) !== 10) {
        throw new Exception('Invalid phone number', 400);
    }
    
    // Generate OTP
    $otp = sprintf('%06d', mt_rand(0, 999999));
    
    // Store OTP in session or cache (for demo, we'll use a simple approach)
    session_start();
    $_SESSION['otp'] = $otp;
    $_SESSION['otp_phone'] = $phone;
    $_SESSION['otp_expires'] = time() + 300; // 5 minutes
    
    // In a real application, send SMS here
    
    echo json_encode([
        'success' => true,
        'message' => 'OTP sent successfully',
        'otp' => $otp // Only for demo - remove in production
    ]);
}

function handleVerifyOTP($input) {
    session_start();
    
    if (empty($input['otp']) || empty($input['phone'])) {
        throw new Exception('OTP and phone number are required', 400);
    }
    
    if (!isset($_SESSION['otp']) || !isset($_SESSION['otp_expires'])) {
        throw new Exception('No OTP session found', 400);
    }
    
    if (time() > $_SESSION['otp_expires']) {
        unset($_SESSION['otp'], $_SESSION['otp_phone'], $_SESSION['otp_expires']);
        throw new Exception('OTP expired', 400);
    }
    
    if ($input['otp'] !== $_SESSION['otp'] || $input['phone'] !== $_SESSION['otp_phone']) {
        throw new Exception('Invalid OTP', 400);
    }
    
    // Clear OTP session
    unset($_SESSION['otp'], $_SESSION['otp_phone'], $_SESSION['otp_expires']);
    
    // Find or create user with this phone number
    $user = fetchOne("SELECT * FROM users WHERE phone = ?", [$input['phone']]);
    
    if (!$user) {
        // Create new user
        $userData = [
            'name' => 'User ' . substr($input['phone'], -4),
            'email' => $input['phone'] . '@temp.com',
            'phone' => $input['phone'],
            'password_hash' => password_hash(uniqid(), PASSWORD_DEFAULT),
            'role' => 'donor',
            'status' => 'active',
            'phone_verified' => 1
        ];
        $userId = insertRecord('users', $userData);
        $user = fetchOne("SELECT * FROM users WHERE id = ?", [$userId]);
    }
    
    // Generate token
    $token = generateJWT($user['id'], $user['role']);
    
    echo json_encode([
        'success' => true,
        'message' => 'OTP verified successfully',
        'token' => $token,
        'user' => [
            'id' => $user['id'],
            'name' => $user['name'],
            'email' => $user['email'],
            'phone' => $user['phone'],
            'role' => $user['role']
        ]
    ]);
}

function handleGetProfile() {
    $token = getBearerToken();
    if (!$token) {
        throw new Exception('Authorization token required', 401);
    }
    
    $payload = verifyJWT($token);
    if (!$payload) {
        throw new Exception('Invalid token', 401);
    }
    
    $user = fetchOne(
        "SELECT u.*, n.organization_name, n.verification_status as ngo_verification 
         FROM users u 
         LEFT JOIN ngos n ON u.id = n.user_id 
         WHERE u.id = ?",
        [$payload['user_id']]
    );
    
    if (!$user) {
        throw new Exception('User not found', 404);
    }
    
    // Remove sensitive data
    unset($user['password_hash']);
    
    echo json_encode([
        'success' => true,
        'user' => $user
    ]);
}

function handleLogout() {
    // In a real application, you might want to blacklist the token
    echo json_encode([
        'success' => true,
        'message' => 'Logged out successfully'
    ]);
}

// Helper functions
function generateJWT($userId, $role) {
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
    $payload = json_encode([
        'user_id' => $userId,
        'role' => $role,
        'iat' => time(),
        'exp' => time() + (24 * 60 * 60) // 24 hours
    ]);
    
    $base64Header = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));
    $base64Payload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    
    $signature = hash_hmac('sha256', $base64Header . "." . $base64Payload, 'your-secret-key', true);
    $base64Signature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));
    
    return $base64Header . "." . $base64Payload . "." . $base64Signature;
}

function verifyJWT($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) {
        return false;
    }
    
    $header = base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[0]));
    $payload = base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[1]));
    $signature = base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[2]));
    
    $expectedSignature = hash_hmac('sha256', $parts[0] . "." . $parts[1], 'your-secret-key', true);
    
    if (!hash_equals($signature, $expectedSignature)) {
        return false;
    }
    
    $payloadData = json_decode($payload, true);
    if ($payloadData['exp'] < time()) {
        return false;
    }
    
    return $payloadData;
}

function getBearerToken() {
    $headers = getallheaders();
    if (isset($headers['Authorization'])) {
        if (preg_match('/Bearer\s(\S+)/', $headers['Authorization'], $matches)) {
            return $matches[1];
        }
    }
    return null;
}

function generateVerificationToken($userId) {
    return hash('sha256', $userId . time() . 'verification-salt');
}

function generateResetToken($userId) {
    return hash('sha256', $userId . time() . 'reset-salt');
}
?>