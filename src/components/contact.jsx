import { Link } from 'react-router-dom'

export default function Contact() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      <div className="max-w-5xl mx-auto p-8">
        <header className="flex items-center justify-between mb-10">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Contact SmartPark</h1>
            <p className="mt-2 text-sm text-slate-600">Get in touch with our support team.</p>
          </div>
          <Link to="/" className="rounded-full bg-green-500 px-4 py-2 text-white hover:bg-green-600">Back Home</Link>
        </header>

        <section className="grid gap-8 rounded-3xl bg-white p-8 shadow-sm sm:grid-cols-2">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">Support</h2>
            <p className="mt-3 text-slate-600 leading-7">
              Email us at <a href="mailto:support@smartpark.com" className="text-green-600">support@smartpark.com</a> or call +880 1234 567890.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-semibold text-slate-900">Office</h2>
            <p className="mt-3 text-slate-600 leading-7">
              100 Park Avenue, Dhaka, Bangladesh.
            </p>
          </div>
        </section>
      </div>
    </div>
  )
}
