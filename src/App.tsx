import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Home } from './pages/Home';
import { BrowseTours } from './pages/BrowseTours';
import { TourDetail } from './pages/TourDetail';
import { MyBookings } from './pages/MyBookings';
import { GuidePortal } from './pages/GuidePortal';
import { AdminPortal } from './pages/AdminPortal';
import { Tour } from './types';
import { seedFirestoreIfNeeded, getTours } from './services/firebaseService';

export default function App() {
  const [currentView, setCurrentView] = useState<'explore' | 'detail' | 'bookings' | 'guide' | 'admin'>('explore');
  const [selectedTourId, setSelectedTourId] = useState<string | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);

  useEffect(() => {
    const initApp = async () => {
      await seedFirestoreIfNeeded();
      const list = await getTours();
      setTours(list);
    };
    initApp();
  }, []);

  const handleSelectTour = (tourId: string) => {
    setSelectedTourId(tourId);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col font-sans selection:bg-amber-500 selection:text-white">
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        selectedTourId={selectedTourId}
      />

      <main className="flex-1">
        {currentView === 'explore' && (
          <Home
            tours={tours}
            onSelectTour={handleSelectTour}
            onSearchSubmit={() => {
              setCurrentView('explore');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            setCurrentView={setCurrentView}
          />
        )}

        {currentView === 'detail' && selectedTourId && (
          <TourDetail
            tourId={selectedTourId}
            onBack={() => setCurrentView('explore')}
            onViewMyBookings={() => setCurrentView('bookings')}
          />
        )}

        {currentView === 'bookings' && (
          <MyBookings
            onExplore={() => setCurrentView('explore')}
          />
        )}

        {currentView === 'guide' && (
          <GuidePortal />
        )}

        {currentView === 'admin' && (
          <AdminPortal />
        )}
      </main>

      <Footer />
    </div>
  );
}
