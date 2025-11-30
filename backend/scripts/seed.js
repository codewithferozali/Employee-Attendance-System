const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const moment = require('moment');

dotenv.config();

const seedUsers = [
  {
    name: 'John Manager',
    email: 'manager@company.com',
    password: 'password123',
    role: 'manager',
    employeeId: 'MGR001',
    department: 'Management'
  },
  {
    name: 'Alice Johnson',
    email: 'alice@company.com',
    password: 'password123',
    role: 'employee',
    employeeId: 'EMP001',
    department: 'Engineering'
  },
  {
    name: 'Bob Smith',
    email: 'bob@company.com',
    password: 'password123',
    role: 'employee',
    employeeId: 'EMP002',
    department: 'Sales'
  },
  {
    name: 'Carol Davis',
    email: 'carol@company.com',
    password: 'password123',
    role: 'employee',
    employeeId: 'EMP003',
    department: 'Engineering'
  }
];

const seedAttendance = async (users) => {
  const attendanceRecords = [];
  const employeeUsers = users.filter(user => user.role === 'employee');

  for (let i = 0; i < 30; i++) {
    const date = moment().subtract(i, 'days').startOf('day').toDate();
    
    for (const user of employeeUsers) {
      // Skip some days to simulate absences
      if (Math.random() > 0.1) { // 90% attendance rate
        const checkInTime = moment(date)
          .set('hour', Math.random() > 0.2 ? 9 : 10) // 80% on time, 20% late
          .set('minute', Math.floor(Math.random() * 60))
          .toDate();

        const checkOutTime = moment(checkInTime)
          .add(8 + Math.random() * 2, 'hours') // 8-10 hours work day
          .toDate();

        const attendance = {
          userId: user._id,
          date,
          checkInTime,
          checkOutTime,
          status: 'present'
        };

        const attendanceRecord = new Attendance(attendance);
        attendanceRecord.calculateTotalHours();
        attendanceRecord.determineStatus();
        
        attendanceRecords.push(attendanceRecord);
      }
    }
  }

  await Attendance.insertMany(attendanceRecords);
  console.log('Attendance records created');
};

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Attendance.deleteMany({});
    console.log('Data cleared');

    // Create users
    const createdUsers = await User.insertMany(seedUsers);
    console.log('Users created');

    // Create attendance records
    await seedAttendance(createdUsers);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

// Connect to DB and run seed
mongoose.connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    seedDatabase();
  })
  .catch(error => {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  });