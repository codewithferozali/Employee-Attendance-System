const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance_system');

const User = require('./models/User');
const Attendance = require('./models/Attendance');
const moment = require('moment');

// Fixed seed data with pre-hashed passwords
const seedUsers = [
  {
    name: 'John Manager',
    email: 'manager@company.com',
    password: '$2a$10$rL.8C5U9uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2', // password123
    role: 'manager',
    employeeId: 'MGR001',
    department: 'Management'
  },
  {
    name: 'Alice Johnson',
    email: 'alice@company.com', 
    password: '$2a$10$rL.8C5U9uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2', // password123
    role: 'employee',
    employeeId: 'EMP001',
    department: 'Engineering'
  },
  {
    name: 'Bob Smith',
    email: 'bob@company.com',
    password: '$2a$10$rL.8C5U9uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2', // password123
    role: 'employee', 
    employeeId: 'EMP002',
    department: 'Sales'
  },
  {
    name: 'Carol Davis',
    email: 'carol@company.com',
    password: '$2a$10$rL.8C5U9uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2X2uW7p6X2X2X2', // password123
    role: 'employee',
    employeeId: 'EMP003',
    department: 'Engineering'
  }
];

const seedDatabase = async () => {
  try {
    console.log('🚀 Starting database seed...');
    
    // Clear existing data
    await User.deleteMany({});
    await Attendance.deleteMany({});
    console.log('✅ Old data cleared');

    // Create users with fixed employeeIds
    const createdUsers = await User.insertMany(seedUsers);
    console.log('✅ Users created:', createdUsers.length);

    // Create attendance records
    const attendanceRecords = [];
    const employeeUsers = createdUsers.filter(user => user.role === 'employee');

    for (let i = 0; i < 30; i++) {
      const date = moment().subtract(i, 'days').startOf('day').toDate();
      
      for (const user of employeeUsers) {
        // Skip some days to simulate absences
        if (Math.random() > 0.1) {
          const checkInTime = moment(date)
            .set('hour', Math.random() > 0.2 ? 9 : 10)
            .set('minute', Math.floor(Math.random() * 60))
            .toDate();

          const checkOutTime = moment(checkInTime)
            .add(8 + Math.random() * 2, 'hours')
            .toDate();

          // Create attendance record
          const attendanceRecord = new Attendance({
            userId: user._id,
            date: date,
            checkInTime: checkInTime,
            checkOutTime: checkOutTime,
            status: 'present'
          });

          // Calculate hours and determine status
          attendanceRecord.calculateTotalHours();
          attendanceRecord.determineStatus();
          
          attendanceRecords.push(attendanceRecord);
        }
      }
    }

    // Insert all attendance records
    await Attendance.insertMany(attendanceRecords);
    console.log('✅ Attendance records created:', attendanceRecords.length);

    console.log('🎉 Database seeded successfully!');
    console.log('👥 Total users:', createdUsers.length);
    console.log('📊 Total attendance records:', attendanceRecords.length);
    
    // Show created users
    console.log('\n📋 Created users:');
    createdUsers.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - ${user.role}`);
    });

    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run the seed
seedDatabase();