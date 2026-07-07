import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './views/Home';
import Dashboard from './views/Dashboard';
import './App.css';

export default function App() {
  return (
    <Router>
      <div className="relative min-h-screen bg-[#0b0f19] text-gray-200 flex flex-col font-sans antialiased overflow-x-hidden selection:bg-indigo-500/30 selection:text-white">
        
        {/* Global Navbar */}
        <Navbar />

        {/* Dynamic Route Pages */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/user/:username" element={<Dashboard />} />
          </Routes>
        </main>

        {/* Global Glassmorphic Footer */}
        <footer className="py-6 border-t border-white/5 bg-[#080b13]/80 text-center text-xs text-gray-500">
          <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} GitInsight. Powered by the GitHub Developer API.</p>
            <div className="flex items-center gap-1">
              <span>Made with React & Tailwind v4</span>
            </div>
          </div>
        </footer>

      </div>
    </Router>
  );
}
