import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getBookings, addFunds } from '../api'
import { getCurrentUser, clearAuthData, setCurrentUser } from '../auth'

const UserDashboard = () => {
  const [currentUser, setCurrentUserState] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [activeBookings, setActiveBookings] = useState([])
  const [showAddFunds, setShowAddFunds] = useState(false)
  const [fundAmount, setFundAmount] = useState('')
  const [hasAccount, setHasAccount] = useState(true)

  // wrapper to sync user updates to localStorage
  const updateCurrentUser = (updatedUser) => {
    setCurrentUserState(updatedUser)
    setCurrentUser(updatedUser)
  }
  const navigate = useNavigate()

  const handleLogout = () => {
    clearAuthData()
    navigate('/')
  }

  useEffect(() => {
    const storedUser = getCurrentUser()
    if (!storedUser) {
      setHasAccount(false)
      return
    }
    setCurrentUserState(storedUser)

    const loadBookings = async () => {
      try {
        const result = await getBookings(storedUser.id)
        setActiveBookings(result.bookings)
      } catch (err) {
        console.error(err)
      }
    }

    loadBookings()
  }, [])

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Top Border */}
      <div className="h-1 bg-gray-800 w-full"></div>

      {/* Navigation */}
      <nav className="flex items-center justify-between px-10 py-5 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 font-bold text-gray-800">
          <span>🚗 SmartPark</span>
        </div>
        <button
          onClick={handleLogout}
          className="rounded-full bg-green-500 px-4 py-2 text-white font-semibold hover:bg-red-600 transition"
        >
          Logout
        </button>
      </nav>

      <main className="grow p-12 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
          
          {/* Account Overview Card */}
          <div className="bg-white border border-gray-100 rounded-4xl p-8 shadow-sm min-h-96">
            <h2 className="text-xl font-bold mb-6 text-gray-800">Account Overview</h2>
            {currentUser ? (
              <div className="space-y-2 text-sm text-gray-700">
                <p><span className="font-semibold">User Name:</span> {currentUser.username}</p>
                <p><span className="font-semibold">Email:</span> {currentUser.email}</p>
                <p><span className="font-semibold">Member since:</span> {currentUser.memberSince}</p>
              </div>
            ) : (
              <p className="text-sm text-gray-500">Loading account details...</p>
            )}
          </div>

          {/* Active Bookings & Quick Access Column */}
          <div className="flex flex-col gap-8">
            {/* Active Bookings */}
            <div className="bg-green-100/60 rounded-4xl p-8 min-h-96">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Active Bookings</h2>
              <ul className="space-y-3 text-sm font-medium text-gray-700">
                {activeBookings.length === 0 ? (
                  <li>No active bookings found. Book a slot to get started.</li>
                ) : (
                  activeBookings.map((booking) => (
                    <li key={booking.id}>
                      Slot {booking.slotId} • {new Date(booking.bookedAt).toLocaleDateString()} • {booking.duration}h
                    </li>
                  ))
                )}
              </ul>
            </div>

            {/* Quick Access */}
            <div className="bg-gray-200 rounded-4xl p-8">
              <h2 className="text-xl font-bold mb-6 text-gray-800">Quick Access</h2>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    setPrompt('Opening slot booking page for you...')
                    navigate('/booking')
                  }}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-2xl transition"
                >
                  Book a Slot
                </button>
                <button
                  onClick={() => {
                    setPrompt('Opening entry and exit records...')
                    navigate('/records')
                  }}
                  className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-2xl transition"
                >
                  View Entry/Exit Records
                </button>
              </div>
            </div>
          </div>

          {/* Wallet Balance Card */}
          <div className="bg-green-500 rounded-4xl p-8 text-white min-h-96 shadow-lg">
            <h2 className="text-xl font-bold mb-6">Wallet Balance</h2>
            <div className="flex items-center gap-2 mb-8">
              <span className="text-lg">💳</span>
              <span className="text-2xl font-bold">${(currentUser?.wallet ?? 0).toFixed(2)}</span>
            </div>
            <button
              onClick={() => setShowAddFunds(true)}
              className="w-full bg-black hover:bg-gray-900 text-white font-bold py-3 rounded-2xl transition"
            >
              Add Funds
            </button>
          </div>

        </div>
        {showAddFunds && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 px-4">
            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Add Funds</h3>
                <button
                  onClick={() => {
                    setShowAddFunds(false)
                    setFundAmount('')
                  }}
                  className="text-gray-500 hover:text-gray-900 text-2xl"
                >
                  ×
                </button>
              </div>

              <label className="block text-sm font-semibold text-gray-700 mb-2">Amount</label>
              <input
                type="number"
                min="1"
                value={fundAmount}
                onChange={(e) => setFundAmount(e.target.value)}
                placeholder="Enter USD amount"
                className="w-full rounded-full border border-gray-200 px-4 py-3 mb-6 text-sm outline-none focus:ring-2 focus:ring-green-400"
              />

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowAddFunds(false)
                    setFundAmount('')
                  }}
                  className="flex-1 rounded-full bg-gray-200 px-4 py-3 font-bold text-gray-700 hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={async () => {
                    const amount = Number(fundAmount)
                    if (!amount || amount <= 0) {
                      setPrompt('Please enter a valid amount to add.')
                      return
                    }

                    try {
                      const result = await addFunds({ amount })
                      if (result?.user) {
                        updateCurrentUser(result.user)
                        setPrompt(`$${amount.toFixed(2)} added successfully to your wallet.`)
                      } else {
                        setPrompt('Funds added, but could not refresh your wallet data. Please reload.')
                      }
                    } catch (error) {
                      setPrompt(error.message || 'Unable to add funds at this time.')
                    }

                    setFundAmount('')
                    setShowAddFunds(false)
                  }}
                  className="flex-1 rounded-full bg-green-500 px-4 py-3 font-bold text-white hover:bg-green-600 transition"
                >
                  Add Funds
                </button>
              </div>
            </div>
          </div>
        )}
        {prompt && (
          <div className="mt-6 rounded-2xl bg-blue-100 p-4 text-sm text-blue-800">{prompt}</div>
        )}
      </main>

      {/* Footer */}
      <footer className="p-10 border-t bg-white flex flex-col items-center gap-4">
        <div className="flex gap-6 text-xs font-bold text-gray-600">
          <Link to="/contact" className="hover:underline">Contact Us</Link>
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms" className="hover:underline">Terms of Service</Link>
        </div>
        
        <p className="text-[10px] text-gray-400 mt-4 uppercase tracking-widest font-bold">
          © 2026 SmartPark. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default UserDashboard;