import React, { useState } from 'react';
import { ArrowRight, Compass, LoaderCircle, Sparkles } from 'lucide-react';
import { Tour } from '../types';
import {
  getTourRecommendations,
  readRecommendationProfile,
  RecommendationProfile,
  RecommendationResult,
  saveRecommendationProfile,
} from '../services/recommendationService';

interface TourRecommendationsProps {
  tours: Tour[];
  onSelectTour: (tourId: string) => void;
}

const CITIES = ['All', 'Paris', 'Tokyo', 'Barcelona', 'Kyoto'];
const CATEGORIES = ['All', 'Culture', 'Food', 'Adventure', 'History', 'Nature', 'Free'];

export const TourRecommendations: React.FC<TourRecommendationsProps> = ({ tours, onSelectTour }) => {
  const [profile, setProfile] = useState<RecommendationProfile>(() => readRecommendationProfile());
  const [result, setResult] = useState<RecommendationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const requestRecommendations = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    saveRecommendationProfile(profile);
    try {
      setResult(await getTourRecommendations(tours, profile));
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not load recommendations.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const recommendedTours = result?.recommendations.flatMap(recommendation => {
    const tour = tours.find(item => item.id === recommendation.tourId);
    return tour ? [{ tour, reason: recommendation.reason }] : [];
  }) ?? [];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-labelledby="recommendations-title">
      <div className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 via-white to-orange-50 p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-amber-700 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4" /> Personalized for you
            </span>
            <h2 id="recommendations-title" className="mt-2 text-2xl sm:text-3xl font-bold font-serif text-stone-900">
              Find your next local experience
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Choose what you like. We’ll also use tours you’ve viewed or booked on this browser to tailor your picks.
            </p>
            <p className="mt-2 text-xs text-stone-500">
              Activity history is saved on this browser. For recommendations, we send your preferences and relevant tour details to Gemini—never your name, email, or payment data.
            </p>
          </div>

          <form onSubmit={requestRecommendations} className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:min-w-[520px]">
            <label className="text-xs font-semibold text-stone-600">
              Destination
              <select
                value={profile.preferences.city}
                onChange={event => setProfile(current => ({
                  ...current,
                  preferences: { ...current.preferences, city: event.target.value },
                }))}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
              >
                {CITIES.map(city => <option key={city} value={city}>{city === 'All' ? 'Any city' : city}</option>)}
              </select>
            </label>

            <label className="text-xs font-semibold text-stone-600">
              Interest
              <select
                value={profile.preferences.category}
                onChange={event => setProfile(current => ({
                  ...current,
                  preferences: { ...current.preferences, category: event.target.value },
                }))}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900"
              >
                {CATEGORIES.map(category => <option key={category} value={category}>{category === 'All' ? 'Any interest' : category}</option>)}
              </select>
            </label>

            <label className="text-xs font-semibold text-stone-600">
              Max price per person
              <div className="mt-1.5 flex items-center rounded-xl border border-stone-300 bg-white px-3">
                <span className="text-stone-500">$</span>
                <input
                  type="number"
                  min="0"
                  max="10000"
                  value={profile.preferences.maxPrice}
                  onChange={event => setProfile(current => ({
                    ...current,
                    preferences: {
                      ...current.preferences,
                      maxPrice: Math.max(0, Math.min(10000, Number(event.target.value) || 0)),
                    },
                  }))}
                  className="w-full border-0 bg-transparent px-2 py-2.5 text-sm text-stone-900 outline-none"
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={loading || tours.length === 0}
              className="sm:col-span-3 inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <LoaderCircle className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-amber-400" />}
              {loading ? 'Finding your matches…' : 'Get my recommendations'}
            </button>
          </form>
        </div>

        {error && <p role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}

        {result && (
          <div className="mt-7 border-t border-amber-100 pt-6">
            {result.source === 'fallback' && (
              <p className="mb-4 text-sm text-amber-800">{result.message || 'AI picks are unavailable; showing matches from your preferences and activity.'}</p>
            )}
            {result.source === 'ai' && (
              <p className="mb-4 text-sm text-emerald-800">AI picks based on your preferences and activity.</p>
            )}

            {recommendedTours.length === 0 ? (
              <div className="rounded-2xl bg-white/80 p-6 text-center">
                <Compass className="mx-auto h-8 w-8 text-stone-400" />
                <p className="mt-2 text-sm font-medium text-stone-700">No open tours match those preferences yet.</p>
                <p className="mt-1 text-xs text-stone-500">Try another destination, interest, or budget.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {recommendedTours.map(({ tour, reason }) => (
                  <button
                    key={tour.id}
                    type="button"
                    onClick={() => onSelectTour(tour.id)}
                    className="group flex h-full flex-col rounded-2xl border border-stone-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                  >
                    <span className="text-xs font-bold uppercase tracking-wide text-amber-700">{tour.city} · {tour.category}</span>
                    <span className="mt-2 text-lg font-bold font-serif text-stone-900 group-hover:text-amber-700">{tour.title}</span>
                    <span className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">{reason}</span>
                    <span className="mt-4 flex w-full items-center justify-between border-t border-stone-100 pt-3 text-sm font-semibold text-stone-800">
                      {tour.isFree ? 'Free' : `$${tour.price} per person`}
                      <ArrowRight className="h-4 w-4 text-amber-700 transition-transform group-hover:translate-x-1" />
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
