import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
})

// Add auth token to requests
api.interceptors.request.use(
  (config) => {
    const user = JSON.parse(localStorage.getItem('user'))
    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Check in
const checkIn = async () => {
  const response = await api.post('/attendance/checkin')
  return response.data
}

// Check out
const checkOut = async () => {
  const response = await api.post('/attendance/checkout')
  return response.data
}

// Get today's status
const getTodayStatus = async () => {
  const response = await api.get('/attendance/today')
  return response.data
}

// Get my history
const getMyHistory = async (filters = {}) => {
  const params = new URLSearchParams()
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key])
  })
  
  const response = await api.get(`/attendance/my-history?${params}`)
  return response.data
}

// Get monthly summary
const getMonthlySummary = async (filters = {}) => {
  const params = new URLSearchParams()
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key])
  })
  
  const response = await api.get(`/attendance/my-summary?${params}`)
  return response.data
}

// Get all attendance (Manager)
const getAllAttendance = async (filters = {}) => {
  const params = new URLSearchParams()
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key])
  })
  
  const response = await api.get(`/attendance/all?${params}`)
  return response.data
}

// Get team summary (Manager)
const getTeamSummary = async (filters = {}) => {
  const params = new URLSearchParams()
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key])
  })
  
  const response = await api.get(`/attendance/summary?${params}`)
  return response.data
}

// Export attendance (Manager)
const exportAttendance = async (filters = {}) => {
  const params = new URLSearchParams()
  Object.keys(filters).forEach(key => {
    if (filters[key]) params.append(key, filters[key])
  })
  
  const response = await api.get(`/attendance/export?${params}`, {
    responseType: 'blob'
  })
  return response.data
}

// Get today's status (Manager)
const getTodayStatusManager = async () => {
  const response = await api.get('/attendance/today-status')
  return response.data
}

const attendanceService = {
  checkIn,
  checkOut,
  getTodayStatus,
  getMyHistory,
  getMonthlySummary,
  getAllAttendance,
  getTeamSummary,
  exportAttendance,
  getTodayStatusManager,
}

export default attendanceService

// Also export named exports for direct imports
export {
  checkIn,
  checkOut,
  getTodayStatus,
  getMyHistory,
  getMonthlySummary,
  getAllAttendance,
  getTeamSummary,
  exportAttendance,
  getTodayStatusManager
}