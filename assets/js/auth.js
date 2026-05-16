// Authentication JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeAuthForm();
    initializePasswordToggle();
    initializeOTPLogin();
});

// Initialize Authentication Form
function initializeAuthForm() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Real-time validation
    const inputs = document.querySelectorAll('.form-control');
    inputs.forEach(input => {
        input.addEventListener('blur', validateField);
        input.addEventListener('input', clearFieldError);
    });
}

// Handle Login Form Submission
async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    
    const credentials = {
        email: formData.get('email'),
        password: formData.get('password'),
        rememberMe: formData.get('rememberMe') === 'on'
    };
    
    // Validate form
    if (!validateLoginForm(credentials)) {
        return;
    }
    
    // Show loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    try {
        // Simulate API call (replace with actual API)
        const response = await simulateLogin(credentials);
        
        if (response.success) {
            // Store auth token
            if (credentials.rememberMe) {
                localStorage.setItem('authToken', response.token);
            } else {
                sessionStorage.setItem('authToken', response.token);
            }
            
            // Store user data
            localStorage.setItem('userData', JSON.stringify(response.user));
            
            // Show success message
            showAuthMessage('Login successful! Redirecting...', 'success');
            
            // Redirect based on user role
            setTimeout(() => {
                redirectToDashboard(response.user.role);
            }, 1500);
            
        } else {
            throw new Error(response.message || 'Login failed');
        }
        
    } catch (error) {
        showAuthMessage(error.message, 'error');
    } finally {
        // Hide loading state
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
    }
}

// Simulate Login API Call
async function simulateLogin(credentials) {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Demo credentials
    const demoAccounts = {
        'admin@impactbridge.ai': {
            password: 'admin123',
            user: {
                id: 1,
                name: 'Admin User',
                email: 'admin@impactbridge.ai',
                role: 'admin',
                avatar: 'assets/images/admin-avatar.jpg'
            }
        },
        'donor@demo.com': {
            password: 'donor123',
            user: {
                id: 2,
                name: 'John Donor',
                email: 'donor@demo.com',
                role: 'donor',
                avatar: 'assets/images/donor-avatar.jpg'
            }
        },
        'ngo@demo.com': {
            password: 'ngo123',
            user: {
                id: 3,
                name: 'NGO Manager',
                email: 'ngo@demo.com',
                role: 'ngo',
                avatar: 'assets/images/ngo-avatar.jpg'
            }
        }
    };
    
    const account = demoAccounts[credentials.email];
    
    if (!account) {
        throw new Error('Account not found');
    }
    
    if (account.password !== credentials.password) {
        throw new Error('Invalid password');
    }
    
    return {
        success: true,
        token: generateAuthToken(),
        user: account.user
    };
}

// Generate Auth Token
function generateAuthToken() {
    return 'token_' + Math.random().toString(36).substr(2, 9) + '_' + Date.now();
}

// Redirect to Dashboard
function redirectToDashboard(role) {
    const dashboardUrls = {
        admin: '../admin/dashboard.html',
        donor: '../donor/dashboard.html',
        ngo: '../ngo/dashboard.html'
    };
    
    const url = dashboardUrls[role] || '../index.html';
    window.location.href = url;
}

// Validate Login Form
function validateLoginForm(credentials) {
    let isValid = true;
    
    // Email validation
    if (!credentials.email) {
        showFieldError('email', 'Email is required');
        isValid = false;
    } else if (!ImpactBridge.Validation.email(credentials.email)) {
        showFieldError('email', 'Please enter a valid email address');
        isValid = false;
    }
    
    // Password validation
    if (!credentials.password) {
        showFieldError('password', 'Password is required');
        isValid = false;
    } else if (credentials.password.length < 6) {
        showFieldError('password', 'Password must be at least 6 characters');
        isValid = false;
    }
    
    return isValid;
}

// Field Validation
function validateField(e) {
    const field = e.target;
    const value = field.value.trim();
    
    clearFieldError(field.name);
    
    switch (field.name) {
        case 'email':
            if (!value) {
                showFieldError('email', 'Email is required');
            } else if (!ImpactBridge.Validation.email(value)) {
                showFieldError('email', 'Please enter a valid email address');
            }
            break;
            
        case 'password':
            if (!value) {
                showFieldError('password', 'Password is required');
            } else if (value.length < 6) {
                showFieldError('password', 'Password must be at least 6 characters');
            }
            break;
    }
}

// Show Field Error
function showFieldError(fieldName, message) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    const feedback = field.parentElement.nextElementSibling;
    
    field.classList.add('is-invalid');
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.textContent = message;
    }
}

// Clear Field Error
function clearFieldError(fieldName) {
    const field = document.querySelector(`[name="${fieldName}"]`);
    const feedback = field.parentElement.nextElementSibling;
    
    field.classList.remove('is-invalid');
    if (feedback && feedback.classList.contains('invalid-feedback')) {
        feedback.textContent = '';
    }
}

// Show Auth Message
function showAuthMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector('.auth-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `auth-message ${type}-message fade-in`;
    messageDiv.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
        ${message}
    `;
    
    const form = document.querySelector('.auth-form');
    form.insertBefore(messageDiv, form.firstChild);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentElement) {
            messageDiv.remove();
        }
    }, 5000);
}

// Password Toggle
function initializePasswordToggle() {
    const toggleBtn = document.getElementById('togglePassword');
    const passwordField = document.getElementById('password');
    
    if (toggleBtn && passwordField) {
        toggleBtn.addEventListener('click', function() {
            const type = passwordField.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordField.setAttribute('type', type);
            
            const icon = this.querySelector('i');
            icon.classList.toggle('fa-eye');
            icon.classList.toggle('fa-eye-slash');
        });
    }
}

// OTP Login
function initializeOTPLogin() {
    const otpBtn = document.querySelector('.btn-outline-success');
    
    if (otpBtn) {
        otpBtn.addEventListener('click', showOTPModal);
    }
}

// Show OTP Modal
function showOTPModal() {
    const modalHTML = `
        <div class="modal fade otp-modal" id="otpModal" tabindex="-1">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">
                            <i class="fas fa-mobile-alt me-2"></i>
                            Login with OTP
                        </h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <div id="phoneStep">
                            <p class="text-center mb-3">Enter your mobile number to receive OTP</p>
                            <div class="input-group mb-3">
                                <span class="input-group-text">+91</span>
                                <input type="tel" class="form-control" id="phoneNumber" placeholder="Enter mobile number" maxlength="10">
                            </div>
                            <button type="button" class="btn btn-primary w-100" onclick="sendOTP()">
                                Send OTP
                            </button>
                        </div>
                        
                        <div id="otpStep" style="display: none;">
                            <p class="text-center mb-3">Enter the 6-digit OTP sent to your mobile</p>
                            <div class="otp-inputs">
                                <input type="text" class="form-control otp-input" maxlength="1">
                                <input type="text" class="form-control otp-input" maxlength="1">
                                <input type="text" class="form-control otp-input" maxlength="1">
                                <input type="text" class="form-control otp-input" maxlength="1">
                                <input type="text" class="form-control otp-input" maxlength="1">
                                <input type="text" class="form-control otp-input" maxlength="1">
                            </div>
                            <div class="otp-timer text-center mb-3">
                                Resend OTP in <span id="timer">30</span> seconds
                            </div>
                            <button type="button" class="btn btn-primary w-100 mb-2" onclick="verifyOTP()">
                                Verify OTP
                            </button>
                            <button type="button" class="btn btn-outline-secondary w-100" onclick="goBackToPhone()">
                                Change Number
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Remove existing modal
    const existingModal = document.getElementById('otpModal');
    if (existingModal) {
        existingModal.remove();
    }
    
    // Add modal to body
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Show modal
    const modal = new bootstrap.Modal(document.getElementById('otpModal'));
    modal.show();
    
    // Initialize OTP input behavior
    initializeOTPInputs();
}

// Send OTP
async function sendOTP() {
    const phoneNumber = document.getElementById('phoneNumber').value;
    
    if (!phoneNumber || !ImpactBridge.Validation.phone(phoneNumber)) {
        showAuthMessage('Please enter a valid 10-digit mobile number', 'error');
        return;
    }
    
    // Simulate sending OTP
    const sendBtn = event.target;
    sendBtn.classList.add('loading');
    sendBtn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Switch to OTP step
        document.getElementById('phoneStep').style.display = 'none';
        document.getElementById('otpStep').style.display = 'block';
        
        // Start timer
        startOTPTimer();
        
        showAuthMessage('OTP sent successfully!', 'success');
        
    } catch (error) {
        showAuthMessage('Failed to send OTP. Please try again.', 'error');
    } finally {
        sendBtn.classList.remove('loading');
        sendBtn.disabled = false;
    }
}

// Verify OTP
async function verifyOTP() {
    const otpInputs = document.querySelectorAll('.otp-input');
    const otp = Array.from(otpInputs).map(input => input.value).join('');
    
    if (otp.length !== 6) {
        showAuthMessage('Please enter complete 6-digit OTP', 'error');
        return;
    }
    
    const verifyBtn = event.target;
    verifyBtn.classList.add('loading');
    verifyBtn.disabled = true;
    
    try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Simulate successful verification
        if (otp === '123456') {
            showAuthMessage('OTP verified successfully!', 'success');
            
            // Close modal and redirect
            setTimeout(() => {
                bootstrap.Modal.getInstance(document.getElementById('otpModal')).hide();
                redirectToDashboard('donor'); // Default to donor dashboard
            }, 1500);
        } else {
            throw new Error('Invalid OTP');
        }
        
    } catch (error) {
        showAuthMessage('Invalid OTP. Please try again.', 'error');
    } finally {
        verifyBtn.classList.remove('loading');
        verifyBtn.disabled = false;
    }
}

// Go Back to Phone Step
function goBackToPhone() {
    document.getElementById('otpStep').style.display = 'none';
    document.getElementById('phoneStep').style.display = 'block';
}

// Initialize OTP Inputs
function initializeOTPInputs() {
    const otpInputs = document.querySelectorAll('.otp-input');
    
    otpInputs.forEach((input, index) => {
        input.addEventListener('input', function(e) {
            if (e.target.value.length === 1 && index < otpInputs.length - 1) {
                otpInputs[index + 1].focus();
            }
        });
        
        input.addEventListener('keydown', function(e) {
            if (e.key === 'Backspace' && e.target.value === '' && index > 0) {
                otpInputs[index - 1].focus();
            }
        });
    });
}

// Start OTP Timer
function startOTPTimer() {
    let timeLeft = 30;
    const timerElement = document.getElementById('timer');
    
    const timer = setInterval(() => {
        timeLeft--;
        timerElement.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            clearInterval(timer);
            timerElement.parentElement.innerHTML = '<a href="#" class="resend-otp" onclick="sendOTP()">Resend OTP</a>';
        }
    }, 1000);
}

// Fill Demo Credentials
function fillDemoCredentials(type) {
    const credentials = {
        admin: {
            email: 'admin@impactbridge.ai',
            password: 'admin123'
        },
        donor: {
            email: 'donor@demo.com',
            password: 'donor123'
        },
        ngo: {
            email: 'ngo@demo.com',
            password: 'ngo123'
        }
    };
    
    const cred = credentials[type];
    if (cred) {
        document.getElementById('email').value = cred.email;
        document.getElementById('password').value = cred.password;
        
        // Clear any existing errors
        clearFieldError('email');
        clearFieldError('password');
        
        // Show filled message
        showAuthMessage(`Demo credentials filled for ${type}`, 'success');
    }
}

// Check if user is already logged in
function checkAuthStatus() {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    const userData = localStorage.getItem('userData');
    
    if (token && userData) {
        try {
            const user = JSON.parse(userData);
            redirectToDashboard(user.role);
        } catch (error) {
            // Clear invalid data
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
            sessionStorage.removeItem('authToken');
        }
    }
}

// Initialize auth check on page load
if (window.location.pathname.includes('login.html')) {
    checkAuthStatus();
}