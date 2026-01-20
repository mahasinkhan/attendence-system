# Employee Attendance & Salary Management System - Backend

## 🚀 Features

- ✅ **Employee Management** - CRUD operations for employees
- ✅ **Face Recognition** - AWS Rekognition & OpenCV support
- ✅ **Geo-Location Verification** - Geo-fencing for attendance
- ✅ **Attendance Tracking** - Login/Logout with working hours
- ✅ **Salary Calculation** - Automatic monthly salary computation
- ✅ **Excel Reports** - Download attendance and salary reports
- ✅ **Role-Based Access** - Admin and Employee roles
- ✅ **Automated Jobs** - Monthly salary calculation and reports

## 📦 Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express.js
- **Databases**: PostgreSQL (Prisma) + MongoDB (Mongoose)
- **Authentication**: JWT
- **File Storage**: AWS S3
- **Face Recognition**: AWS Rekognition / Python OpenCV Service
- **Task Scheduling**: node-cron
- **Excel Generation**: ExcelJS

## 🛠️ Setup Instructions

### Prerequisites

- Node.js >= 18.x
- PostgreSQL
- MongoDB
- AWS Account (for S3 and Rekognition)

### Installation

1. **Install Dependencies**
```bash
npm install
```

2. **Configure Environment Variables**
```bash
cp .env.example .env
```

Edit `.env` with your configurations:
- Database URLs
- JWT secrets
- AWS credentials
- Office geo-location

3. **Run Prisma Migrations**
```bash
npx prisma migrate dev
```

4. **Seed Database**
```bash
npm run prisma:seed
```

5. **Build & Run**
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

#### Employee Login
```http
POST /auth/employee/login
Content-Type: application/json

{
  "employeeId": "EMP001",
  "password": "employee123"
}
```

#### Admin Login
```http
POST /auth/admin/login
Content-Type: application/json

{
  "email": "admin@company.com",
  "password": "admin123"
}
```

### Attendance Endpoints

#### Mark Login
```http
POST /attendance/login
Content-Type: application/json

{
  "employeeId": "EMP001",
  "faceImage": "base64_encoded_image",
  "location": {
    "latitude": 28.6139,
    "longitude": 77.2090
  }
}
```

#### Mark Logout
```http
POST /attendance/logout
Content-Type: application/json

{
  "employeeId": "EMP001"
}
```

#### Get Attendance History
```http
GET /attendance/history?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <token>
```

### Employee Endpoints

#### Create Employee (Admin)
```http
POST /employees
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "employeeId": "EMP006",
  "firstName": "Test",
  "lastName": "User",
  "email": "test@company.com",
  "password": "password123",
  "department": "IT",
  "designation": "Developer",
  "perDaySalary": 1000
}
```

### Salary Endpoints

#### Calculate Monthly Salary (Admin)
```http
POST /salary/calculate
Authorization: Bearer <admin_token>
Content-Type: application/json

{
  "employeeId": "EMP001",
  "month": 1,
  "year": 2024
}
```

#### Get Salary History
```http
GET /salary/history
Authorization: Bearer <token>
```

### Report Endpoints

#### Download Attendance Report (Admin)
```http
GET /reports/attendance/download?month=1&year=2024
Authorization: Bearer <admin_token>
```

## 🤖 Automated Jobs

### 1. Monthly Salary Calculation
- **Schedule**: 1st of every month at 00:01 AM
- **Action**: Calculates salary for all employees for previous month

### 2. Monthly Report Generation
- **Schedule**: 2nd of every month at 02:00 AM
- **Action**: Generates Excel reports for attendance and salary

### Manual Job Execution
```bash
# In your code
import { runJobManually } from './jobs/scheduler';

// Run salary calculation
await runJobManually('salary-calculation');

// Run report generation
await runJobManually('report-generation');
```

## 📂 Project Structure

```
src/
├── config/           # Configuration files
├── controllers/      # Request handlers
├── middlewares/      # Express middlewares
├── models/           # Database models
├── routes/           # API routes
├── services/         # Business logic
├── utils/            # Helper functions
├── validators/       # Input validation
├── jobs/             # Cron jobs
├── types/            # TypeScript types
├── constants/        # Constants
├── app.ts            # Express app setup
└── server.ts         # Server entry point
```

## 🔐 Default Credentials

After seeding the database:

**Super Admin:**
- Email: `admin@company.com`
- Password: `admin123`

**Employee:**
- Employee ID: `EMP001`
- Password: `employee123`

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage
```

## 📝 Scripts

```bash
npm run dev          # Development server with hot reload
npm run build        # Build TypeScript
npm start            # Production server
npm run prisma:generate  # Generate Prisma client
npm run prisma:migrate   # Run migrations
npm run prisma:studio    # Open Prisma Studio
npm run prisma:seed      # Seed database
```

## 🚨 Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL and MongoDB are running
- Check connection strings in `.env`

### AWS Issues
- Verify AWS credentials
- Check S3 bucket permissions
- Ensure Rekognition collection exists

### Face Recognition Issues
- Ensure Python service is running (port 8000)
- Check image format (base64 encoded)

## 📄 License

MIT