import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getSlots } from '../api';

const SlotAvailability = () => {
  const navigate = useNavigate();
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [locationFilter, setLocationFilter] = useState('')
  const [timeFilter, setTimeFilter] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('All')
  const [filteredSlots, setFilteredSlots] = useState([])
  const [filterApplied, setFilterApplied] = useState(false)

  useEffect(() => {
    const loadSlots = async () => {
      try {
        const result = await getSlots();
        setSlots(result.slots || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    loadSlots();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-800">
      {/* Navigation Bar */}
      <nav className="flex items-center justify-between px-8 py-4 bg-white shadow-sm">
        <div className="flex items-center gap-2 font-bold text-xl">
          <span className="text-gray-700">🚗 SmartPark</span>
        </div>
        <button
          onClick={() => navigate('/user-dashboard')}
          className="rounded-full bg-green-500 px-4 py-2 text-white text-sm font-semibold hover:bg-green-600 transition"
        >
          Back to Dashboard
        </button>
      </nav>

      <main className="p-8 max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">Available Parking Slots</h1>
          <button
            onClick={() => navigate('/booking')}
            className="bg-green-500 text-white px-6 py-2 rounded-full hover:bg-green-600 transition shadow-md"
          >
            Book Slot
          </button>
        </div>

        <div className="flex gap-8">
          {/* Sidebar Filters */}
          <aside className="w-1/4 bg-white p-6 rounded-xl shadow-sm border border-gray-100 h-fit">
            <h2 className="font-bold mb-4 text-lg border-b pb-2">Filters</h2>
            
            <div className="mb-4">
              <label className="block text-sm font-semibold mb-1">Location</label>
              <input
                type="text"
                value={locationFilter}
                onChange={(e) => setLocationFilter(e.target.value)}
                placeholder="Enter location text"
                className="w-full border rounded-md p-2 bg-gray-50 focus:ring-2 focus:ring-green-400 outline-none"
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-1">Time</label>
              <input
                type="text"
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
                placeholder="(optional) e.g. 10:00 AM"
                className="w-full border rounded-md p-2 bg-gray-50 focus:ring-2 focus:ring-green-400 outline-none"
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-semibold">Availability</p>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="avail"
                  className="accent-green-600"
                  checked={availabilityFilter === 'All'}
                  onChange={() => setAvailabilityFilter('All')}
                />
                All
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="avail"
                  className="accent-green-600"
                  checked={availabilityFilter === 'Available'}
                  onChange={() => setAvailabilityFilter('Available')}
                />
                Available
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="avail"
                  className="accent-green-600"
                  checked={availabilityFilter === 'Unavailable'}
                  onChange={() => setAvailabilityFilter('Unavailable')}
                />
                Unavailable
              </label>
            </div>

            <div className="mt-6 flex gap-3">
              <button
                onClick={() => {
                  // apply filters
                  const apply = () => {
                    let next = [...slots]
                    if (locationFilter.trim()) {
                      const norm = locationFilter.trim().toLowerCase()
                      next = next.filter((s) => (s.location || '').toLowerCase().includes(norm))
                    }
                    // timeFilter is currently informational; kept for future use
                    if (availabilityFilter === 'Available') {
                      next = next.filter((s) => s.status === 'Available')
                    } else if (availabilityFilter === 'Unavailable') {
                      next = next.filter((s) => s.status !== 'Available')
                    }
                    setFilteredSlots(next)
                    setFilterApplied(true)
                  }
                  apply()
                }}
                className="flex-1 bg-green-500 text-white py-2 rounded-full text-sm font-semibold hover:bg-green-600 transition"
              >
                Apply Filters
              </button>
              <button
                onClick={() => {
                  setLocationFilter('')
                  setTimeFilter('')
                  setAvailabilityFilter('All')
                  setFilterApplied(false)
                  setFilteredSlots([])
                }}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 transition"
              >
                Clear
              </button>
            </div>
          </aside>

          {/* Main Content: Map and List */}
          <section className="w-3/4 flex flex-col gap-6">
            <div className="flex gap-6 h-96">
              {/* Bangladesh Google Map */}
              <div className="w-1/2 rounded-xl border-2 border-gray-200 overflow-hidden">
                <iframe
                  title="Bangladesh Parking Map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3651.902761211993!2d90.3905353154268!3d23.75717839412348!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755bf4d8b10bf0f%3A0x5583a0d53e4d9bf!2sDhaka%2C%20Bangladesh!5e0!3m2!1sen!2sus!4v1693645321312!5m2!1sen!2sus"
                  className="w-full h-full border-0"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>

              {/* Slots List */}
              <div className="w-1/2 flex flex-col gap-3">
                <h3 className="font-bold text-lg mb-1">Parking Slot List</h3>
                  {loading ? (
                    <div className="rounded-2xl bg-white p-6 text-center text-gray-600 shadow-sm">Loading slots…</div>
                  ) : error ? (
                    <div className="rounded-2xl bg-red-100 p-6 text-center text-red-700 shadow-sm">{error}</div>
                  ) : (
                    (filterApplied ? filteredSlots : slots).map((slot) => (
                      <div key={slot.id} className={`p-4 rounded-lg flex flex-col gap-1 shadow-sm ${slot.status === 'Available' ? 'bg-green-100 border border-green-200 text-green-800' : 'bg-gray-100 border border-gray-200 text-gray-700'}`}>
                        <div className="flex justify-between font-bold">
                          <span>Slot {slot.id} - {slot.status}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span>Location: {slot.location}</span>
                          <span>Size: {slot.size}</span>
                        </div>
                      </div>
                    ))
                  )}
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-12 py-8 border-t bg-white text-center text-sm text-gray-500">
        <div className="flex justify-center gap-4 mb-2">
          <Link to="/about" className="hover:underline">About Us</Link>
          <Link to="/contact" className="hover:underline">Contact</Link>
          <Link to="/privacy" className="hover:underline">Privacy Policy</Link>
          <Link to="/terms" className="hover:underline">Terms of Service</Link>
        </div>
        <p>© 2026 SmartPark. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default SlotAvailability;