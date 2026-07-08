import { Link, Routes, Route, Navigate } from "react-router-dom"
import AdminDashboard from "./components/adashboard"
import AdminLogin from "./components/adlog"
import SlotBooking from "./components/booking"
import EntryExitRecord from "./components/entry"
import Home from "./components/home"
import { AuthPage } from "./components/login"
import SlotAvailability from "./components/slot"
import UserDashboard from "./components/udashboard"
import About from "./components/about"
import Contact from "./components/contact"
import Terms from "./components/terms"
import Privacy from "./components/privacy"
import { getCurrentUser } from "./auth"

function ProtectedRoute({ children, adminOnly = false }) {
  const user = getCurrentUser()
  if (!user) {
    return <Navigate to={adminOnly ? "/admin-login" : "/login"} replace />
  }
  if (adminOnly && user.role !== 'admin') {
    return <Navigate to="/admin-login" replace />
  }
  return children
}

function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white shadow-sm">
        <nav className="mx-auto flex flex-wrap items-center justify-center gap-4 px-4 py-4 text-sm font-semibold text-slate-700">
          <Link to="/" className="rounded-full px-4 py-2 hover:bg-slate-100">Home</Link>
          <Link to="/about" className="rounded-full px-4 py-2 hover:bg-slate-100">About</Link>
          <Link to="/contact" className="rounded-full px-4 py-2 hover:bg-slate-100">Contact</Link>
          <Link to="/login" className="rounded-full px-4 py-2 hover:bg-slate-100">Login</Link>
          <Link to="/slots" className="rounded-full px-4 py-2 hover:bg-slate-100">Slots</Link>
          <Link to="/booking" className="rounded-full px-4 py-2 hover:bg-slate-100">Booking</Link>
          <Link to="/records" className="rounded-full px-4 py-2 hover:bg-slate-100">Records</Link>
          <Link to="/user-dashboard" className="rounded-full px-4 py-2 hover:bg-slate-100">User Dashboard</Link>
          <Link to="/admin-login" className="rounded-full px-4 py-2 hover:bg-slate-100">Admin Login</Link>
          <Link to="/admin-dashboard" className="rounded-full px-4 py-2 hover:bg-slate-100">Admin Dashboard</Link>
        </nav>
      </header>

      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/login" element={<AuthPage />} />
          <Route path="/slots" element={<SlotAvailability />} />
          <Route path="/booking" element={<SlotBooking />} />
          <Route path="/records" element={<EntryExitRecord />} />
          <Route path="/user-dashboard" element={<ProtectedRoute><UserDashboard /></ProtectedRoute>} />
          <Route path="/admin-login" element={<AdminLogin />} />
          <Route path="/admin-dashboard" element={<ProtectedRoute adminOnly><AdminDashboard /></ProtectedRoute>} />
          <Route path="*" element={<div className="p-10 text-center text-xl font-semibold text-slate-700">Page not found</div>} />
        </Routes>
      </main>
    </div>
  )
}

export default App
