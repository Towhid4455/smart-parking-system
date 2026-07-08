import React, { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, resetPassword } from '../api'
import { getCurrentUser, setCurrentUser, setAuthToken } from '../auth'

const ADMIN_EMAIL = 'admin@smartpark.com'

const AdminLogin = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [forgotMode, setForgotMode] = useState(false)
  const [forgotMessage, setForgotMessage] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser?.role === 'admin') {
      navigate('/admin-dashboard', { replace: true })
    }
  }, [navigate])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!formData.username || !formData.password) {
      setError('Please enter both username and password.')
      return
    }

    try {
      const result = await login({ identifier: formData.username, password: formData.password })
      if (result.user.role !== 'admin') {
        setError('Admin access required.')
        return
      }
      setCurrentUser(result.user)
      setAuthToken(result.token)
      navigate('/admin-dashboard')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleForgotPassword = () => {
    setForgotMode(true)
    setForgotMessage('')
    setError('')
    setNewPassword('')
    setConfirmPassword('')
  }

  const handleResetPassword = async () => {
    setError('')
    if (formData.username !== 'admin') {
      setError('Enter admin as username to reset password.')
      return
    }
    if (!newPassword || !confirmPassword) {
      setError('Enter and confirm the new password.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    if (newPassword.length < 6) {
      setError('Password should be at least 6 characters.')
      return
    }

    try {
      await resetPassword({ email: ADMIN_EMAIL, password: newPassword, confirmPassword })
      setForgotMode(false)
      setForgotMessage('Password changed successfully. Login with the new password.')
      setFormData({ username: 'admin', password: '' })
      setNewPassword('')
      setConfirmPassword('')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      
      {/* Top Branding Header */}
      <header className="p-10 flex flex-col gap-4">
        <div className="flex items-center gap-2 font-bold text-gray-800 text-lg">
          <span className="text-green-500 text-xl">🚗</span>
          <span>SmartPark</span>
        </div>
        
      </header>

      {/* Login Card Container */}
      <main className="grow flex items-center justify-center -mt-20">
        <div className="bg-white p-10 rounded-4xl shadow-xl border border-gray-100 w-full max-w-md">
          <h1 className="text-center text-xl font-bold text-gray-800 mb-10">
            Admin Login
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && <div className="rounded-xl bg-red-100 p-3 text-sm text-red-700">{error}</div>}
            {/* Username Input */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-2">
                Username
              </label>
              <input
                type="text"
                placeholder="Enter your username"
                className="w-full px-6 py-3 rounded-full border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition-all placeholder:text-gray-300"
                value={formData.username}
                onChange={(e) => setFormData({...formData, username: e.target.value})}
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="block text-sm font-bold text-gray-700 ml-2">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter your password"
                className="w-full px-6 py-3 rounded-full border border-gray-200 bg-gray-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition-all placeholder:text-gray-300"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>

            {/* Login Button */}
            <button
              type="submit"
              className="w-full bg-[#32CD32] hover:bg-green-600 text-white font-bold py-3 rounded-full shadow-md transition-transform active:scale-95"
            >
              Login
            </button>

            {/* Forgot Password Link */}
            <div className="text-center space-y-2">
              <button
                type="button"
                onClick={handleForgotPassword}
                className="text-sm font-semibold text-green-500 hover:text-green-600 transition block"
              >
                Forgot Password?
              </button>
              <Link to="/terms" className="text-sm font-semibold text-slate-500 hover:text-slate-700 transition block">
                Terms of Service
              </Link>
              {forgotMessage && (
                <p className="text-xs text-gray-500">{forgotMessage}</p>
              )}
            </div>

            {forgotMode && (
              <div className="rounded-3xl border border-gray-200 bg-gray-50 p-5 mt-6 text-left">
                <h3 className="text-sm font-bold text-gray-900 mb-3">Reset Admin Password</h3>
                <div className="space-y-3">
                  <div>
                    <label className="block mb-1 text-xs font-semibold text-gray-700">New Password</label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-full border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-400"
                      placeholder="Enter new password"
                    />
                  </div>
                  <div>
                    <label className="block mb-1 text-xs font-semibold text-gray-700">Confirm Password</label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-full border border-gray-200 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-green-400"
                      placeholder="Confirm new password"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleResetPassword}
                      className="flex-1 rounded-full bg-green-500 px-4 py-3 text-sm font-bold text-white hover:bg-green-600 transition"
                    >
                      Reset Password
                    </button>
                    <button
                      type="button"
                      onClick={() => setForgotMode(false)}
                      className="flex-1 rounded-full bg-gray-200 px-4 py-3 text-sm font-bold text-gray-700 hover:bg-gray-300 transition"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </form>
        </div>
      </main>

    </div>
  );
};

export default AdminLogin;
