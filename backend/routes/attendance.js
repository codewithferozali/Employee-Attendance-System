const express = require('express');
const {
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
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Employee routes
router.use(protect);
router.post('/checkin', checkIn);
router.post('/checkout', checkOut);
router.get('/my-history', getMyHistory);
router.get('/my-summary', getMySummary);
router.get('/today', getTodayStatus);

// Manager routes
router.get('/all', authorize('manager'), getAllAttendance);
router.get('/employee/:id', authorize('manager'), getEmployeeAttendance);
router.get('/summary', authorize('manager'), getTeamSummary);
router.get('/export', authorize('manager'), exportAttendance);
router.get('/today-status', authorize('manager'), getTodayStatusManager);

module.exports = router;