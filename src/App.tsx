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
import { getTours, seedFirestoreIfNeeded } from './services/firebaseService';
import { recordRecommendationSignal } from './services/recommendationService';

export default function App() {
  const [currentView, setCurrentView] = useState<'explore' | 'browse' | 'detail' | 'bookings' | 'guide' | 'admin'>('explore');
  const [selectedTourId, setSelectedTourId] = useState<string | null>(null);
  const [tours, setTours] = useState<Tour[]>([]);
  const [browseFilters, setBrowseFilters] = useState({ city: 'All', category: 'All' });
  const [isNotFound, setIsNotFound] = useState(
    window.location.pathname !== '/' && window.location.pathname !== '/index.html',
  );

  useEffect(() => {
    const initApp = async () => {
      try {
        await seedFirestoreIfNeeded();
        setTours(await getTours());
      } catch (error) {
        console.error('Failed to load tours:', error);
      }
    };
    void initApp();
  }, []);

  useEffect(() => {
    const selectedTour = tours.find(tour => tour.id === selectedTourId);
    const title = isNotFound
      ? 'Page Not Found | WanderLocal'
      : currentView === 'detail' && selectedTour
        ? `${selectedTour.title} | WanderLocal`
        : `${{
          explore: 'Explore Local Tours',
          browse: 'Discover Tours',
          bookings: 'My Bookings',
          guide: 'Guide Portal',
          admin: 'Admin Portal',
          detail: 'Tour Details',
        }[currentView]} | WanderLocal`;
    document.title = title;
  }, [currentView, isNotFound, selectedTourId, tours]);

  if (isNotFound) {
    return (
      <main className="min-h-screen bg-stone-50 px-4 py-24 text-center text-stone-900">
        <p className="text-sm font-bold uppercase tracking-widest text-amber-700">404</p>
        <h1 className="mt-3 text-4xl font-bold font-serif">This page wandered off</h1>
        <p className="mt-3 text-stone-600">The page you&apos;re looking for doesn&apos;t exist.</p>
        <button
          onClick={() => window.location.assign('/')}
          className="mt-8 rounded-xl bg-stone-900 px-5 py-3 font-semibold text-white hover:bg-stone-800"
        >
          Back to WanderLocal
        </button>
      </main>
    );
  }

  const handleSelectTour = (tourId: string) => {
    recordRecommendationSignal('viewed', tourId);
    setSelectedTourId(tourId);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (city: string, category: string) => {
    setBrowseFilters({ city, category });
    setCurrentView('browse');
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
            onSearchSubmit={handleSearchSubmit}
            setCurrentView={setCurrentView}
          />
        )}

        {currentView === 'browse' && (
          <BrowseTours
            onSelectTour={handleSelectTour}
            initialCity={browseFilters.city}
            initialCategory={browseFilters.category}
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
