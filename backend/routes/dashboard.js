const express = require('express');
const {
  getEmployeeDashboard,
  getManagerDashboard,
} = require('../controllers/dashboardController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/employee', getEmployeeDashboard);
router.get('/manager', authorize('manager'), getManagerDashboard);

module.exports = router;