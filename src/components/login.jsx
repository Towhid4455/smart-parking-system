import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { login, register, resetPassword } from '../api'
import { getCurrentUser, setCurrentUser, setAuthToken } from '../auth'

export function AuthPage() {
  const navigate = useNavigate()
  const [loginData, setLoginData] = useState({ identifier: '', password: '' })
  const [registerData, setRegisterData] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [forgotData, setForgotData] = useState({ email: '', password: '', confirmPassword: '' })
  const [showForgot, setShowForgot] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  useEffect(() => {
    const currentUser = getCurrentUser()
    if (currentUser) {
      navigate(currentUser.role === 'admin' ? '/admin-dashboard' : '/user-dashboard', { replace: true })
    }
  }, [navigate])

  const handleLogin = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')

    try {
      const result = await login(loginData)
      setCurrentUser(result.user)
      setAuthToken(result.token)
      if (result.user.role === 'admin') {
        navigate('/admin-dashboard')
      } else {
        navigate('/user-dashboard')
      }
    } catch (err) {
      setError(err.message)
    }
  }

  const handleRegister = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')

    if (!registerData.username.trim() || !registerData.email.trim() || !registerData.password || !registerData.confirmPassword) {
      setError('Please complete all registration fields.')
      return
    }
    if (registerData.password !== registerData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      const result = await register({
        username: registerData.username.trim(),
        email: registerData.email.trim(),
        password: registerData.password,
      })
      setCurrentUser(result.user)
      setAuthToken(result.token)
      navigate('/user-dashboard')
    } catch (err) {
      setError(err.message)
    }
  }

  const handleForgotPassword = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')

    if (!forgotData.email.trim() || !forgotData.password || !forgotData.confirmPassword) {
      setError('Please fill in all password reset fields.')
      return
    }
    if (forgotData.password !== forgotData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    try {
      await resetPassword({
        email: forgotData.email.trim(),
        password: forgotData.password,
        confirmPassword: forgotData.confirmPassword,
      })
      setInfo('Password updated successfully. You can now login with your new password.')
      setForgotData({ email: '', password: '', confirmPassword: '' })
      setShowForgot(false)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">SmartPark</h1>
        <Link to="/" className="text-sm text-gray-600 hover:text-gray-900">
          Back to Home
        </Link>
      </header>

      <h2 className="text-center text-2xl font-semibold mt-6">Login / Register</h2>

      {error && (
        <div className="mx-auto mt-6 max-w-2xl rounded-xl bg-red-100 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      {info && (
        <div className="mx-auto mt-6 max-w-2xl rounded-xl bg-green-100 px-4 py-3 text-sm text-green-700">
          {info}
        </div>
      )}

      <div className="flex flex-col md:flex-row justify-center items-start gap-8 mt-10 px-4 pb-10">
        <form onSubmit={handleLogin} className="bg-white p-6 rounded-xl shadow w-full max-w-sm">
          <h3 className="text-lg font-semibold mb-4">Login</h3>

          <input
            type="text"
            placeholder="Username or Email"
            value={loginData.identifier}
            onChange={(event) => setLoginData({ ...loginData, identifier: event.target.value })}
            className="w-full mb-3 px-3 py-2 border rounded-md"
          />

          <input
            type="password"
            placeholder="Password"
            value={loginData.password}
            onChange={(event) => setLoginData({ ...loginData, password: event.target.value })}
            className="w-full mb-3 px-3 py-2 border rounded-md"
          />

          <button type="submit" className="w-full bg-green-500 text-white py-2 rounded-full hover:bg-green-600">
            Login
          </button>

          <p
            className="text-sm mt-4 text-gray-500 cursor-pointer hover:text-green-600"
            onClick={() => {
              setError('')
              setInfo('')
              setShowForgot(!showForgot)
            }}
          >
            Forgot Password?
          </p>

          {showForgot && (
            <div className="mt-4 space-y-3">
              <div>
                <input
                  type="email"
                  placeholder="Registered Email"
                  value={forgotData.email}
                  onChange={(event) => setForgotData({ ...forgotData, email: event.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="New Password"
                  value={forgotData.password}
                  onChange={(event) => setForgotData({ ...forgotData, password: event.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={forgotData.confirmPassword}
                  onChange={(event) => setForgotData({ ...forgotData, confirmPassword: event.target.value })}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <button
                type="button"
                onClick={handleForgotPassword}
                className="w-full bg-blue-500 text-white py-2 rounded-full hover:bg-blue-600"
              >
                Reset Password
              </button>
            </div>
          )}
        </form>

        <form onSubmit={handleRegister} className="bg-white p-6 rounded-xl shadow w-full max-w-sm">
          <h3 className="text-lg font-semibold mb-4">Register</h3>

          <input
            type="text"
            placeholder="Username"
            value={registerData.username}
            onChange={(event) => setRegisterData({ ...registerData, username: event.target.value })}
            className="w-full mb-3 px-3 py-2 border rounded-md"
          />

          <input
            type="email"
            placeholder="Email"
            value={registerData.email}
            onChange={(event) => setRegisterData({ ...registerData, email: event.target.value })}
            className="w-full mb-3 px-3 py-2 border rounded-md"
          />

          <input
            type="password"
            placeholder="Password"
            value={registerData.password}
            onChange={(event) => setRegisterData({ ...registerData, password: event.target.value })}
            className="w-full mb-3 px-3 py-2 border rounded-md"
          />

          <input
            type="password"
            placeholder="Confirm Password"
            value={registerData.confirmPassword}
            onChange={(event) => setRegisterData({ ...registerData, confirmPassword: event.target.value })}
            className="w-full mb-4 px-3 py-2 border rounded-md"
          />

          <button type="submit" className="w-full bg-slate-800 text-white py-2 rounded-full hover:bg-slate-900">
            Register
          </button>
        </form>
      </div>
    </div>
  )
}
