# ImpactBridge AI - NGO Transparency & Donor Trust Platform

## 🚀 Modern NGO Impact Tracking Platform

A comprehensive transparency platform where donors can track their donations, NGOs can showcase real-time impact, and beneficiaries' stories are displayed with full transparency.

## ✨ Features

### 🎯 Core Features
- **Real-time Impact Tracking** - See exactly how donations are used
- **AI-Powered Insights** - Smart recommendations and fraud detection
- **Multi-role Dashboard** - Donors, NGOs, Admins, Volunteers
- **Payment Integration** - Razorpay, UPI, QR donations
- **Transparency Reports** - Public financial reports and impact metrics

### 🤖 AI Features
- Impact report summarizer
- Fraud detection alerts
- Donor recommendation engine
- AI chatbot for guidance

### 🔐 Security
- JWT authentication
- SQL injection prevention
- XSS protection
- CSRF protection
- OTP verification

## 🛠️ Tech Stack

**Frontend:**
- HTML5, CSS3, JavaScript
- Bootstrap 5
- Chart.js for analytics
- AOS animations
- Font Awesome icons

**Backend:**
- PHP 8
- MySQL
- RESTful APIs

**AI Integration:**
- OpenAI API ready
- AI modules architecture

## 📁 Project Structure

```
impactbridge-ai/
├── assets/
│   ├── css/
│   ├── js/
│   ├── images/
│   └── uploads/
├── includes/
├── api/
├── admin/
├── ngo/
├── donor/
├── auth/
├── database/
└── config/
```

## 🚀 Quick Setup

1. **Clone & Setup**
   ```bash
   # Extract to your web server directory (htdocs/www)
   # Import database.sql to MySQL
   ```

2. **Database Configuration**
   ```php
   // Edit config/database.php
   $host = 'localhost';
   $username = 'your_username';
   $password = 'your_password';
   $database = 'impactbridge_ai';
   ```

3. **Access the Platform**
   - Homepage: `http://localhost/impactbridge-ai/`
   - Admin Panel: `http://localhost/impactbridge-ai/admin/`
   - NGO Dashboard: `http://localhost/impactbridge-ai/ngo/`
   - Donor Dashboard: `http://localhost/impactbridge-ai/donor/`

## 👥 Default Login Credentials

**Super Admin:**
- Email: admin@impactbridge.ai
- Password: admin123

**NGO Demo:**
- Email: ngo@demo.com
- Password: ngo123

**Donor Demo:**
- Email: donor@demo.com
- Password: donor123

## 🎨 UI/UX Features

- Modern glassmorphism design
- Responsive layouts
- Smooth animations
- Interactive charts
- Loading skeletons
- Toast notifications
- Dark mode support

## 📊 Dashboard Features

### Donor Dashboard
- Donation history & tracking
- AI recommendations
- Tax receipt downloads
- Real-time impact updates
- NGO following system

### NGO Dashboard
- Campaign management
- Impact report uploads
- Expense tracking
- Beneficiary management
- Analytics & insights

### Admin Dashboard
- NGO verification
- Fraud monitoring
- Financial oversight
- Platform analytics
- User management

## 🔧 Deployment

### Local Development (XAMPP)
1. Install XAMPP
2. Copy project to `htdocs/`
3. Import `database/impactbridge_ai.sql`
4. Configure database settings
5. Access via `localhost`

### Production Hosting
1. Upload files via FTP/cPanel
2. Create MySQL database
3. Import SQL file
4. Update config files
5. Set proper permissions

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Create Pull Request

## 📄 License

MIT License - see LICENSE file for details

## 🆘 Support

For support and queries:
- Email: support@impactbridge.ai
- Documentation: Available in `/docs/`
- Issues: GitHub Issues

---

**Built with ❤️ for NGO transparency and donor trust**