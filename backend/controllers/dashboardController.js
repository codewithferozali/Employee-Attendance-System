const asyncHandler = require('../middleware/asyncHandler');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const moment = require('moment');

// @desc    Get employee dashboard stats
// @route   GET /api/dashboard/employee
// @access  Private
const getEmployeeDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = moment().startOf('day').toDate();
  const startOfMonth = moment().startOf('month').toDate();
  const endOfMonth = moment().endOf('month').toDate();
  const startOfWeek = moment().startOf('week').toDate();
  const endOfWeek = moment().endOf('week').toDate();

  // Today's status
  const todayAttendance = await Attendance.findOne({
    userId,
    date: today
  });

  // Monthly summary
  const monthlyAttendance = await Attendance.find({
    userId,
    date: {
      $gte: startOfMonth,
      $lte: endOfMonth
    }
  });

  // Recent attendance (last 7 days)
  const recentAttendance = await Attendance.find({
    userId,
    date: {
      $gte: moment().subtract(7, 'days').startOf('day').toDate(),
      $lte: moment().endOf('day').toDate()
    }
  }).sort({ date: -1 }).limit(7);

  const monthlySummary = {
    present: monthlyAttendance.filter(a => a.status === 'present').length,
    absent: monthlyAttendance.filter(a => a.status === 'absent').length,
    late: monthlyAttendance.filter(a => a.status === 'late').length,
    halfDay: monthlyAttendance.filter(a => a.status === 'half-day').length,
    totalHours: monthlyAttendance.reduce((sum, a) => sum + a.totalHours, 0)
  };

  res.json({
    todayStatus: todayAttendance || { status: 'not-checked-in' },
    monthlySummary,
    recentAttendance,
    totalHoursThisMonth: monthlySummary.totalHours
  });
});

// @desc    Get manager dashboard stats
// @route   GET /api/dashboard/manager
// @access  Private/Manager
const getManagerDashboard = asyncHandler(async (req, res) => {
  const today = moment().startOf('day').toDate();
  const startOfWeek = moment().startOf('week').toDate();
  const endOfWeek = moment().endOf('week').toDate();

  // Total employees
  const totalEmployees = await User.countDocuments({ role: 'employee' });

  // Today's attendance
  const todayAttendance = await Attendance.find({ date: today })
    .populate('userId', 'name department');

  const users = await User.find({ role: 'employee' });

  const presentToday = todayAttendance.filter(a => 
    a.status === 'present' || a.status === 'late' || a.status === 'half-day'
  ).length;

  const absentToday = totalEmployees - presentToday;

  const lateToday = todayAttendance.filter(a => a.status === 'late').length;

  // Weekly trend data
  const weeklyAttendance = [];
  for (let i = 6; i >= 0; i--) {
    const date = moment().subtract(i, 'days').startOf('day').toDate();
    const dayAttendance = await Attendance.find({ date });
    const present = dayAttendance.filter(a => 
      a.status === 'present' || a.status === 'late' || a.status === 'half-day'
    ).length;
    
    weeklyAttendance.push({
      date: moment(date).format('MMM DD'),
      present,
      total: totalEmployees
    });
  }

  // Department-wise attendance
  const departmentStats = {};
  users.forEach(user => {
    if (!departmentStats[user.department]) {
      departmentStats[user.department] = {
        present: 0,
        total: 0
      };
    }
    departmentStats[user.department].total++;
  });

  todayAttendance.forEach(record => {
    if (record.userId && departmentStats[record.userId.department]) {
      if (record.status === 'present' || record.status === 'late' || record.status === 'half-day') {
        departmentStats[record.userId.department].present++;
      }
    }
  });

  // Absent employees today
  const absentEmployees = users.filter(user => 
    !todayAttendance.some(a => 
      a.userId && a.userId._id.toString() === user._id.toString() && 
      (a.status === 'present' || a.status === 'late' || a.status === 'half-day')
    )
  ).map(user => ({
    name: user.name,
    employeeId: user.employeeId,
    department: user.department
  }));

  res.json({
    totalEmployees,
    todayAttendance: {
      present: presentToday,
      absent: absentToday,
      late: lateToday
    },
    weeklyTrend: weeklyAttendance,
    departmentWise: departmentStats,
    absentEmployees
  });
});

module.exports = {
  getEmployeeDashboard,
  getManagerDashboard
};