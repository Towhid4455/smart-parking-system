import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createBooking, getCurrentUserProfile, getSlots } from '../api';
import { getCurrentUser as getStoredUser, setCurrentUser } from '../auth';

const CURRENT_USER_KEY = 'smartpark_current_user';
const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  } catch {
    return null;
  }
};

const defaultSlotImage = 'data:image/svg+xml,%3Csvg%20width%3D%22120%22%20height%3D%22120%22%20viewBox%3D%220%200%20120%20120%22%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%3E%3Crect%20width%3D%22120%22%20height%3D%22120%22%20fill%3D%22%23ecfdf5%22/%3E%3Ccircle%20cx%3D%2260%22%20cy%3D%2260%22%20r%3D%2234%22%20fill%3D%22%23d1fae5%22/%3E%3Cpath%20d%3D%22M36%2048c0-13.255%2010.745-24%2024-24s24%2010.745%2024%2024-10.745%2024-24%2024-24-10.745-24-24Z%22%20fill%3D%22%23a7f3d0%22/%3E%3Cpath%20d%3D%22M60%2052a8%208%200%20101.06%2015.3A4.5%204.5%200%200154%2057.5%2096%2096%200%200160%2052Z%22%20fill%3D%22%23d1fae5%22/%3E%3C/svg%3E';

const SlotBooking = () => {
  const navigate = useNavigate();
  const [bookingMessage, setBookingMessage] = useState('');
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [duration, setDuration] = useState(12);
  const [paymentDetails, setPaymentDetails] = useState('');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSlots = async () => {
      try {
        const result = await getSlots()
        setSlots(result.slots)
      } catch (error) {
        setBookingMessage(error.message)
      } finally {
        setLoading(false)
      }
    }

    loadSlots()
  }, [])

  const handleConfirmBooking = async () => {
    let currentUser = getStoredUser()
    if (!currentUser) {
      setBookingMessage('Please login before booking a slot.')
      navigate('/login')
      return
    }

    try {
      const freshResult = await getCurrentUserProfile()
      if (freshResult?.user) {
        currentUser = freshResult.user
        setCurrentUser(currentUser)
      }
    } catch (error) {
      // ignore refresh errors and use local cache as fallback
    }

    if (!selectedSlot) {
      setBookingMessage('Please select a slot before confirming.')
      return
    }

    // calculate payment amount (simple rate per hour)
    const PRICE_PER_HOUR = 5
    const amount = Number(duration) * PRICE_PER_HOUR
    if ((currentUser.wallet || 0) < amount) {
      if ((currentUser.wallet || 0) === 0) {
        setBookingMessage('Your wallet is empty. Please add funds from your dashboard before booking.')
      } else {
        setBookingMessage('Insufficient wallet balance. Please add more funds from your dashboard before booking.')
      }
      return
    }

    try {
      const result = await createBooking({
        userId: currentUser.id,
        slotId: selectedSlot,
        duration: Number(duration),
        payment: amount,
      })
      // update stored user if backend returned updated user
      if (result?.user) {
        setCurrentUser(result.user)
      }
      setBookingMessage(`Booking confirmed for slot ${selectedSlot} for ${duration} hour(s). Payment: $${amount}`)
      setTimeout(() => navigate('/user-dashboard'), 1200)
    } catch (error) {
      setBookingMessage(error.message)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans flex flex-col">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-10 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-2 font-bold text-lg">
          <span className="text-gray-800">🚗 SmartPark</span>
        </div>
        <button
          onClick={() => navigate('/user-dashboard')}
          className="rounded-full bg-green-500 px-4 py-2 text-white text-sm font-semibold hover:bg-green-600 transition"
        >
          Back to Dashboard
        </button>
      </nav>

      <main className="grow p-10 max-w-6xl mx-auto w-full">
        {/* Slot Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
          {slots.map((slot) => (
            <div 
              key={slot.id} 
              className={`bg-white rounded-2xl shadow-lg overflow-hidden border-2 transition-all ${
                selectedSlot === slot.id ? 'border-green-500 ring-2 ring-green-200' : 'border-transparent'
              }`}
            >
              <div className="flex p-6 items-center gap-6">
                <img 
                  src={slot.image || defaultSlotImage} 
                  alt={`Slot ${slot.id}`} 
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null
                    event.currentTarget.src = defaultSlotImage
                  }}
                  className="w-24 h-24 rounded-full object-cover border-4 border-gray-100 bg-slate-100"
                />
                <div className="flex flex-col">
                  <h2 className="text-xl font-bold text-gray-800">Slot {slot.id}</h2>
                  <p className="text-sm text-gray-600">Size: {slot.size} | Location: {slot.location}</p>
                  <p className={`text-sm font-medium ${slot.status === 'Available' ? 'text-green-600' : 'text-red-600'}`}>
                    Status: {slot.status}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={slot.status !== 'Available'}
                onClick={() => setSelectedSlot(slot.id)}
                className={`w-full py-3 font-bold transition ${
                  slot.status !== 'Available'
                    ? 'bg-gray-300 text-slate-500 cursor-not-allowed'
                    : selectedSlot === slot.id
                    ? 'bg-green-700 text-white'
                    : 'bg-green-500 hover:bg-green-600 text-white'
                }`}
              >
                {slot.status !== 'Available' ? 'Unavailable' : selectedSlot === slot.id ? 'Selected' : 'Select Slot'}
              </button>
            </div>
          ))}
        </div>

        {/* Booking Details Section */}
        <div className="bg-gray-200 rounded-3xl p-8 shadow-inner border border-gray-300">
          <h3 className="text-xl font-bold mb-8 text-gray-800">Booking Details</h3>
          
          <div className="space-y-8">
            {/* Duration Slider */}
            <div className="flex items-center gap-6">
              <label className="w-32 font-bold text-gray-700">Select Duration:</label>
              <div className="grow relative flex items-center">
                <input 
                  type="range" 
                  min="1" 
                  max="24" 
                  value={duration} 
                  onChange={(e) => setDuration(e.target.value)}
                  className="w-full h-2 bg-green-500 rounded-lg appearance-none cursor-pointer accent-green-800"
                />
                <div className="ml-4 text-right min-w-10">
                  <span className="block text-lg font-bold text-gray-800">{duration}</span>
                  <span className="text-xs font-bold text-gray-600">hrs</span>
                </div>
              </div>
            </div>

            {/* Payment Summary */}
            <div className="flex items-center gap-6">
              <label className="w-32 font-bold text-gray-700">Amount:</label>
              <div className="grow p-3 rounded-full border border-gray-300 bg-white text-gray-800">${Number(duration) * 5} (Rate: $5/hr)</div>
            </div>

            <div className="flex items-center gap-6">
              <label className="w-32 font-bold text-gray-700">Wallet:</label>
              <div className="grow p-3 rounded-full border border-gray-300 bg-white text-gray-800">${getStoredUser()?.wallet ?? 0}</div>
            </div>
            { (getStoredUser()?.wallet ?? 0) === 0 && (
              <div className="rounded-2xl bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-800">
                Your wallet is empty. Add funds from your dashboard before booking a slot.
              </div>
            )}

            {/* Confirm Button */}
            <button
              type="button"
              onClick={handleConfirmBooking}
              className="w-full bg-green-500 hover:bg-green-600 text-white font-bold py-4 rounded-xl transition shadow-md active:scale-[0.98]"
            >
              Confirm Booking
            </button>
            {bookingMessage && (
              <div className="mt-4 rounded-2xl bg-green-100 p-4 text-sm text-green-800">
                {bookingMessage}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 flex justify-between items-center text-[10px] font-bold text-gray-500 uppercase tracking-widest">
        <p>© 2023 SmartPark. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/contact" className="hover:text-green-600">Contact Us</Link>
          <Link to="/terms" className="hover:text-green-600">Terms of Service</Link>
          <Link to="/privacy" className="hover:text-green-600">Privacy Policy</Link>
        </div>
      </footer>
    </div>
  );
};

export default SlotBooking;