import React, { useState } from 'react';
import { Compass, UserCheck, Ticket, ShieldAlert, X } from 'lucide-react';

interface NavbarProps {
  currentView: 'explore' | 'detail' | 'bookings' | 'guide' | 'admin';
  setCurrentView: (view: 'explore' | 'detail' | 'bookings' | 'guide' | 'admin') => void;
  selectedTourId: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView }) => {
  const [showAdminPinModal, setShowAdminPinModal] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState('');
  const [adminError, setAdminError] = useState('');

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: adminPinInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem('wanderlocal_admin_token', data.token);
        setShowAdminPinModal(false);
        setAdminPinInput('');
        setCurrentView('admin');
      } else {
        setAdminError(data.error || 'Invalid Admin PIN (Try 1234)');
      }
    } catch {
      setAdminError('Failed to verify PIN');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <button 
          onClick={() => setCurrentView('explore')}
          className="flex items-center gap-3 text-left group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-stone-900 font-serif">Wander<span className="text-amber-600">Local</span></span>
            <p className="text-xs text-stone-500 font-medium hidden sm:block">Community Tourism Marketplace</p>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-100 p-1 rounded-full border border-stone-200/80">
          <button
            onClick={() => setCurrentView('explore')}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              currentView === 'explore' || currentView === 'detail'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Explore Tours
          </button>
          <button
            onClick={() => setCurrentView('bookings')}
            className={`px-5 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${
              currentView === 'bookings'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Ticket className="w-4 h-4 text-amber-600" />
            My Bookings
          </button>
          <button
            onClick={() => setCurrentView('guide')}
            className={`px-5 py-2 rounded-full text-sm font-medium flex items-center gap-2 transition-all ${
              currentView === 'guide'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <UserCheck className="w-4 h-4 text-emerald-600" />
            Become a Guide
          </button>
        </nav>

        {/* Right Action / Admin link */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              const existingToken = localStorage.getItem('wanderlocal_admin_token');
              if (existingToken) {
                setCurrentView('admin');
              } else {
                setShowAdminPinModal(true);
              }
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${
              currentView === 'admin'
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
            title="Admin Dashboard"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
            <span className="hidden sm:inline">Admin</span>
          </button>

          {/* Mobile view menu buttons */}
          <div className="flex md:hidden items-center gap-1">
            <button
              onClick={() => setCurrentView('explore')}
              className={`p-2 rounded-lg text-xs font-medium ${currentView === 'explore' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Explore"
            >
              <Compass className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className={`p-2 rounded-lg text-xs font-medium ${currentView === 'bookings' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Bookings"
            >
              <Ticket className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('guide')}
              className={`p-2 rounded-lg text-xs font-medium ${currentView === 'guide' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Guide Portal"
            >
              <UserCheck className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Admin PIN Modal */}
      {showAdminPinModal && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAdminPinModal(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-stone-900 text-white flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6 text-amber-500" />
            </div>

            <h3 className="text-xl font-bold text-stone-900 font-serif mb-1">Admin Portal Access</h3>
            <p className="text-sm text-stone-600 mb-6">
              Please enter the secure admin PIN to access platform metrics, guide verification, and live booking logs.
            </p>

            <form onSubmit={handleAdminSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                  Admin PIN (Default: 1234)
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value)}
                  placeholder="Enter PIN..."
                  className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-stone-900 text-center tracking-widest text-lg font-mono"
                  autoFocus
                />
              </div>

              {adminError && (
                <p className="text-xs text-rose-600 font-medium bg-rose-50 p-2.5 rounded-lg border border-rose-200">{adminError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAdminPinModal(false)}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-stone-300 text-stone-700 font-medium hover:bg-stone-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-stone-900 text-white font-medium hover:bg-stone-800 transition-colors shadow-md"
                >
                  Verify PIN
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </header>
  );
};
