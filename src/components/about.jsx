import { Link } from 'react-router-dom'

export default function About() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-5xl mx-auto p-8">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">About SmartPark</h1>
            <p className="mt-2 text-sm text-slate-600">Learn more about our parking management system.</p>
          </div>
          <Link to="/" className="rounded-full bg-green-500 px-4 py-2 text-white hover:bg-green-600">Back Home</Link>
        </header>

        <section className="space-y-6 rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Why SmartPark?</h2>
          <p className="text-slate-600 leading-7">
            SmartPark gives you a fast way to browse parking availability, book a slot, and manage all parking activity from one place. It is designed for both users and administrators.
          </p>
          <ul className="list-disc list-inside space-y-2 text-slate-600">
            <li>Real-time slot discovery</li>
            <li>Fast booking workflow</li>
            <li>Secure user and admin access</li>
          </ul>
        </section>
      </div>
    </div>
  )
}
