import React from 'react'
import { useSelector } from 'react-redux'
import { User, Mail, CreditCard, Building, Calendar } from 'lucide-react'

const Profile = () => {
  const { user } = useSelector((state) => state.auth)

  const profileInfo = [
    {
      icon: User,
      label: 'Full Name',
      value: user?.name
    },
    {
      icon: Mail,
      label: 'Email Address',
      value: user?.email
    },
    {
      icon: CreditCard,  // Changed from IdCard to CreditCard
      label: 'Employee ID',
      value: user?.employeeId
    },
    {
      icon: Building,
      label: 'Department',
      value: user?.department
    },
    {
      icon: User,
      label: 'Role',
      value: user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)
    }
  ]

  return (
    <div className="space-y-6">
      <div className="bg-white shadow rounded-lg p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">My Profile</h1>
        <p className="text-gray-600">View and manage your profile information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Personal Information</h2>
          
          <div className="space-y-6">
            {profileInfo.map((item, index) => (
              <div key={index} className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <item.icon className="h-5 w-5 text-indigo-600" />
                  </div>
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-500">{item.label}</p>
                  <p className="text-lg font-semibold text-gray-900">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Profile Summary */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Profile Summary</h2>
          
          <div className="space-y-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <User className="h-8 w-8 text-blue-600 mx-auto mb-2" />
              <div className="text-sm text-blue-600">Account Type</div>
              <div className="text-lg font-semibold text-blue-900">
                {user?.role === 'manager' ? 'Manager' : 'Employee'}
              </div>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Building className="h-8 w-8 text-green-600 mx-auto mb-2" />
              <div className="text-sm text-green-600">Department</div>
              <div className="text-lg font-semibold text-green-900">
                {user?.department}
              </div>
            </div>

            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <CreditCard className="h-8 w-8 text-purple-600 mx-auto mb-2" />
              <div className="text-sm text-purple-600">Employee ID</div>
              <div className="text-lg font-semibold text-purple-900">
                {user?.employeeId}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Account Information</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-md font-medium text-gray-900 mb-2">Security</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your account is secured with encrypted password protection.
            </p>
            <button className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
              Change Password
            </button>
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <h3 className="text-md font-medium text-gray-900 mb-2">Support</h3>
            <p className="text-sm text-gray-600 mb-4">
              Need help with your account or attendance system?
            </p>
            <button className="text-sm text-indigo-600 hover:text-indigo-500 font-medium">
              Contact Support
            </button>
          </div>
        </div>
      </div>

      {/* System Information */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">System Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <span className="font-medium text-gray-700">Attendance System</span>
            <p className="text-gray-600">Version 1.0.0</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Last Login</span>
            <p className="text-gray-600">Recently</p>
          </div>
          <div>
            <span className="font-medium text-gray-700">Account Created</span>
            <p className="text-gray-600">{new Date().toLocaleDateString()}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Profile