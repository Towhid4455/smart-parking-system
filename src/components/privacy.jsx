import { Link } from 'react-router-dom'

export default function Privacy() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-5xl mx-auto p-8">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Privacy Policy</h1>
            <p className="mt-2 text-sm text-slate-600">How SmartPark protects your data.</p>
          </div>
          <Link to="/" className="rounded-full bg-green-500 px-4 py-2 text-white hover:bg-green-600">Back Home</Link>
        </header>

        <section className="rounded-3xl bg-white p-8 shadow-sm text-slate-600 leading-7">
          <p className="mb-4">SmartPark respects your privacy. We do not share your personal information with third parties without permission.</p>
          <p className="mb-4">Your account data is stored locally in your browser for demo purposes.</p>
        </section>
      </div>
    </div>
  )
}
