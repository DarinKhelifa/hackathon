import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, Users, SlidersHorizontal, Compass } from 'lucide-react';
import { Tour } from '../types';
import { getTours } from '../services/firebaseService';

interface BrowseToursProps {
  onSelectTour: (tourId: string) => void;
  initialCity?: string;
  initialCategory?: string;
}

const CITIES = ['All', 'Paris', 'Tokyo', 'Barcelona', 'Kyoto'];
const CATEGORIES = ['All', 'Culture', 'Food', 'Adventure', 'History', 'Nature', 'Free'];

export const BrowseTours: React.FC<BrowseToursProps> = ({ onSelectTour, initialCity = 'All', initialCategory = 'All' }) => {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [city, setCity] = useState(initialCity);
  const [category, setCategory] = useState(initialCategory);
  const [priceType, setPriceType] = useState<'all' | 'free' | 'paid'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'soonest' | 'cheapest' | 'price-desc'>('soonest');

  useEffect(() => {
    fetchToursData();
  }, [city, category, searchQuery]);

  const fetchToursData = async () => {
    setLoading(true);
    try {
      const list = await getTours({
        city: city !== 'All' ? city : undefined,
        category: category !== 'All' ? category : undefined,
        search: searchQuery || undefined,
      });
      setTours(list);
    } catch (err) {
      console.error('Failed to fetch tours', err);
    } finally {
      setLoading(false);
    }
  };

  const filteredTours = tours.filter(t => {
    if (priceType === 'free' && !t.isFree) return false;
    if (priceType === 'paid' && t.isFree) return false;
    return true;
  }).sort((a, b) => {
    if (sortBy === 'soonest') {
      return new Date(a.startAt).getTime() - new Date(b.startAt).getTime();
    } else if (sortBy === 'cheapest') {
      return a.price - b.price;
    } else if (sortBy === 'price-desc') {
      return b.price - a.price;
    }
    return 0;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="space-y-4">
        <div>
          <span className="text-amber-600 text-xs font-bold uppercase tracking-wider">Firestore Marketplace</span>
          <h1 className="text-3xl sm:text-4xl font-bold text-stone-900 font-serif mt-1">Discover Local Tours</h1>
          <p className="text-stone-600 text-sm mt-1">Choose a local guide and request a tour; pay after your guide accepts.</p>
        </div>

        <div className="bg-white p-4 rounded-2xl shadow-sm border border-stone-200 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search tours, landmarks, or keywords..."
              className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              {CITIES.map(c => (
                <option key={c} value={c}>{c === 'All' ? 'All Cities' : c}</option>
              ))}
            </select>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat === 'All' ? 'All Categories' : cat}</option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e: any) => setSortBy(e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 text-sm font-medium focus:ring-2 focus:ring-amber-500 cursor-pointer"
            >
              <option value="soonest">Sort: Soonest Date</option>
              <option value="cheapest">Sort: Price (Low to High)</option>
              <option value="price-desc">Sort: Price (High to Low)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <span className="text-xs font-bold text-stone-500 uppercase shrink-0 mr-2 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Price Filter:
          </span>
          <button
            onClick={() => setPriceType('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              priceType === 'all' ? 'bg-stone-900 text-white shadow-xs' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
            }`}
          >
            All Prices
          </button>
          <button
            onClick={() => setPriceType('free')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              priceType === 'free' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
            }`}
          >
            Free Community Tours
          </button>
          <button
            onClick={() => setPriceType('paid')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer ${
              priceType === 'paid' ? 'bg-amber-600 text-white shadow-xs' : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
            }`}
          >
            Paid Experiences
          </button>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3, 4, 5, 6].map(n => (
            <div key={n} className="bg-white rounded-3xl h-96 animate-pulse border border-stone-200 p-6 flex flex-col justify-between">
              <div className="w-full h-48 bg-stone-200 rounded-2xl" />
              <div className="space-y-3">
                <div className="w-1/2 h-4 bg-stone-200 rounded-md" />
                <div className="w-full h-6 bg-stone-200 rounded-md" />
                <div className="w-3/4 h-4 bg-stone-200 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredTours.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-stone-200 shadow-xs p-8">
          <Compass className="w-16 h-16 text-stone-300 mx-auto mb-4 animate-bounce" />
          <h3 className="text-xl font-bold text-stone-900 font-serif">No tours found matching your filters</h3>
          <p className="text-sm text-stone-500 mt-1 max-w-md mx-auto">
            Try resetting your filters, searching a different city or changing the price criteria.
          </p>
          <button
            onClick={() => {
              setCity('All');
              setCategory('All');
              setPriceType('all');
              setSearchQuery('');
            }}
            className="mt-6 px-6 py-2.5 rounded-xl bg-amber-600 text-white text-sm font-semibold hover:bg-amber-700 transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTours.map(tour => {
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
                      <span className="text-xs font-semibold text-amber-700 group-hover:underline">
                        View Tour →
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
