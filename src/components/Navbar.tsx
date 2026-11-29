import React from 'react';
import { Compass, UserCheck, Ticket, ShieldAlert } from 'lucide-react';

interface NavbarProps {
  currentView: 'explore' | 'browse' | 'detail' | 'bookings' | 'guide' | 'admin';
  setCurrentView: (view: 'explore' | 'browse' | 'detail' | 'bookings' | 'guide' | 'admin') => void;
  selectedTourId: string | null;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, setCurrentView }) => {
  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        {/* Brand */}
        <button 
          onClick={() => setCurrentView('explore')}
          className="flex items-center gap-2 sm:gap-3 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-500 flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform">
            <Compass className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
          </div>
          <div>
            <span className="text-base sm:text-xl font-bold tracking-tight text-stone-900 font-serif">Wander<span className="text-amber-600">Local</span></span>
            <p className="text-xs text-stone-500 font-medium hidden sm:block">Community Tourism Marketplace</p>
          </div>
        </button>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-stone-100 p-1 rounded-full border border-stone-200/80">
          <button
            onClick={() => setCurrentView('browse')}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              currentView === 'explore' || currentView === 'browse' || currentView === 'detail'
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
        <div className="flex items-center gap-1.5 sm:gap-3">
          <button
            onClick={() => setCurrentView('admin')}
            className={`px-2.5 sm:px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all border ${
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
          <div className="flex md:hidden items-center gap-0.5">
            <button
              onClick={() => setCurrentView('browse')}
              className={`p-1.5 rounded-lg text-xs font-medium ${currentView === 'explore' || currentView === 'browse' || currentView === 'detail' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Explore"
            >
              <Compass className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('bookings')}
              className={`p-1.5 rounded-lg text-xs font-medium ${currentView === 'bookings' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Bookings"
            >
              <Ticket className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentView('guide')}
              className={`p-1.5 rounded-lg text-xs font-medium ${currentView === 'guide' ? 'bg-amber-100 text-amber-800' : 'text-stone-700'}`}
              title="Guide Portal"
            >
              <UserCheck className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

    </header>
  );
};
