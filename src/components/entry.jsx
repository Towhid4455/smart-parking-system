import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getRecords } from '../api';

const CURRENT_USER_KEY = 'smartpark_current_user';
const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY));
  } catch {
    return null;
  }
};

const EntryExitRecord = () => {
  const [statusFilter, setStatusFilter] = useState('All');
  const [slotFilter, setSlotFilter] = useState('');
  const [sortBy, setSortBy] = useState('Date');
  const [filteredRecords, setFilteredRecords] = useState([]);
  const [filterApplied, setFilterApplied] = useState(false);
  const [records, setRecords] = useState([]);
  const [error, setError] = useState('');
  
  useEffect(() => {
    const currentUser = getCurrentUser()
    if (!currentUser) {
      setError('Please login to see your parking records.')
      return
    }

    const loadRecords = async () => {
      try {
        const result = await getRecords(currentUser.id)
        setRecords(result.records)
      } catch (err) {
        setError(err.message)
      }
    }

    loadRecords()
  }, [])

  const applyFilter = () => {
    let nextRecords = [...records];

    if (statusFilter !== 'All') {
      nextRecords = nextRecords.filter((record) => record.status === statusFilter);
    }

    if (slotFilter.trim()) {
      const normalizedSlot = slotFilter.trim().toLowerCase();
      nextRecords = nextRecords.filter((record) => record.slotId.toLowerCase().includes(normalizedSlot));
    }

    if (sortBy === 'Date') {
      nextRecords.sort((a, b) => new Date(b.entryTime) - new Date(a.entryTime));
    } else if (sortBy === 'Duration') {
      nextRecords.sort((a, b) => parseFloat(b.duration) - parseFloat(a.duration));
    }

    setFilteredRecords(nextRecords);
    setFilterApplied(true);
  }

  const displayRecords = useMemo(() => {
    return filterApplied ? filteredRecords : records;
  }, [filterApplied, filteredRecords, records]);

  const statusOptions = useMemo(() => {
    const uniqueStatuses = Array.from(new Set(records.map((record) => record.status))).sort();
    return ['All', ...uniqueStatuses];
  }, [records]);

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col">
      {/* Top Header Border */}
      <div className="h-1 bg-gray-800 w-full"></div>

      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-4 bg-white border-b border-gray-100">
        <div className="flex items-center gap-2 font-bold text-lg text-gray-800">
          <span className="text-xl">🚗</span> SmartPark
        </div>
        
      </nav>

      <main className="p-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-8">
          <div className="grid w-full gap-4 md:grid-cols-[200px_200px_200px]">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase">Status</label>
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-200"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase">Slot</label>
              <input
                type="text"
                value={slotFilter}
                onChange={(event) => setSlotFilter(event.target.value)}
                placeholder="Filter by slot ID"
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-200"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-600 uppercase">Sort by</label>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
                className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none focus:border-green-400 focus:ring-2 focus:ring-green-200"
              >
                <option value="Date">Date</option>
                <option value="Duration">Duration</option>
              </select>
            </div>
          </div>

          <button
            onClick={applyFilter}
            className="inline-flex items-center justify-center rounded-full bg-green-500 px-6 py-3 text-sm font-bold text-white transition hover:bg-green-600"
          >
            Apply Filters
          </button>
        </div>

        {/* Sessions Grid */}
        <div className="grid gap-6 md:grid-cols-3">
          {displayRecords.length === 0 ? (
            <div className="col-span-full rounded-3xl bg-gray-100 p-8 text-center text-gray-600">
              No records found. Make a booking to generate parking history.
            </div>
          ) : (
            displayRecords.map((session) => (
              <div
                key={session.id}
                className="rounded-2xl border border-green-200 bg-green-50/70 p-6 shadow-sm transition hover:shadow-md"
              >
                <h3 className="text-lg font-bold text-gray-800 mb-4">Parking Session #{session.id}</h3>
                <div className="space-y-2 text-sm font-medium text-gray-700">
                  <p><span className="text-gray-900">Slot:</span> {session.slotId}</p>
                  <p><span className="text-gray-900">Entry Time:</span> {new Date(session.entryTime).toLocaleString()}</p>
                  <p><span className="text-gray-900">Exit Time:</span> {new Date(session.exitTime).toLocaleString()}</p>
                  <p><span className="text-gray-900">Duration:</span> {session.duration}</p>
                  <p><span className="text-gray-900">Payment:</span> {session.payment}</p>
                  <p><span className="text-gray-900">Status:</span> {session.status}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto p-8 flex justify-between items-center text-[11px] font-semibold text-gray-500">
        <p>© 2023 SmartPark. All rights reserved.</p>
        <div className="flex gap-6">
          <Link to="/privacy" className="hover:text-gray-800">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-gray-800">Terms of Service</Link>
          <Link to="/contact" className="hover:text-gray-800">Contact Us</Link>
        </div>
      </footer>
    </div>
  );
};

export default EntryExitRecord;