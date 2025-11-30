import React, { useEffect, useState } from 'react'
import { useSelector } from 'react-redux'
import { getManagerDashboard } from '../services/dashboardService'
import { getTodayStatusManager } from '../services/attendanceService'
import toast from 'react-hot-toast'
import { Users, UserCheck, UserX, Clock, TrendingUp, Building } from 'lucide-react'

const ManagerDashboard = () => {
  const { user } = useSelector((state) => state.auth)
  const [dashboardData, setDashboardData] = useState(null)
  const [todayStatus, setTodayStatus] = useState(null)

  useEffect(() => {
    loadDashboardData()
    loadTodayStatus()
  }, [])

  const loadDashboardData = async () => {
    try {
      const data = await getManagerDashboard()
      setDashboardData(data)
    } catch (error) {
      toast.error('Failed to load dashboard data')
    }
  }

  const loadTodayStatus = async () => {
    try {
      const data = await getTodayStatusManager()
      setTodayStatus(data)
    } catch (error) {
      toast.error('Failed to load today\'s status')
    }
  }

  if (!dashboardData || !todayStatus) {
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
          Welcome, {user?.name}!
        </h1>
        <p className="text-gray-600">Team attendance overview and analytics</p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Employees</p>
              <p className="text-2xl font-semibold text-gray-900">
                {dashboardData.totalEmployees}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Present Today</p>
              <p className="text-2xl font-semibold text-gray-900">
                {todayStatus.present}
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
              <p className="text-sm font-medium text-gray-600">Absent Today</p>
              <p className="text-2xl font-semibold text-gray-900">
                {todayStatus.absent}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <Clock className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Late Today</p>
              <p className="text-2xl font-semibold text-gray-900">
                {todayStatus.late}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Trend */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Weekly Attendance Trend</h2>
          <div className="space-y-3">
            {dashboardData.weeklyTrend?.map((day, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600 w-16">{day.date}</span>
                <div className="flex-1 mx-4">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-600 h-2 rounded-full"
                      style={{ width: `${(day.present / day.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <span className="text-sm text-gray-900 w-12">
                  {day.present}/{day.total}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Department-wise Stats */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Department-wise Attendance</h2>
          <div className="space-y-4">
            {Object.entries(dashboardData.departmentWise || {}).map(([dept, stats]) => (
              <div key={dept} className="flex items-center justify-between">
                <div className="flex items-center">
                  <Building className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm font-medium text-gray-900">{dept}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-900">
                    {stats.present}/{stats.total} present
                  </p>
                  <p className="text-xs text-gray-500">
                    {Math.round((stats.present / stats.total) * 100)}% attendance
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Absent Employees Today */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Absent Employees Today</h2>
        {dashboardData.absentEmployees?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dashboardData.absentEmployees.map((employee, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.employeeId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {employee.department}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 py-4">All employees are present today! 🎉</p>
        )}
      </div>

      {/* Today's Late Arrivals */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Late Arrivals Today</h2>
        {todayStatus.lateEmployees?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Employee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Check-in Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {todayStatus.lateEmployees.map((attendance) => (
                  <tr key={attendance._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {attendance.userId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(attendance.checkInTime).toLocaleTimeString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {attendance.userId?.department}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-500 py-4">No late arrivals today! 👍</p>
        )}
      </div>
    </div>
  )
}

export default ManagerDashboard