Employee Attendance System
A modern, full-stack employee attendance tracking system built with React.js frontend and Node.js backend. Features role-based access control, real-time analytics, and comprehensive reporting capabilities.


=> Developer Information
Name: Feroz Ali
College: Navodaya Institute of Technology
Contact: 8088623193
Email: ferozalircr@gmail.com

🚀 Live Demo
Frontend Application: http://localhost:3000
Backend API: http://localhost:5000

✨ Features
👨‍💼 Employee Features
✅ Secure Authentication - JWT-based login system

✅ Smart Check-in/Check-out - One-click attendance marking

✅ Personal Dashboard - Monthly statistics and overview

✅ Attendance History - Calendar view with color-coded status

✅ Real-time Status - Live updates on attendance status

✅ Monthly Summaries - Present/Absent/Late day counts

👨‍💼 Manager Features
✅ Team Dashboard - Comprehensive team analytics

✅ All Employee View - Monitor entire team attendance

✅ Advanced Filtering - Filter by employee, date, status

✅ Export Reports - Generate CSV reports for any period

✅ Department Analytics - Department-wise attendance insights

✅ Real-time Monitoring - Live team status updates


🛠 Tech Stack
Frontend
React 18 - Modern React with hooks and functional components

Redux Toolkit - State management

React Router DOM - Client-side routing

Vite - Fast development and building

Tailwind CSS - Utility-first CSS framework

Lucide React - Beautiful icons

React Hot Toast - Notifications

Backend
Node.js - Runtime environment

Express.js - Web framework

MongoDB - NoSQL database

Mongoose - ODM for MongoDB

JWT - JSON Web Tokens for authentication

bcryptjs - Password hashing

CORS - Cross-origin resource sharing



1. Clone the Repository
     git clone https://github.com/codewithferozali/employee-attendance-system.git
     cd employee-attendance-system
2.Backend Setup
        # Navigate to backend directory
 cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

Edit .env file:

  NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/attendance_system
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRE=30d

3. Frontend Setup
   # Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

Edit .env file:
  VITE_API_URL=http://localhost:5000/api

  
4. Run Separately
Terminal 1 - Backend:
     cd backend
     npm run dev
Terminal 2 - Frontend:
     cd frontend
     npm run dev


🔌 API Endpoints
Authentication
POST /api/auth/register - User registration

POST /api/auth/login - User login

GET /api/auth/me - Get current user

Attendance (Employee)
POST /api/attendance/checkin - Check in

POST /api/attendance/checkout - Check out

GET /api/attendance/my-history - Get personal history

GET /api/attendance/my-summary - Get monthly summary

GET /api/attendance/today - Get today's status


Attendance (Manager)
GET /api/attendance/all - Get all employees attendance

GET /api/attendance/employee/:id - Get specific employee

GET /api/attendance/summary - Get team summary

GET /api/attendance/export - Export CSV report

GET /api/attendance/today-status - Get today's team status

Dashboard
GET /api/dashboard/employee - Employee dashboard data

GET /api/dashboard/manager - Manager dashboard data



🗄 Database Schema

  Users Collection

{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String ('employee' | 'manager'),
  employeeId: String (unique),
  department: String,
  createdAt: Date,
  updatedAt: Date
}


Attendance Collection

{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  date: Date,
  checkInTime: Date,
  checkOutTime: Date,
  status: String ('present' | 'absent' | 'late' | 'half-day'),
  totalHours: Number,
  createdAt: Date,
  updatedAt: Date
}

Built with ❤️ using Modern Web Technologies





