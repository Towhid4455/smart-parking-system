import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="font-sans bg-gray-100 min-h-screen">
      {/* Navbar */}
      <header className="bg-white shadow p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">SmartPark</h1>
       
      </header>

      {/* Hero Image */}
      <div className="w-full h-64 overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1506521781263-d8422e82f27a"
          alt="Parking"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Main Content */}
      <div className="text-center py-8 px-4">
        <h2 className="text-2xl font-semibold mb-2">Welcome to SmartPark</h2>
        <p className="text-gray-600 mb-6">
          Experience the future of parking with SmartPark. Seamlessly find, book,
          and manage parking slots with ease.
        </p>

        {/* Cards Section */}
        <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Available Parking */}
          <div className="bg-green-100 p-6 rounded-2xl shadow">
            <h3 className="font-semibold mb-4">Available Parking Slots</h3>
            <div className="flex justify-around text-sm">
              <div>
                <p className="font-bold">Slot 1</p>
                <p>Reserved</p>
              </div>
              <div>
                <p className="font-bold">Slot 2</p>
                <p>Free</p>
              </div>
              <div>
                <p className="font-bold">Slot 3</p>
                <p>Available</p>
              </div>
            </div>
          </div>

          {/* Benefits */}
          <div className="bg-green-200 p-6 rounded-2xl shadow text-left">
            <h3 className="font-semibold mb-4">Benefits of SmartPark</h3>
            <ul className="list-disc list-inside text-sm space-y-1">
              <li>Real-time slot availability</li>
              <li>Easy booking process</li>
              <li>Secure payment options</li>
            </ul>
          </div>
        </div>

        {/* Button */}
        <button
          onClick={() => navigate('/login')}
          className="mt-6 bg-green-500 text-white px-6 py-2 rounded-full hover:bg-green-600"
        >
          Register / Sign In
        </button>
      </div>

      {/* Footer */}
      <footer className="bg-white mt-10 p-4 text-sm flex justify-between text-gray-500">
        <p>© 2025 SmartPark. All rights reserved.</p>
        <div className="space-x-4">
          <Link to="/privacy" className="hover:text-green-600">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-green-600">Terms of Service</Link>
        </div>
      </footer>
    </div>
  );
}
