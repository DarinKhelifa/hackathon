import { Tour } from '../types';

export interface RecommendationPreferences {
  city: string;
  category: string;
  maxPrice: number;
}

export interface RecommendationProfile {
  preferences: RecommendationPreferences;
  viewedTourIds: string[];
  bookedTourIds: string[];
}

export interface TourRecommendation {
  tourId: string;
  reason: string;
}

export interface RecommendationResult {
  recommendations: TourRecommendation[];
  source: 'ai' | 'fallback';
  message?: string;
}

const PROFILE_STORAGE_KEY = 'wanderlocal_recommendation_profile';

function defaultProfile(): RecommendationProfile {
  return {
    preferences: { city: 'All', category: 'All', maxPrice: 100 },
    viewedTourIds: [],
    bookedTourIds: [],
  };
}

function readIds(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((id): id is string => typeof id === 'string').slice(0, 30)
    : [];
}

export function readRecommendationProfile(): RecommendationProfile {
  try {
    const stored = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!stored) return defaultProfile();

    const value = JSON.parse(stored) as Partial<RecommendationProfile>;
    const preferences = value.preferences;
    return {
      preferences: {
        city: typeof preferences?.city === 'string' ? preferences.city.slice(0, 60) : 'All',
        category: typeof preferences?.category === 'string' ? preferences.category.slice(0, 40) : 'All',
        maxPrice: typeof preferences?.maxPrice === 'number' && Number.isFinite(preferences.maxPrice)
          ? Math.max(0, Math.min(preferences.maxPrice, 10000))
          : 100,
      },
      viewedTourIds: readIds(value.viewedTourIds),
      bookedTourIds: readIds(value.bookedTourIds),
    };
  } catch (error) {
    console.warn('Could not read saved tour recommendation preferences:', error);
    return defaultProfile();
  }
}

export function saveRecommendationProfile(profile: RecommendationProfile): void {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error('Could not save tour recommendation preferences:', error);
  }
}

export function recordRecommendationSignal(kind: 'viewed' | 'booked', tourId: string): void {
  if (!tourId) return;
  const profile = readRecommendationProfile();
  const key = kind === 'viewed' ? 'viewedTourIds' : 'bookedTourIds';
  profile[key] = [tourId, ...profile[key].filter(id => id !== tourId)].slice(0, 30);
  saveRecommendationProfile(profile);
}

export async function getTourRecommendations(
  tours: Tour[],
  profile: RecommendationProfile,
): Promise<RecommendationResult> {
  const response = await fetch('/api/recommendations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      preferences: profile.preferences,
      viewedTourIds: profile.viewedTourIds,
      bookedTourIds: profile.bookedTourIds,
      tours: tours.map(tour => ({
        id: tour.id,
        title: tour.title,
        city: tour.city,
        category: tour.category,
        price: tour.price,
        isFree: tour.isFree,
        spotsLeft: Math.max(0, tour.maxGroupSize - tour.spotsBooked),
      })),
    }),
  });
  const result = await response.json() as RecommendationResult & { error?: string };
  if (!response.ok) throw new Error(result.error || `Recommendations failed (${response.status})`);
  return result;
}
