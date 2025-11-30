import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { getTodayStatus, checkIn, checkOut } from '../store/slices/attendanceSlice'
import { getEmployeeDashboard } from '../services/dashboardService'
import toast from 'react-hot-toast'
import { Clock, Calendar, UserCheck, UserX, Clock4 } from 'lucide-react'

const EmployeeDashboard = () => {
  const dispatch = useDispatch()
  const { user } = useSelector((state) => state.auth)
  const { todayStatus, isLoading } = useSelector((state) => state.attendance)
  const [dashboardData, setDashboardData] = useState(null)

  useEffect(() => {
    dispatch(getTodayStatus())
    loadDashboardData()
  }, [dispatch])

  const loadDashboardData = async () => {
    try {
      const data = await getEmployeeDashboard()
      setDashboardData(data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    }
  }

  const handleCheckIn = async () => {
    try {
      await dispatch(checkIn()).unwrap()
      toast.success('Checked in successfully!')
      dispatch(getTodayStatus())
      loadDashboardData()
    } catch (error) {
      toast.error(error)
    }
  }

  const handleCheckOut = async () => {
    try {
      await dispatch(checkOut()).unwrap()
      toast.success('Checked out successfully!')
      dispatch(getTodayStatus())
      loadDashboardData()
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

  if (!dashboardData) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Here's your attendance overview for today</p>
      </div>

      {/* Today's Status & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Status */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Today's Status</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(todayStatus?.status)}`}>
                {getStatusText(todayStatus?.status)}
              </p>
              {todayStatus?.checkInTime && (
                <p className="text-sm text-gray-600 mt-2">
                  Checked in: {new Date(todayStatus.checkInTime).toLocaleTimeString()}
                </p>
              )}
              {todayStatus?.checkOutTime && (
                <p className="text-sm text-gray-600">
                  Checked out: {new Date(todayStatus.checkOutTime).toLocaleTimeString()}
                </p>
              )}
            </div>
            <Clock className="h-12 w-12 text-gray-400" />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {(!todayStatus || todayStatus.status === 'not-checked-in' || !todayStatus.checkInTime) ? (
              <button
                onClick={handleCheckIn}
                disabled={isLoading}
                className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 flex items-center justify-center"
              >
                <Clock className="h-5 w-5 mr-2" />
                Check In
              </button>
            ) : todayStatus.checkInTime && !todayStatus.checkOutTime ? (
              <button
                onClick={handleCheckOut}
                disabled={isLoading}
                className="w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
              >
                <Clock className="h-5 w-5 mr-2" />
                Check Out
              </button>
            ) : (
              <p className="text-center text-gray-600">All done for today!</p>
            )}
          </div>
        </div>

        {/* Monthly Summary */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">This Month</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-600">Present:</span>
              <span className="font-semibold text-green-600">
                {dashboardData.monthlySummary?.present || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Absent:</span>
              <span className="font-semibold text-red-600">
                {dashboardData.monthlySummary?.absent || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Late:</span>
              <span className="font-semibold text-yellow-600">
                {dashboardData.monthlySummary?.late || 0}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Total Hours:</span>
              <span className="font-semibold text-blue-600">
                {dashboardData.monthlySummary?.totalHours || 0}h
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Present</p>
              <p className="text-2xl font-semibold text-gray-900">
                {dashboardData.monthlySummary?.present || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <UserX className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Absent</p>
              <p className="text-2xl font-semibold text-gray-900">
                {dashboardData.monthlySummary?.absent || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock4 className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Late</p>
              <p className="text-2xl font-semibold text-gray-900">
                {dashboardData.monthlySummary?.late || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Hours</p>
              <p className="text-2xl font-semibold text-gray-900">
                {dashboardData.monthlySummary?.totalHours || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Attendance */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Attendance (Last 7 Days)</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check In
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Check Out
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Hours
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dashboardData.recentAttendance?.map((record) => (
                <tr key={record._id}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(record.status)}`}>
                      {getStatusText(record.status)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.checkInTime ? new Date(record.checkInTime).toLocaleTimeString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.checkOutTime ? new Date(record.checkOutTime).toLocaleTimeString() : 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.totalHours || 0}h
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default EmployeeDashboard