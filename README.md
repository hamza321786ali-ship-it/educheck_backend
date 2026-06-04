# EduCheck Backend API

A secure, scalable RESTful API for the EduCheck student assessment platform, built with Node.js, Express.js, and MySQL.

## Features

### 🔐 Authentication & Security
- JWT-based authentication
- Password hashing with bcrypt
- Protected routes
- Role-based access control (Admin, Student)
- Helmet for security headers
- CORS configuration
- Rate limiting ready

### 📊 Student Management
- Student registration & profiles
- Grade levels (1-8)
- Student information management

### ❓ Question Bank
- Grade-specific questions
- Topic categorization
- Multiple difficulty levels
- Bulk question import

### 📝 Assessment System
- Adaptive assessments by grade
- Answer tracking
- Automatic scoring
- Performance reports

### 📈 Reporting
- Detailed performance analysis
- Strong/weak area identification
- Topic-wise breakdown
- Exportable reports

### 💳 Payment Integration (Stripe)
- Payment intent creation
- Webhook handling
- Payment history

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Authentication**: JWT
- **Payment**: Stripe
- **Validation**: express-validator
- **Security**: Helmet, bcrypt
- **Logging**: Morgan

## Getting Started

### Prerequisites

- Node.js (v16+)
- MySQL (v8.0+)
- Stripe account (for payment features)

### Installation

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# Copy the example file
cp .env.example .env

# Edit .env with your actual values
nano .env
```

4. Set up MySQL database:
```sql
CREATE DATABASE educheck CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

5. Initialize the database:
```bash
# Run database initialization
node -e "require('./config/initDatabase').initDatabase()"
```

### Running the Server

#### Development Mode (with auto-reload):
```bash
npm run dev
```

#### Production Mode:
```bash
npm start
```

The server will start on http://localhost:5000

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new student
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/update-password` - Update password

### Students
- `GET /api/students` - Get all students (Admin)
- `GET /api/students/:id` - Get student by ID
- `POST /api/students` - Create student profile
- `PUT /api/students/:id` - Update student
- `DELETE /api/students/:id` - Delete student (Admin)

### Assessments
- `GET /api/assessments` - Get all assessments (Admin)
- `GET /api/assessments/me` - Get my assessments
- `GET /api/assessments/:id` - Get assessment by ID
- `POST /api/assessments/start` - Start new assessment
- `POST /api/assessments/:id/answer` - Submit answer
- `POST /api/assessments/:id/complete` - Complete assessment

### Questions
- `GET /api/questions` - Get all questions (Admin)
- `GET /api/questions/grade/:grade` - Get questions by grade
- `GET /api/questions/:id` - Get question by ID (Admin)
- `POST /api/questions` - Create question (Admin)
- `POST /api/questions/bulk` - Bulk create questions (Admin)
- `PUT /api/questions/:id` - Update question (Admin)
- `DELETE /api/questions/:id` - Delete question (Admin)

### Reports
- `GET /api/reports` - Get all reports (Admin)
- `GET /api/reports/me` - Get my reports
- `GET /api/reports/:id` - Get report by ID
- `GET /api/reports/assessment/:id` - Get report by assessment
- `GET /api/reports/student/:id` - Get student's reports (Admin)
- `GET /api/reports/:id/export` - Export report

### Topics
- `GET /api/topics` - Get all topics
- `GET /api/topics/grade/:grade` - Get topics by grade
- `GET /api/topics/:id` - Get topic by ID
- `POST /api/topics` - Create topic (Admin)
- `PUT /api/topics/:id` - Update topic (Admin)
- `DELETE /api/topics/:id` - Delete topic (Admin)

### Grades
- `GET /api/grades` - Get all grades
- `GET /api/grades/level/:level` - Get grade with topics
- `GET /api/grades/:id` - Get grade by ID
- `PUT /api/grades/:id` - Update grade (Admin)

### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `GET /api/payments/me` - Get my payments
- `GET /api/payments/:id` - Get payment by ID
- `GET /api/payments` - Get all payments (Admin)
- `POST /api/payments/webhook` - Stripe webhook

### Health Check
- `GET /api/health` - API health check

## Database Schema

### Users Table
Stores user account information.

### Students Table
Stores student profile data (linked to users).

### Grades & Topics
Grade levels (1-8) and subject topics.

### Questions Table
Question bank with answers and metadata.

### Assessments & Answers
Assessment attempts and student responses.

### Reports
Generated performance reports.

### Payments & Subscriptions
Payment history and subscription info.

## Default Admin Account

After database initialization, a default admin account is created:
- Email: admin@educheck.com
- Password: SecurePass123!

**IMPORTANT:** Change this password immediately in production!

## Development Guide

### Adding New Questions

Questions can be added via the API or directly in the database. Each question must have:
- Question text
- 4 options (A-D)
- Correct option
- Topic assignment
- Grade level

### Assessment Flow

1. Student registers and selects grade
2. Assessment starts with grade-specific questions
3. Answers are submitted one by one
4. Assessment is completed and auto-graded
5. Detailed report is generated

## Security Best Practices

1. Always change default passwords
2. Use environment variables for secrets
3. Enable HTTPS in production
4. Regularly update dependencies
5. Set up database backups
6. Configure proper CORS origins
7. Use strong JWT secrets
8. Implement rate limiting in production

## Stripe Setup (Optional)

1. Create Stripe account at https://stripe.com
2. Get API keys from Stripe Dashboard
3. Set up webhook endpoints for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
4. Update .env with Stripe credentials

## Troubleshooting

### Database Connection Errors
- Verify MySQL is running
- Check credentials in .env
- Confirm database exists

### Payment Issues
- Verify Stripe API keys
- Check webhook signatures
- Test with Stripe test cards

### Authentication Issues
- Clear browser cookies
- Check JWT secret key
- Verify user account status

## Project Structure

```
backend/
├── config/
│   ├── database.js          # Database connection
│   └── initDatabase.js      # Database initialization
├── controllers/             # Request handlers
├── middleware/              # Custom middleware
├── models/                  # Data models
├── routes/                  # API routes
├── utils/                   # Utility functions
├── .env                     # Environment variables
├── .env.example             # Env template
├── server.js                # Entry point
└── package.json
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Add tests if applicable
5. Submit pull request

## License

ISC
