import React, { useState } from 'react'
import { exportAttendance } from '../services/attendanceService'
import toast from 'react-hot-toast'
import { Download, Filter, Calendar, FileText } from 'lucide-react'

const Reports = () => {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: ''
  })
  const [isExporting, setIsExporting] = useState(false)

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleExport = async () => {
    if (!filters.startDate || !filters.endDate) {
      toast.error('Please select start and end dates')
      return
    }

    setIsExporting(true)
    try {
      const blob = await exportAttendance(filters)
      
      // Create download link
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `attendance-report-${filters.startDate}-to-${filters.endDate}.csv`
      
      document.body.appendChild(a)
      a.click()
      
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      
      toast.success('Report exported successfully!')
    } catch (error) {
      toast.error('Failed to export report')
      console.error('Export error:', error)
    } finally {
      setIsExporting(false)
    }
  }

  const clearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      employeeId: ''
    })
  }

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Attendance Reports</h1>
        <p className="text-gray-600">Generate and export attendance reports</p>
      </div>

      {/* Report Filters */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Filter className="h-5 w-5 mr-2" />
          Report Filters
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Start Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={filters.startDate}
                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                className="pl-10 block w-full border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              End Date *
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                className="pl-10 block w-full border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Employee ID (Optional)
            </label>
            <input
              type="text"
              value={filters.employeeId}
              onChange={(e) => handleFilterChange('employeeId', e.target.value)}
              className="block w-full border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              placeholder="EMP001"
            />
          </div>
        </div>

        <div className="flex justify-end space-x-3 mt-6">
          <button
            onClick={clearFilters}
            className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            Clear Filters
          </button>
          <button
            onClick={handleExport}
            disabled={isExporting || !filters.startDate || !filters.endDate}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
          >
            <Download className="h-4 w-4 mr-2" />
            {isExporting ? 'Exporting...' : 'Export Report'}
          </button>
        </div>
      </div>

      {/* Report Information */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-3 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Report Information
        </h3>
        <div className="text-blue-800 space-y-2">
          <p><strong>Report Format:</strong> CSV (Comma Separated Values)</p>
          <p><strong>Included Data:</strong></p>
          <ul className="list-disc list-inside ml-4 space-y-1">
            <li>Employee Name and ID</li>
            <li>Department</li>
            <li>Date</li>
            <li>Check-in and Check-out Times</li>
            <li>Attendance Status</li>
            <li>Total Hours Worked</li>
          </ul>
          <p className="mt-3"><strong>Note:</strong> Reports can be opened in Excel, Google Sheets, or any spreadsheet application.</p>
        </div>
      </div>

      {/* Quick Export Options */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Export Options</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            onClick={() => {
              const today = new Date()
              const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
              const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0)
              
              setFilters({
                startDate: startOfMonth.toISOString().split('T')[0],
                endDate: endOfMonth.toISOString().split('T')[0],
                employeeId: ''
              })
            }}
            className="p-4 border border-gray-200 rounded-lg text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <div className="text-sm font-medium text-gray-900">Current Month</div>
            <div className="text-sm text-gray-500">Export data for the current month</div>
          </button>

          <button
            onClick={() => {
              const today = new Date()
              const startOfWeek = new Date(today)
              startOfWeek.setDate(today.getDate() - today.getDay())
              const endOfWeek = new Date(today)
              endOfWeek.setDate(today.getDate() + (6 - today.getDay()))
              
              setFilters({
                startDate: startOfWeek.toISOString().split('T')[0],
                endDate: endOfWeek.toISOString().split('T')[0],
                employeeId: ''
              })
            }}
            className="p-4 border border-gray-200 rounded-lg text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <div className="text-sm font-medium text-gray-900">Current Week</div>
            <div className="text-sm text-gray-500">Export data for the current week</div>
          </button>

          <button
            onClick={() => {
              const today = new Date()
              const startOfYear = new Date(today.getFullYear(), 0, 1)
              const endOfYear = new Date(today.getFullYear(), 11, 31)
              
              setFilters({
                startDate: startOfYear.toISOString().split('T')[0],
                endDate: endOfYear.toISOString().split('T')[0],
                employeeId: ''
              })
            }}
            className="p-4 border border-gray-200 rounded-lg text-left hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <div className="text-sm font-medium text-gray-900">Current Year</div>
            <div className="text-sm text-gray-500">Export data for the current year</div>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Reports