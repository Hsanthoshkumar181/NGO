// Dashboard JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initializeDashboard();
    initializeCharts();
    initializeSidebar();
    initializeDonationModal();
    checkAuthStatus();
});

// Initialize Dashboard
function initializeDashboard() {
    // Load user data
    loadUserData();
    
    // Initialize navigation
    initializeNavigation();
    
    // Load dashboard data
    loadDashboardData();
    
    // Initialize real-time updates
    initializeRealTimeUpdates();
}

// Load User Data
function loadUserData() {
    const userData = localStorage.getItem('userData');
    if (userData) {
        try {
            const user = JSON.parse(userData);
            updateUserInterface(user);
        } catch (error) {
            console.error('Error loading user data:', error);
        }
    }
}

// Update User Interface
function updateUserInterface(user) {
    // Update user info in sidebar
    const userName = document.querySelector('.user-name');
    const userRole = document.querySelector('.user-role');
    const userAvatar = document.querySelector('.user-avatar');
    
    if (userName) userName.textContent = user.name;
    if (userRole) userRole.textContent = `Verified ${user.role.charAt(0).toUpperCase() + user.role.slice(1)}`;
    if (userAvatar && user.avatar) userAvatar.src = user.avatar;
}

// Initialize Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.sidebar-menu .nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const section = this.getAttribute('data-section');
            if (section) {
                showSection(section);
                setActiveNavLink(this);
            }
        });
    });
}

// Show Section
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(`${sectionName}-section`);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Load section data if needed
        loadSectionData(sectionName);
    }
}

// Set Active Nav Link
function setActiveNavLink(activeLink) {
    // Remove active class from all links
    const navLinks = document.querySelectorAll('.sidebar-menu .nav-link');
    navLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Add active class to clicked link
    activeLink.classList.add('active');
}

// Load Section Data
function loadSectionData(sectionName) {
    switch (sectionName) {
        case 'donations':
            loadDonationsData();
            break;
        case 'campaigns':
            loadCampaignsData();
            break;
        case 'impact':
            loadImpactData();
            break;
        case 'ngos':
            loadNGOsData();
            break;
        case 'recommendations':
            loadRecommendationsData();
            break;
        case 'reports':
            loadReportsData();
            break;
        case 'settings':
            loadSettingsData();
            break;
    }
}

// Initialize Charts
function initializeCharts() {
    initializeDonationTrendChart();
    initializeImpactDistributionChart();
}

// Donation Trend Chart
function initializeDonationTrendChart() {
    const ctx = document.getElementById('donationTrendChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Donations (₹)',
                data: [5000, 8000, 6000, 12000, 9000, 15000],
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                borderWidth: 3,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2,
                pointRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        color: '#6b7280'
                    }
                },
                y: {
                    grid: {
                        color: '#f3f4f6'
                    },
                    ticks: {
                        color: '#6b7280',
                        callback: function(value) {
                            return '₹' + value.toLocaleString();
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// Impact Distribution Chart
function initializeImpactDistributionChart() {
    const ctx = document.getElementById('impactDistributionChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Education', 'Healthcare', 'Water & Sanitation', 'Food Security', 'Environment'],
            datasets: [{
                data: [35, 25, 20, 15, 5],
                backgroundColor: [
                    '#6366f1',
                    '#10b981',
                    '#f59e0b',
                    '#ef4444',
                    '#8b5cf6'
                ],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true,
                        font: {
                            size: 12
                        }
                    }
                }
            },
            cutout: '60%'
        }
    });
}

// Initialize Sidebar
function initializeSidebar() {
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarToggleTop = document.getElementById('sidebarToggleTop');
    const sidebar = document.getElementById('sidebar');
    
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', function() {
            sidebar.classList.remove('show');
        });
    }
    
    if (sidebarToggleTop) {
        sidebarToggleTop.addEventListener('click', function() {
            sidebar.classList.toggle('show');
        });
    }
    
    // Close sidebar when clicking outside on mobile
    document.addEventListener('click', function(e) {
        if (window.innerWidth <= 991) {
            if (!sidebar.contains(e.target) && !sidebarToggleTop.contains(e.target)) {
                sidebar.classList.remove('show');
            }
        }
    });
}

// Initialize Donation Modal
function initializeDonationModal() {
    // Amount buttons
    const amountButtons = document.querySelectorAll('.amount-btn');
    const amountInput = document.querySelector('input[name="amount"]');
    
    amountButtons.forEach(button => {
        button.addEventListener('click', function() {
            const amount = this.getAttribute('data-amount');
            
            // Remove active class from all buttons
            amountButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Set amount in input
            if (amountInput) {
                amountInput.value = amount;
            }
        });
    });
    
    // Custom amount input
    if (amountInput) {
        amountInput.addEventListener('input', function() {
            // Remove active class from all buttons when typing custom amount
            amountButtons.forEach(btn => btn.classList.remove('active'));
        });
    }
}

// Process Donation
function processDonation() {
    const form = document.getElementById('donationForm');
    const formData = new FormData(form);
    
    const donation = {
        ngo: formData.get('ngo'),
        campaign: formData.get('campaign'),
        amount: parseFloat(formData.get('amount')),
        message: formData.get('message'),
        anonymous: formData.get('anonymous') === 'on'
    };
    
    // Validate donation
    if (!validateDonation(donation)) {
        return;
    }
    
    // Show loading state
    const submitBtn = event.target;
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        // Hide modal
        const modal = bootstrap.Modal.getInstance(document.getElementById('donateModal'));
        modal.hide();
        
        // Show success message
        ImpactBridge.showToast('Donation successful! Redirecting to payment...', 'success');
        
        // Reset form
        form.reset();
        document.querySelectorAll('.amount-btn').forEach(btn => btn.classList.remove('active'));
        
        // Reset button state
        submitBtn.classList.remove('loading');
        submitBtn.disabled = false;
        
        // Simulate redirect to payment gateway
        setTimeout(() => {
            ImpactBridge.showToast('Payment completed successfully!', 'success');
            
            // Refresh dashboard data
            loadDashboardData();
        }, 2000);
        
    }, 2000);
}

// Validate Donation
function validateDonation(donation) {
    if (!donation.ngo) {
        ImpactBridge.showToast('Please select an NGO', 'error');
        return false;
    }
    
    if (!donation.campaign) {
        ImpactBridge.showToast('Please select a campaign', 'error');
        return false;
    }
    
    if (!donation.amount || donation.amount < 100) {
        ImpactBridge.showToast('Minimum donation amount is ₹100', 'error');
        return false;
    }
    
    return true;
}

// Load Dashboard Data
function loadDashboardData() {
    // Simulate API calls to load dashboard data
    Promise.all([
        loadStatsData(),
        loadRecentActivity(),
        loadImpactMetrics()
    ]).then(() => {
        console.log('Dashboard data loaded successfully');
    }).catch(error => {
        console.error('Error loading dashboard data:', error);
    });
}

// Load Stats Data
async function loadStatsData() {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update stats with animation
    animateCounter('.stats-card:nth-child(1) h3', 45000);
    animateCounter('.stats-card:nth-child(2) h3', 1250);
    animateCounter('.stats-card:nth-child(3) h3', 12);
    animateCounter('.stats-card:nth-child(4) h3', 4.8);
}

// Animate Counter
function animateCounter(selector, target) {
    const element = document.querySelector(selector);
    if (!element) return;
    
    const isDecimal = target.toString().includes('.');
    const increment = target / 100;
    let current = 0;
    
    const updateCounter = () => {
        if (current < target) {
            current += increment;
            if (isDecimal) {
                element.textContent = current.toFixed(1);
            } else if (target >= 1000) {
                element.textContent = '₹' + Math.floor(current).toLocaleString();
            } else {
                element.textContent = Math.floor(current);
            }
            requestAnimationFrame(updateCounter);
        } else {
            if (isDecimal) {
                element.textContent = target.toFixed(1);
            } else if (target >= 1000) {
                element.textContent = '₹' + target.toLocaleString();
            } else {
                element.textContent = target;
            }
        }
    };
    
    updateCounter();
}

// Load Recent Activity
async function loadRecentActivity() {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Activity data is already in HTML, could be dynamically loaded here
    console.log('Recent activity loaded');
}

// Load Impact Metrics
async function loadImpactMetrics() {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Impact metrics data is already in HTML, could be dynamically loaded here
    console.log('Impact metrics loaded');
}

// Initialize Real-time Updates
function initializeRealTimeUpdates() {
    // Simulate real-time updates every 30 seconds
    setInterval(() => {
        updateNotificationBadge();
        updateRecentActivity();
    }, 30000);
}

// Update Notification Badge
function updateNotificationBadge() {
    const badge = document.querySelector('.badge.bg-danger');
    if (badge) {
        const currentCount = parseInt(badge.textContent);
        const newCount = Math.max(0, currentCount + Math.floor(Math.random() * 2));
        badge.textContent = newCount;
        
        if (newCount > 0) {
            badge.style.display = 'inline-block';
        } else {
            badge.style.display = 'none';
        }
    }
}

// Update Recent Activity
function updateRecentActivity() {
    // Could add new activity items dynamically
    console.log('Activity updated');
}

// Load Section Data Functions
function loadDonationsData() {
    const section = document.getElementById('donations-section');
    section.innerHTML = `
        <div class="container-fluid">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="page-title">My Donations</h2>
                <div class="d-flex gap-2">
                    <button class="btn btn-outline-primary">
                        <i class="fas fa-download me-2"></i>Export
                    </button>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#donateModal">
                        <i class="fas fa-plus me-2"></i>New Donation
                    </button>
                </div>
            </div>
            
            <div class="row">
                <div class="col-12">
                    <div class="chart-card">
                        <div class="chart-header">
                            <h5>Donation History</h5>
                            <div class="d-flex gap-2">
                                <select class="form-select form-select-sm" style="width: auto;">
                                    <option>All NGOs</option>
                                    <option>Smile Foundation</option>
                                    <option>Teach for India</option>
                                </select>
                                <select class="form-select form-select-sm" style="width: auto;">
                                    <option>Last 6 months</option>
                                    <option>Last year</option>
                                    <option>All time</option>
                                </select>
                            </div>
                        </div>
                        <div class="chart-body">
                            <div class="table-responsive">
                                <table class="table table-hover">
                                    <thead>
                                        <tr>
                                            <th>Date</th>
                                            <th>NGO</th>
                                            <th>Campaign</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Impact</th>
                                            <th>Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td>Dec 15, 2024</td>
                                            <td>Smile Foundation</td>
                                            <td>Education for All</td>
                                            <td>₹5,000</td>
                                            <td><span class="badge bg-success">Completed</span></td>
                                            <td><a href="#" class="text-primary">View Report</a></td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-primary">Receipt</button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Dec 10, 2024</td>
                                            <td>Water.org India</td>
                                            <td>Clean Water Project</td>
                                            <td>₹3,000</td>
                                            <td><span class="badge bg-success">Completed</span></td>
                                            <td><a href="#" class="text-primary">View Report</a></td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-primary">Receipt</button>
                                            </td>
                                        </tr>
                                        <tr>
                                            <td>Dec 5, 2024</td>
                                            <td>Akshaya Patra</td>
                                            <td>Meal for Children</td>
                                            <td>₹2,500</td>
                                            <td><span class="badge bg-warning">Processing</span></td>
                                            <td><span class="text-muted">Pending</span></td>
                                            <td>
                                                <button class="btn btn-sm btn-outline-secondary" disabled>Receipt</button>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function loadCampaignsData() {
    const section = document.getElementById('campaigns-section');
    section.innerHTML = `
        <div class="container-fluid">
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="page-title">Active Campaigns</h2>
                <div class="d-flex gap-2">
                    <select class="form-select" style="width: auto;">
                        <option>All Categories</option>
                        <option>Education</option>
                        <option>Healthcare</option>
                        <option>Environment</option>
                    </select>
                    <button class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#donateModal">
                        <i class="fas fa-heart me-2"></i>Donate Now
                    </button>
                </div>
            </div>
            
            <div class="row">
                <div class="col-lg-4 mb-4">
                    <div class="chart-card">
                        <img src="../assets/images/campaign1.jpg" class="card-img-top" alt="Campaign" style="height: 200px; object-fit: cover;">
                        <div class="chart-body">
                            <h5>Education for Underprivileged Children</h5>
                            <p class="text-muted">Smile Foundation</p>
                            <div class="progress mb-3">
                                <div class="progress-bar" style="width: 75%"></div>
                            </div>
                            <div class="d-flex justify-content-between mb-3">
                                <small>₹7,50,000 raised</small>
                                <small>₹10,00,000 goal</small>
                            </div>
                            <button class="btn btn-primary w-100">Donate Now</button>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-4">
                    <div class="chart-card">
                        <img src="../assets/images/campaign2.jpg" class="card-img-top" alt="Campaign" style="height: 200px; object-fit: cover;">
                        <div class="chart-body">
                            <h5>Clean Water for Rural Villages</h5>
                            <p class="text-muted">Water.org India</p>
                            <div class="progress mb-3">
                                <div class="progress-bar bg-info" style="width: 60%"></div>
                            </div>
                            <div class="d-flex justify-content-between mb-3">
                                <small>₹3,00,000 raised</small>
                                <small>₹5,00,000 goal</small>
                            </div>
                            <button class="btn btn-info w-100">Donate Now</button>
                        </div>
                    </div>
                </div>
                <div class="col-lg-4 mb-4">
                    <div class="chart-card">
                        <img src="../assets/images/campaign3.jpg" class="card-img-top" alt="Campaign" style="height: 200px; object-fit: cover;">
                        <div class="chart-body">
                            <h5>Nutritious Meals for School Children</h5>
                            <p class="text-muted">Akshaya Patra</p>
                            <div class="progress mb-3">
                                <div class="progress-bar bg-success" style="width: 90%"></div>
                            </div>
                            <div class="d-flex justify-content-between mb-3">
                                <small>₹4,50,000 raised</small>
                                <small>₹5,00,000 goal</small>
                            </div>
                            <button class="btn btn-success w-100">Donate Now</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// Logout Function
function logout() {
    // Clear auth data
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    sessionStorage.removeItem('authToken');
    
    // Show logout message
    ImpactBridge.showToast('Logged out successfully', 'success');
    
    // Redirect to login
    setTimeout(() => {
        window.location.href = '../auth/login.html';
    }, 1000);
}

// Check Auth Status
function checkAuthStatus() {
    const token = localStorage.getItem('authToken') || sessionStorage.getItem('authToken');
    
    if (!token) {
        // Redirect to login if not authenticated
        window.location.href = '../auth/login.html';
        return;
    }
    
    // Validate token (in real app, this would be an API call)
    try {
        // Token validation logic here
        console.log('User authenticated');
    } catch (error) {
        console.error('Invalid token:', error);
        logout();
    }
}