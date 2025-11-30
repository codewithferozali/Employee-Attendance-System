import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getTodayStatus, checkIn, checkOut } from '../store/slices/attendanceSlice'
import toast from 'react-hot-toast'
import { Clock, Calendar, CheckCircle, XCircle } from 'lucide-react'

const MarkAttendance = () => {
  const dispatch = useDispatch()
  const { todayStatus, isLoading } = useSelector((state) => state.attendance)
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    dispatch(getTodayStatus())
    
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [dispatch])

  const handleCheckIn = async () => {
    try {
      await dispatch(checkIn()).unwrap()
      toast.success('Checked in successfully!')
      dispatch(getTodayStatus())
    } catch (error) {
      toast.error(error)
    }
  }

  const handleCheckOut = async () => {
    try {
      await dispatch(checkOut()).unwrap()
      toast.success('Checked out successfully!')
      dispatch(getTodayStatus())
    } catch (error) {
      toast.error(error)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return 'text-green-600 bg-green-100'
      case 'late': return 'text-yellow-600 bg-yellow-100'
      case 'half-day': return 'text-orange-600 bg-orange-100'
      case 'absent': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'present': return 'Present'
      case 'late': return 'Late'
      case 'half-day': return 'Half Day'
      case 'absent': return 'Absent'
      case 'not-checked-in': return 'Not Checked In'
      default: return status
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Mark Attendance</h1>
        <p className="text-gray-600">Record your daily check-in and check-out times</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Current Time & Status */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Current Status</h2>
          <div className="text-center space-y-4">
            <div className="flex justify-center items-center space-x-4">
              <Clock className="h-8 w-8 text-gray-400" />
              <div className="text-3xl font-bold text-gray-900">
                {currentTime.toLocaleTimeString()}
              </div>
            </div>
            <div className="text-lg text-gray-600">
              {currentTime.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
            <div className="mt-4">
              <span className={`inline-flex px-4 py-2 rounded-full text-lg font-semibold ${getStatusColor(todayStatus?.status)}`}>
                {getStatusText(todayStatus?.status)}
              </span>
            </div>
          </div>
        </div>

        {/* Attendance Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-4">
            {(!todayStatus || todayStatus.status === 'not-checked-in' || !todayStatus.checkInTime) ? (
              <button
                onClick={handleCheckIn}
                disabled={isLoading}
                className="w-full bg-green-600 text-white py-4 px-6 rounded-lg hover:bg-green-700 disabled:opacity-50 flex items-center justify-center text-lg font-semibold"
              >
                <CheckCircle className="h-6 w-6 mr-3" />
                Check In Now
              </button>
            ) : todayStatus.checkInTime && !todayStatus.checkOutTime ? (
              <button
                onClick={handleCheckOut}
                disabled={isLoading}
                className="w-full bg-red-600 text-white py-4 px-6 rounded-lg hover:bg-red-700 disabled:opacity-50 flex items-center justify-center text-lg font-semibold"
              >
                <XCircle className="h-6 w-6 mr-3" />
                Check Out Now
              </button>
            ) : (
              <div className="text-center space-y-3">
                <div className="text-green-600 text-lg font-semibold">
                  ✅ All done for today!
                </div>
                <p className="text-gray-600">
                  You have completed your attendance for today.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Today's Record */}
      {todayStatus && (todayStatus.checkInTime || todayStatus.checkOutTime) && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Record</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Check In</div>
              <div className="text-lg font-semibold text-gray-900">
                {todayStatus.checkInTime ? new Date(todayStatus.checkInTime).toLocaleTimeString() : 'N/A'}
              </div>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Check Out</div>
              <div className="text-lg font-semibold text-gray-900">
                {todayStatus.checkOutTime ? new Date(todayStatus.checkOutTime).toLocaleTimeString() : 'N/A'}
              </div>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-sm text-gray-600 mb-1">Total Hours</div>
              <div className="text-lg font-semibold text-gray-900">
                {todayStatus.totalHours || 0}h
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Attendance Guidelines */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3">Attendance Guidelines</h3>
        <ul className="text-blue-800 space-y-2">
          <li>• Check in when you start your work day</li>
          <li>• Check out when you finish your work day</li>
          <li>• Check-in after 9:30 AM will be marked as late</li>
          <li>• Working less than 4 hours will be marked as half-day</li>
          <li>• Contact your manager if you face any issues</li>
        </ul>
      </div>
    </div>
  )
}

export default MarkAttendance