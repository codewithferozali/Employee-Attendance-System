const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  checkInTime: {
    type: Date
  },
  checkOutTime: {
    type: Date
  },
  status: {
    type: String,
    enum: ['present', 'absent', 'late', 'half-day'],
    default: 'absent'
  },
  totalHours: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Compound index to ensure one attendance record per user per day
attendanceSchema.index({ userId: 1, date: 1 }, { unique: true });

// Calculate total hours worked
attendanceSchema.methods.calculateTotalHours = function() {
  if (this.checkInTime && this.checkOutTime) {
    const diff = this.checkOutTime - this.checkInTime;
    this.totalHours = parseFloat((diff / (1000 * 60 * 60)).toFixed(2));
  }
  return this.totalHours;
};

// Determine status based on check-in time
attendanceSchema.methods.determineStatus = function() {
  if (!this.checkInTime) {
    this.status = 'absent';
    return;
  }

  const checkInHour = this.checkInTime.getHours();
  const checkInMinute = this.checkInTime.getMinutes();
  
  // Consider late if check-in after 9:30 AM
  if (checkInHour > 9 || (checkInHour === 9 && checkInMinute > 30)) {
    this.status = 'late';
  } else {
    this.status = 'present';
  }
  
  // If worked less than 4 hours, mark as half-day
  if (this.totalHours > 0 && this.totalHours < 4) {
    this.status = 'half-day';
  }
};

module.exports = mongoose.model('Attendance', attendanceSchema);