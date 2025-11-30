const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/attendance_system');

const User = require('./models/User');
const Attendance = require('./models/Attendance');
const moment = require('moment');

const seedDatabase = async () => {
  try {
    console.log('🚀 Starting proper database seed...');
    
    // Clear existing data
    await User.deleteMany({});
    await Attendance.deleteMany({});
    console.log('✅ Old data cleared');

    // Create users using the User model (so passwords get hashed automatically)
    const users = [
      {
        name: 'John Manager',
        email: 'manager@company.com',
        password: 'password123', // Will be hashed by the User model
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

    // Create users using User model (important for password hashing)
    const createdUsers = [];
    for (let userData of users) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`✅ Created user: ${user.name}`);
    }
    console.log('✅ All users created with proper password hashing');

    // Create attendance records
    const attendanceRecords = [];
    const employeeUsers = createdUsers.filter(user => user.role === 'employee');

    for (let i = 0; i < 30; i++) {
      const date = moment().subtract(i, 'days').startOf('day').toDate();
      
      for (const user of employeeUsers) {
        if (Math.random() > 0.1) { // 90% attendance rate
          const checkInTime = moment(date)
            .set('hour', Math.random() > 0.2 ? 9 : 10)
            .set('minute', Math.floor(Math.random() * 60))
            .toDate();

          const checkOutTime = moment(checkInTime)
            .add(8 + Math.random() * 2, 'hours')
            .toDate();

          const attendance = new Attendance({
            userId: user._id,
            date: date,
            checkInTime: checkInTime,
            checkOutTime: checkOutTime
          });

          // Calculate hours and status
          attendance.calculateTotalHours();
          attendance.determineStatus();
          
          attendanceRecords.push(attendance);
        }
      }
    }

    await Attendance.insertMany(attendanceRecords);
    console.log('✅ Attendance records created:', attendanceRecords.length);

    console.log('🎉 Database seeded successfully!');
    console.log('👥 Total users:', createdUsers.length);
    console.log('📊 Total attendance records:', attendanceRecords.length);
    
    process.exit(0);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();