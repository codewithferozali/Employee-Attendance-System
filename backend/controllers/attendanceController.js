const asyncHandler = require('../middleware/asyncHandler');
const Attendance = require('../models/Attendance');
const User = require('../models/User');
const moment = require('moment');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;

// @desc    Check in
// @route   POST /api/attendance/checkin
// @access  Private
const checkIn = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = moment().startOf('day').toDate();

  // Check if already checked in today
  const existingAttendance = await Attendance.findOne({
    userId,
    date: today
  });

  if (existingAttendance && existingAttendance.checkInTime) {
    res.status(400);
    throw new Error('Already checked in today');
  }

  const checkInTime = new Date();

  let attendance;
  if (existingAttendance) {
    // Update existing record
    attendance = await Attendance.findByIdAndUpdate(
      existingAttendance._id,
      { checkInTime, status: 'present' },
      { new: true, runValidators: true }
    ).populate('userId', 'name email employeeId department');
  } else {
    // Create new record
    attendance = await Attendance.create({
      userId,
      date: today,
      checkInTime,
      status: 'present'
    });
    attendance = await attendance.populate('userId', 'name email employeeId department');
  }

  // Determine status and save
  attendance.determineStatus();
  await attendance.save();

  res.json(attendance);
});

// @desc    Check out
// @route   POST /api/attendance/checkout
// @access  Private
const checkOut = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = moment().startOf('day').toDate();

  const attendance = await Attendance.findOne({
    userId,
    date: today
  });

  if (!attendance || !attendance.checkInTime) {
    res.status(400);
    throw new Error('You need to check in first');
  }

  if (attendance.checkOutTime) {
    res.status(400);
    throw new Error('Already checked out today');
  }

  attendance.checkOutTime = new Date();
  attendance.calculateTotalHours();
  attendance.determineStatus();
  
  await attendance.save();
  await attendance.populate('userId', 'name email employeeId department');

  res.json(attendance);
});

// @desc    Get my attendance history
// @route   GET /api/attendance/my-history
// @access  Private
const getMyHistory = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { month, year } = req.query;

  let startDate, endDate;
  
  if (month && year) {
    startDate = moment(`${year}-${month}-01`).startOf('month').toDate();
    endDate = moment(startDate).endOf('month').toDate();
  } else {
    // Default to current month
    startDate = moment().startOf('month').toDate();
    endDate = moment().endOf('month').toDate();
  }

  const attendance = await Attendance.find({
    userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ date: -1 });

  res.json(attendance);
});

// @desc    Get my monthly summary
// @route   GET /api/attendance/my-summary
// @access  Private
const getMySummary = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { month, year } = req.query;

  const currentMonth = month || moment().month() + 1;
  const currentYear = year || moment().year();

  const startDate = moment(`${currentYear}-${currentMonth}-01`).startOf('month').toDate();
  const endDate = moment(startDate).endOf('month').toDate();

  const attendance = await Attendance.find({
    userId,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  });

  const summary = {
    present: attendance.filter(a => a.status === 'present').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    late: attendance.filter(a => a.status === 'late').length,
    halfDay: attendance.filter(a => a.status === 'half-day').length,
    totalHours: attendance.reduce((sum, a) => sum + a.totalHours, 0),
    workingDays: moment(endDate).diff(moment(startDate), 'days') + 1
  };

  res.json(summary);
});

// @desc    Get today's status
// @route   GET /api/attendance/today
// @access  Private
const getTodayStatus = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const today = moment().startOf('day').toDate();

  const attendance = await Attendance.findOne({
    userId,
    date: today
  });

  res.json(attendance || { status: 'not-checked-in' });
});

// @desc    Get all employees attendance (Manager)
// @route   GET /api/attendance/all
// @access  Private/Manager
const getAllAttendance = asyncHandler(async (req, res) => {
  const { employee, date, status, page = 1, limit = 10 } = req.query;

  let query = {};

  // Filter by employee
  if (employee) {
    const users = await User.find({
      $or: [
        { name: { $regex: employee, $options: 'i' } },
        { employeeId: { $regex: employee, $options: 'i' } }
      ]
    });
    query.userId = { $in: users.map(u => u._id) };
  }

  // Filter by date
  if (date) {
    const searchDate = moment(date).startOf('day').toDate();
    query.date = searchDate;
  }

  // Filter by status
  if (status) {
    query.status = status;
  }

  const attendance = await Attendance.find(query)
    .populate('userId', 'name email employeeId department')
    .sort({ date: -1, checkInTime: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit);

  const total = await Attendance.countDocuments(query);

  res.json({
    attendance,
    totalPages: Math.ceil(total / limit),
    currentPage: page,
    total
  });
});

// @desc    Get specific employee attendance (Manager)
// @route   GET /api/attendance/employee/:id
// @access  Private/Manager
const getEmployeeAttendance = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { month, year } = req.query;

  let startDate, endDate;
  
  if (month && year) {
    startDate = moment(`${year}-${month}-01`).startOf('month').toDate();
    endDate = moment(startDate).endOf('month').toDate();
  } else {
    startDate = moment().startOf('month').toDate();
    endDate = moment().endOf('month').toDate();
  }

  const attendance = await Attendance.find({
    userId: id,
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).populate('userId', 'name email employeeId department')
    .sort({ date: -1 });

  res.json(attendance);
});

// @desc    Get team summary (Manager)
// @route   GET /api/attendance/summary
// @access  Private/Manager
const getTeamSummary = asyncHandler(async (req, res) => {
  const { month, year } = req.query;

  const currentMonth = month || moment().month() + 1;
  const currentYear = year || moment().year();

  const startDate = moment(`${currentYear}-${currentMonth}-01`).startOf('month').toDate();
  const endDate = moment(startDate).endOf('month').toDate();

  const attendance = await Attendance.find({
    date: {
      $gte: startDate,
      $lte: endDate
    }
  }).populate('userId', 'name department');

  const users = await User.find({});
  
  const summary = {
    totalEmployees: users.length,
    present: attendance.filter(a => a.status === 'present').length,
    absent: attendance.filter(a => a.status === 'absent').length,
    late: attendance.filter(a => a.status === 'late').length,
    halfDay: attendance.filter(a => a.status === 'half-day').length,
    departmentWise: {}
  };

  // Department-wise summary
  users.forEach(user => {
    if (!summary.departmentWise[user.department]) {
      summary.departmentWise[user.department] = {
        present: 0,
        absent: 0,
        late: 0,
        halfDay: 0,
        total: 0
      };
    }
    
    const userAttendance = attendance.filter(a => 
      a.userId && a.userId._id.toString() === user._id.toString()
    );
    
    userAttendance.forEach(record => {
      summary.departmentWise[user.department][record.status]++;
      summary.departmentWise[user.department].total++;
    });
  });

  res.json(summary);
});

// @desc    Export attendance data (Manager)
// @route   GET /api/attendance/export
// @access  Private/Manager
const exportAttendance = asyncHandler(async (req, res) => {
  const { startDate, endDate, employeeId } = req.query;

  let query = {};

  if (startDate && endDate) {
    query.date = {
      $gte: moment(startDate).startOf('day').toDate(),
      $lte: moment(endDate).endOf('day').toDate()
    };
  }

  if (employeeId) {
    const user = await User.findOne({ employeeId });
    if (user) {
      query.userId = user._id;
    }
  }

  const attendance = await Attendance.find(query)
    .populate('userId', 'name employeeId department')
    .sort({ date: -1 });

  const csvData = attendance.map(record => ({
    Date: moment(record.date).format('YYYY-MM-DD'),
    'Employee ID': record.userId.employeeId,
    'Employee Name': record.userId.name,
    Department: record.userId.department,
    'Check In': record.checkInTime ? moment(record.checkInTime).format('YYYY-MM-DD HH:mm:ss') : 'N/A',
    'Check Out': record.checkOutTime ? moment(record.checkOutTime).format('YYYY-MM-DD HH:mm:ss') : 'N/A',
    Status: record.status,
    'Total Hours': record.totalHours || 0
  }));

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=attendance-${moment().format('YYYY-MM-DD')}.csv`);

  if (csvData.length === 0) {
    res.send('No data to export');
    return;
  }

  const csvWriter = createCsvWriter({
    path: 'temp.csv', // This won't actually create a file when using res
    header: Object.keys(csvData[0]).map(key => ({ id: key, title: key }))
  });

  const csvString = await csvWriter.stringifyRecords(csvData);
  res.send(csvString);
});

// @desc    Get today's attendance status (Manager)
// @route   GET /api/attendance/today-status
// @access  Private/Manager
const getTodayStatusManager = asyncHandler(async (req, res) => {
  const today = moment().startOf('day').toDate();

  const attendance = await Attendance.find({ date: today })
    .populate('userId', 'name employeeId department')
    .sort({ checkInTime: -1 });

  const users = await User.find({});
  
  const presentEmployees = attendance.filter(a => 
    a.status === 'present' || a.status === 'late' || a.status === 'half-day'
  );
  
  const absentEmployees = users.filter(user => 
    !attendance.some(a => 
      a.userId && a.userId._id.toString() === user._id.toString() && 
      (a.status === 'present' || a.status === 'late' || a.status === 'half-day')
    )
  );

  const lateEmployees = attendance.filter(a => a.status === 'late');

  res.json({
    present: presentEmployees.length,
    absent: absentEmployees.length,
    late: lateEmployees.length,
    presentEmployees,
    absentEmployees,
    lateEmployees
  });
});

module.exports = {
  checkIn,
  checkOut,
  getMyHistory,
  getMySummary,
  getTodayStatus,
  getAllAttendance,
  getEmployeeAttendance,
  getTeamSummary,
  exportAttendance,
  getTodayStatusManager,
};