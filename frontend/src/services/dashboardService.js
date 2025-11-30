import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: API_URL,
})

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

// Get employee dashboard
const getEmployeeDashboard = async () => {
  const response = await api.get('/dashboard/employee')
  return response.data
}

// Get manager dashboard
const getManagerDashboard = async () => {
  const response = await api.get('/dashboard/manager')
  return response.data
}

const dashboardService = {
  getEmployeeDashboard,
  getManagerDashboard,
}

export default dashboardService

// Also export named exports for direct imports
export {
  getEmployeeDashboard,
  getManagerDashboard
}