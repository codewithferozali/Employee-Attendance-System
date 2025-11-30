import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import Login from './pages/Login'
import Register from './pages/Register'
import EmployeeDashboard from './pages/EmployeeDashboard'
import ManagerDashboard from './pages/ManagerDashboard'
import AttendanceHistory from './pages/AttendanceHistory'
import MarkAttendance from './pages/MarkAttendance'
import Profile from './pages/Profile'
import AllAttendance from './pages/AllAttendance'
import Reports from './pages/Reports'

function App() {
  const { user } = useSelector((state) => state.auth)

  return (
    <>
      <Router>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
          
          <Route path="/" element={user ? <Layout /> : <Navigate to="/login" />}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={
              user?.role === 'manager' ? <ManagerDashboard /> : <EmployeeDashboard />
            } />
            <Route path="attendance" element={<MarkAttendance />} />
            <Route path="history" element={<AttendanceHistory />} />
            <Route path="profile" element={<Profile />} />
            
            {/* Manager only routes */}
            {user?.role === 'manager' && (
              <>
                <Route path="all-attendance" element={<AllAttendance />} />
                <Route path="reports" element={<Reports />} />
              </>
            )}
          </Route>
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </>
  )
}

export default App