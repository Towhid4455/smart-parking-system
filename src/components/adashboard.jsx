import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getAdminBookings, getAdminUsers, adminUpdateBooking, adminDeleteBooking, adminUpdateUser, getSlots, adminCreateSlot, adminUpdateSlot, logout } from '../api';
import { clearAuthData } from '../auth';

const AdminDashboard = () => {
  const [feedback, setFeedback] = useState('')
  const [users, setUsers] = useState([])
  const [bookings, setBookings] = useState([])
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'Slot Availability', path: '/slots' },
    { label: 'Slot Booking', path: '/booking' },
    { label: 'Entry/Exit Record', path: '/records' },
    { label: 'User Dashboard', path: '/user-dashboard' },
    { label: 'Admin Login', path: '/admin-login' },
    { label: 'Admin Dashboard', path: '/admin-dashboard' }
  ];

  const totalSlots = slots.length
  const availableSlots = slots.filter((slot) => slot.status === 'Available').length
  const unavailableSlots = totalSlots - availableSlots
  const activeBookingsCount = bookings.filter((booking) => booking.status === 'Booked').length
  const completedBookingsCount = bookings.filter((booking) => booking.status === 'Completed').length

  const usageTrend = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, index) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - index))
      return {
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        dateKey: date.toISOString().slice(0, 10),
        count: 0,
      }
    })

    const counts = bookings.reduce((acc, booking) => {
      const key = booking.bookedAt ? new Date(booking.bookedAt).toISOString().slice(0, 10) : null
      if (!key) return acc
      const day = acc.find((entry) => entry.dateKey === key)
      if (day) day.count += 1
      return acc
    }, days)

    const max = Math.max(...counts.map((item) => item.count), 1)
    return counts.map((item) => ({ ...item, pct: (item.count / max) * 100 }))
  }, [bookings])

  useEffect(() => {
    const loadAdminData = async () => {
      try {
        const [usersResult, bookingsResult] = await Promise.all([getAdminUsers(), getAdminBookings()])
        setUsers(usersResult.users)
        setBookings(bookingsResult.bookings)
        const slotsResult = await getSlots()
        setSlots(slotsResult.slots || [])
      } catch (err) {
        handleAdminError(err)
      } finally {
        setLoading(false)
      }
    }

    loadAdminData()
  }, [navigate])

  const handleLogout = async () => {
    try {
      await logout()
    } catch (err) {
      console.error('Logout failed', err)
    }
    clearAuthData()
    navigate('/admin-login')
  }

  const handleAdminError = (err) => {
    const authError = /Authentication required|Invalid or expired token|Admin access required/.test(err.message)
    if (authError) {
      clearAuthData()
      setFeedback('Session expired. Redirecting to admin login...')
      setTimeout(() => navigate('/admin-login'), 1500)
    } else {
      setFeedback(err.message)
    }
  }

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Top Header Border */}
      <div className="h-1 bg-gray-800 w-full"></div>

      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100">
        <div className="font-bold text-gray-800 flex items-center gap-2">
          <span>🚗</span> SmartPark Admin
        </div>
       
      </nav>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-gray-50 p-6 border-r border-gray-100">
          <h3 className="font-bold text-gray-700 mb-6 px-2">Quick Access</h3>
          <div className="space-y-3">
            <div className="rounded-3xl bg-green-50 p-4 text-sm text-green-700 border border-green-100">
              <p className="font-semibold">Users</p>
              <p>{loading ? 'Loading...' : `${users.length} registered`}</p>
            </div>
            <div className="rounded-3xl bg-green-50 p-4 text-sm text-green-700 border border-green-100">
              <p className="font-semibold">Bookings</p>
              <p>{loading ? 'Loading...' : `${bookings.length} total`}</p>
            </div>
            <button
              onClick={handleLogout}
              className="w-full bg-red-500 text-white rounded-full py-3 text-sm font-semibold hover:bg-red-600 transition"
            >
              Logout
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 p-8 bg-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            
            {/* Parking Capacity */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-800 mb-4">Parking Capacity</h4>
              <p className="text-sm text-gray-500 mb-4">Total slots: {totalSlots}</p>
              <div className="space-y-3">
                <div className="text-sm flex justify-between text-gray-600">
                  <span>Available</span>
                  <span>{availableSlots}</span>
                </div>
                <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full bg-emerald-500" style={{ width: `${totalSlots ? (availableSlots / totalSlots) * 100 : 0}%` }} />
                </div>
                <div className="text-sm flex justify-between text-gray-600">
                  <span>Unavailable</span>
                  <span>{unavailableSlots}</span>
                </div>
                <div className="h-3 rounded-full bg-gray-100 overflow-hidden">
                  <div className="h-full rounded-full bg-red-400" style={{ width: `${totalSlots ? (unavailableSlots / totalSlots) * 100 : 0}%` }} />
                </div>
              </div>
            </div>

            {/* Active Bookings */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-800 mb-4">Active Bookings</h4>
              <div className="mb-6 flex items-center justify-between rounded-3xl bg-green-50 p-5">
                <div>
                  <p className="text-3xl font-bold text-gray-900">{activeBookingsCount}</p>
                  <p className="text-sm text-gray-500">Currently booked slots</p>
                </div>
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-green-500 text-white text-lg font-bold">
                  {totalSlots ? `${Math.round((activeBookingsCount / totalSlots) * 100)}%` : '0%'}
                </div>
              </div>
              <div className="text-sm text-gray-600">
                <p>Completed bookings: {completedBookingsCount}</p>
                <p>Total bookings: {bookings.length}</p>
              </div>
            </div>

            {/* Usage Statistics */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <h4 className="font-bold text-gray-800 mb-4">Usage Statistics</h4>
              <div className="grid gap-3">
                {usageTrend.map((point, index) => (
                  <div key={point.dateKey} className="flex items-center gap-3 text-sm text-gray-600">
                    <span className="w-16">{point.label}</span>
                    <div className="h-3 flex-1 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${point.pct}%` }} />
                    </div>
                    <span className="w-8 text-right font-semibold text-gray-800">{point.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Location Overview Section */}
          <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm relative min-h-96">
            <h4 className="font-bold text-gray-800 mb-6">Location Overview</h4>
            {feedback && (
              <div className="mb-4 rounded-2xl bg-blue-50 border border-blue-100 p-4 text-sm text-blue-800">
                {feedback}
              </div>
            )}
            <div className="w-full h-96 rounded-xl overflow-hidden border border-gray-300">
              <iframe
                title="Bangladesh Admin Map"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.902761211993!2d90.3905353154268!3d23.75717839412348!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755bf4d8b10bf0f%3A0x5583a0d53e4d9bf!2sDhaka%2C%20Bangladesh!5e0!3m2!1sen!2sus!4v1693645321312!5m2!1sen!2sus"
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            
            <div className="absolute bottom-6 left-6 right-6 flex justify-between">
              <button
                onClick={() => setFeedback('Export started. You will receive the file shortly.')}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full text-xs font-bold transition"
              >
                Export Data
              </button>
              <button
                onClick={() => setFeedback('Report generation started. Please refresh for updates.')}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-full text-xs font-bold transition"
              >
                Generate Report
              </button>
            </div>
          </div>

          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-gray-800">Registered Users</h4>
                <span className="text-xs text-gray-500">{loading ? 'Loading...' : `${users.length} total`}</span>
              </div>
              <div className="space-y-3">
                {loading ? (
                  <p className="text-sm text-gray-500">Loading user data...</p>
                ) : users.length === 0 ? (
                  <p className="text-sm text-gray-500">No users found.</p>
                ) : (
                  users.map((user) => (
                    <div key={user.id} className="rounded-3xl bg-green-50 p-4 border border-green-100">
                      <p className="font-semibold text-gray-800">{user.username}</p>
                      <p className="text-xs text-gray-600">{user.email}</p>
                      <p className="text-xs text-gray-600">Role: {user.role}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-gray-800">Recent Bookings</h4>
                <span className="text-xs text-gray-500">{loading ? 'Loading...' : `${bookings.length} total`}</span>
              </div>
              <div className="space-y-3">
                {loading ? (
                  <p className="text-sm text-gray-500">Loading booking data...</p>
                ) : bookings.length === 0 ? (
                  <p className="text-sm text-gray-500">No bookings found.</p>
                ) : (
                  bookings.slice(0, 5).map((booking) => (
                    <div key={booking.id} className="rounded-3xl bg-green-50 p-4 border border-green-100 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-gray-800">Slot {booking.slotId}</p>
                        <p className="text-xs text-gray-600">User: {booking.username}</p>
                        <p className="text-xs text-gray-600">Status: {booking.status}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={async () => {
                            try {
                              const res = await adminUpdateBooking(booking.id, { status: 'Completed' })
                              setBookings((prev) => prev.map((b) => (b.id === res.booking.id ? res.booking : b)))
                            } catch (err) {
                              setFeedback(err.message)
                            }
                          }}
                          className="px-3 py-1 rounded-full bg-green-500 text-white text-xs"
                        >
                          Complete
                        </button>
                        <button
                          onClick={async () => {
                            try {
                              await adminDeleteBooking(booking.id)
                              setBookings((prev) => prev.filter((b) => b.id !== booking.id))
                            } catch (err) {
                              setFeedback(err.message)
                            }
                          }}
                          className="px-3 py-1 rounded-full bg-red-500 text-white text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </section>
          
          <section className="mt-8 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
            <h4 className="font-bold text-gray-800 mb-4">Manage Slots</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    setFeedback('')
                    try {
                      const form = e.target
                      const id = form.id.value.trim()
                      const size = form.size.value.trim()
                      const location = form.location.value.trim()
                      const image = form.image.value.trim()
                      const res = await adminCreateSlot({ id, size, location, image })
                      setSlots((prev) => [res.slot, ...prev])
                      form.reset()
                      setFeedback('Slot created successfully.')
                    } catch (err) {
                      setFeedback(err.message)
                    }
                  }}
                >
                  <div className="space-y-3">
                    <input name="id" placeholder="Slot ID (e.g. A4)" className="w-full p-2 border rounded" />
                    <input name="size" placeholder="Size (Small/Medium/Large)" className="w-full p-2 border rounded" />
                    <input name="location" placeholder="Location" className="w-full p-2 border rounded" />
                    <input name="image" placeholder="Image URL (optional)" className="w-full p-2 border rounded" />
                    <button type="submit" className="w-full bg-green-500 text-white py-2 rounded">Create Slot</button>
                  </div>
                </form>
              </div>

              <div>
                <div className="space-y-2">
                  {slots.length === 0 ? (
                    <p className="text-sm text-gray-500">No slots yet.</p>
                  ) : (
                    slots.map((slot) => (
                      <div key={slot.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <p className="font-semibold">{slot.id} • {slot.size}</p>
                          <p className="text-xs text-gray-600">{slot.location}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={async () => {
                              try {
                                const res = await adminUpdateSlot(slot.id, { status: slot.status === 'Available' ? 'Unavailable' : 'Available' })
                                setSlots((prev) => prev.map((s) => (s.id === res.slot.id ? res.slot : s)))
                              } catch (err) {
                                setFeedback(err.message)
                              }
                            }}
                            className="px-2 py-1 rounded text-xs bg-blue-500 text-white"
                          >
                            {slot.status === 'Available' ? 'Mark Unavailable' : 'Mark Available'}
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;