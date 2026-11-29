import React, { useState } from 'react';
import { Compass, Search, MapPin, Calendar, Star, Users, ArrowRight, ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import { Tour } from '../types';
import { TourRecommendations } from '../components/TourRecommendations';

interface HomeProps {
  tours: Tour[];
  onSelectTour: (tourId: string) => void;
  onSearchSubmit: (city: string, category: string) => void;
  setCurrentView: (view: 'explore' | 'detail' | 'bookings' | 'guide' | 'admin') => void;
}

const CITIES = ['All', 'Paris', 'Tokyo', 'Barcelona', 'Kyoto'];
const CATEGORIES = ['All', 'Culture', 'Food', 'Adventure', 'History', 'Nature', 'Free'];

export const Home: React.FC<HomeProps> = ({ tours, onSelectTour, onSearchSubmit, setCurrentView }) => {
  const [searchCity, setSearchCity] = useState('All');
  const [searchCategory, setSearchCategory] = useState('All');
  const [searchKeyword, setSearchKeyword] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchCity, searchCategory);
  };

  const featuredTours = tours.filter(t => t.status === 'approved').slice(0, 6);

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-stone-900 via-stone-900 to-stone-950 text-white py-24 lg:py-32 rounded-b-[2.5rem] shadow-xl">
        <div className="absolute inset-0 opacity-30 mix-blend-overlay">
          <img
            src="https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1600&auto=format&fit=crop&q=80"
            alt="Hero background"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold tracking-wider uppercase backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-amber-400 animate-spin" />
            Authentic Community Tourism
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight font-serif max-w-4xl mx-auto leading-tight">
            Discover the World Through <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">Local Eyes</span>
          </h1>

          <p className="text-lg sm:text-xl text-stone-300 max-w-2xl mx-auto font-light leading-relaxed">
            Skip the tourist traps. Connect with passionate local guides for hidden alleys, secret artisan workshops, and unforgettable cultural stories.
          </p>

          {/* Quick Search Bar Widget */}
          <div className="pt-6 max-w-4xl mx-auto">
            <form onSubmit={handleSearch} className="bg-white/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-3 items-center border border-white/20 text-stone-900">
              <div className="flex-1 w-full flex items-center gap-3 px-3 py-2 bg-stone-50 rounded-xl border border-stone-200">
                <MapPin className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="w-full text-left">
                  <label className="block text-[10px] uppercase font-bold text-stone-600">Destination</label>
                  <select
                    value={searchCity}
                    onChange={(e) => setSearchCity(e.target.value)}
                    className="w-full bg-transparent font-medium text-sm text-stone-900 focus:outline-hidden cursor-pointer"
                  >
                    {CITIES.map(c => (
                      <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex-1 w-full flex items-center gap-3 px-3 py-2 bg-stone-50 rounded-xl border border-stone-200">
                <Compass className="w-5 h-5 text-amber-600 shrink-0" />
                <div className="w-full text-left">
                  <label className="block text-[10px] uppercase font-bold text-stone-600">Category</label>
                  <select
                    value={searchCategory}
                    onChange={(e) => setSearchCategory(e.target.value)}
                    className="w-full bg-transparent font-medium text-sm text-stone-900 focus:outline-hidden cursor-pointer"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-amber-600 to-orange-500 hover:from-amber-700 hover:to-orange-600 text-white font-semibold rounded-xl shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                <Search className="w-5 h-5" />
                <span>Explore Tours</span>
              </button>
            </form>
          </div>

          {/* Category Chips Horizontal Row */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-2 max-w-3xl mx-auto">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => {
                  setSearchCategory(cat);
                  setCurrentView('explore');
                }}
                className="px-4 py-2 rounded-full text-xs font-medium bg-stone-800/80 hover:bg-stone-700 text-stone-200 border border-stone-700 transition-all cursor-pointer"
              >
                {cat === 'All' ? '✨ All Experiences' : cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <TourRecommendations tours={tours.filter(tour => tour.status === 'approved')} onSelectTour={onSelectTour} />

      {/* Featured Tours Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-amber-600 text-xs font-bold uppercase tracking-wider">Handpicked Experiences</span>
            <h2 className="text-3xl font-bold text-stone-900 font-serif mt-1">Featured Local Tours</h2>
          </div>
          <button
            onClick={() => setCurrentView('explore')}
            className="flex items-center gap-2 text-sm font-semibold text-amber-700 hover:text-amber-800 group cursor-pointer"
          >
            <span>Browse All Tours ({tours.length})</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {featuredTours.map(tour => {
            const spotsLeft = tour.maxGroupSize - tour.spotsBooked;
            const formattedDate = new Date(tour.startAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
            });

            return (
              <div
                key={tour.id}
                onClick={() => onSelectTour(tour.id)}
                className="bg-white rounded-3xl overflow-hidden border border-stone-200/80 shadow-xs hover:shadow-xl transition-all duration-300 group cursor-pointer flex flex-col"
              >
                <div className="relative h-60 overflow-hidden bg-stone-100">
                  <img
                    src={tour.imageUrl}
                    alt={tour.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="px-3 py-1 rounded-full bg-white/90 backdrop-blur-md text-stone-900 text-xs font-bold shadow-xs">
                      {tour.city}
                    </span>
                    <span className="px-3 py-1 rounded-full bg-stone-900/80 backdrop-blur-md text-white text-xs font-medium">
                      {tour.category}
                    </span>
                  </div>
                  <div className="absolute top-4 right-4">
                    {tour.isFree ? (
                      <span className="px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold shadow-md">
                        FREE
                      </span>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-amber-600 text-white text-xs font-bold shadow-md font-serif">
                        ${tour.price}
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-4 text-xs text-stone-500">
                      <span className="flex items-center gap-1 font-medium">
                        <Calendar className="w-3.5 h-3.5 text-amber-600" />
                        {formattedDate}
                      </span>
                      <span className="flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-amber-600" />
                        {spotsLeft} spots left
                      </span>
                    </div>

                    <h3 className="font-bold text-stone-900 text-lg font-serif group-hover:text-amber-600 transition-colors line-clamp-2">
                      {tour.title}
                    </h3>

                    <p className="text-xs text-stone-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                      <span className="truncate">{tour.meetingPoint}</span>
                    </p>
                  </div>

                  {tour.guide && (
                    <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={tour.guide.avatar}
                          alt={tour.guide.name}
                          className="w-8 h-8 rounded-full object-cover border border-stone-200"
                        />
                        <div>
                          <p className="text-xs font-semibold text-stone-900">{tour.guide.name}</p>
                          <p className="text-[10px] text-stone-400">Local Expert</p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-amber-700 group-hover:underline flex items-center gap-1">
                        View Tour <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Why WanderLocal Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-stone-900 to-stone-950 rounded-3xl text-white p-8 sm:p-12 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif">Verified Local Guides</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              Every guide is thoroughly vetted, passionate about their city, and committed to unforgettable authentic experiences.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif">Support Community Tourism</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              90% of every ticket goes directly to independent local guides and neighborhood artisans, empowering sustainable travel.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold font-serif">Guide-Confirmed Booking</h3>
            <p className="text-sm text-stone-400 leading-relaxed">
              Send a request to your chosen guide, then pay to confirm. Your QR ticket arrives after confirmation.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
