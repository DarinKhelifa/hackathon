import React, { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, Calendar, Clock, Users, ShieldCheck, CheckCircle2, Sparkles, Compass } from 'lucide-react';
import { Tour, Guide, Booking } from '../types';
import { CheckoutModal } from '../components/CheckoutModal';
import { BookingRequestModal } from '../components/BookingRequestModal';
import { getEligibleGuidesForTour, getTourById } from '../services/firebaseService';

interface TourDetailProps {
  tourId: string;
  onBack: () => void;
  onViewMyBookings: () => void;
}

export const TourDetail: React.FC<TourDetailProps> = ({ tourId, onBack, onViewMyBookings }) => {
  const [tour, setTour] = useState<(Tour & { guide?: Guide }) | null>(null);
  const [loading, setLoading] = useState(true);
  const [spots, setSpots] = useState(1);
  const [eligibleGuides, setEligibleGuides] = useState<Guide[]>([]);
  const [selectedGuideId, setSelectedGuideId] = useState('');
  const [guideLoadError, setGuideLoadError] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);
  const [requestBookingData, setRequestBookingData] = useState<{ booking: Booking; tour: Tour; guide: Guide } | null>(null);

  useEffect(() => {
    fetchTourDetail();
  }, [tourId]);

  const fetchTourDetail = async () => {
    setLoading(true);
    setGuideLoadError('');
    setEligibleGuides([]);
    setSelectedGuideId('');
    try {
      const data = await getTourById(tourId);
      setTour(data);
      if (data) {
        try {
          const availableGuides = await getEligibleGuidesForTour(data);
          setEligibleGuides(availableGuides);
          setSelectedGuideId(availableGuides[0]?.id || '');
        } catch (error) {
          console.error('Failed to load eligible guides', error);
          setGuideLoadError('We could not load available guides. Please refresh and try again.');
        }
      }
    } catch (err) {
      console.error('Failed to load tour details', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 animate-pulse space-y-8">
        <div className="w-32 h-8 bg-stone-200 rounded-lg" />
        <div className="w-full h-96 bg-stone-200 rounded-3xl" />
        <div className="space-y-4">
          <div className="w-3/4 h-8 bg-stone-200 rounded-lg" />
          <div className="w-1/2 h-4 bg-stone-200 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold font-serif text-stone-900">Tour not found</h2>
        <button onClick={onBack} className="px-6 py-2.5 bg-stone-900 text-white rounded-xl text-sm font-semibold">
          Back to Explore
        </button>
      </div>
    );
  }

  const spotsLeft = tour.maxGroupSize - tour.spotsBooked;
  const percentBooked = Math.min(100, Math.round((tour.spotsBooked / tour.maxGroupSize) * 100));
  const mapLink = `https://maps.google.com/?q=${encodeURIComponent(tour.meetingPoint + ', ' + tour.city)}`;
  const selectedGuide = eligibleGuides.find(guide => guide.id === selectedGuideId);
  const displayedGuide = selectedGuide || tour.guide;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-stone-900 bg-white px-4 py-2 rounded-xl border border-stone-200 shadow-xs transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Tours</span>
      </button>

      <div className="relative h-80 sm:h-[420px] rounded-3xl overflow-hidden shadow-xl bg-stone-900">
        <img
          src={tour.imageUrl}
          alt={tour.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 text-white">
          <div className="space-y-2">
            <div className="flex gap-2">
              <span className="px-3 py-1 rounded-full bg-amber-600 text-white text-xs font-bold shadow-md">
                {tour.city}
              </span>
              <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-medium">
                {tour.category}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold font-serif leading-tight">{tour.title}</h1>
          </div>
          <div className="bg-white/95 backdrop-blur-md text-stone-900 px-5 py-3 rounded-2xl shadow-xl font-serif text-xl sm:text-2xl font-bold shrink-0">
            {tour.isFree ? <span className="text-emerald-600">FREE</span> : `$${tour.price}`}
            <span className="text-xs text-stone-500 font-sans block font-normal text-right">per person</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-white p-6 rounded-3xl border border-stone-200 shadow-xs">
            <div className="space-y-1">
              <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-600" /> Date & Time
              </span>
              <p className="text-sm font-semibold text-stone-900">{new Date(tour.startAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-600" /> Duration
              </span>
              <p className="text-sm font-semibold text-stone-900">{tour.durationMinutes} mins</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-amber-600" /> Group Size
              </span>
              <p className="text-sm font-semibold text-stone-900">Max {tour.maxGroupSize} people</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-stone-400 font-medium flex items-center gap-1">
                <Compass className="w-3.5 h-3.5 text-amber-600" /> Spots Left
              </span>
              <p className="text-sm font-semibold text-emerald-600">{spotsLeft} spots available</p>
            </div>
          </div>

          <div className="bg-amber-50/60 border border-amber-200/80 rounded-3xl p-6 space-y-3">
            <h3 className="text-base font-bold text-stone-900 font-serif flex items-center gap-2">
              <MapPin className="w-5 h-5 text-amber-600" /> Meeting Point
            </h3>
            <p className="text-sm text-stone-700 font-medium">{tour.meetingPoint}</p>
            <div>
              <a
                href={mapLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 underline"
              >
                Open in Google Maps →
              </a>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
            <h3 className="text-xl font-bold text-stone-900 font-serif">Tour Itinerary</h3>
            <div className="relative pl-6 border-l-2 border-amber-200 space-y-8">
              {(tour.itinerary || []).map((step, idx) => (
                <div key={idx} className="relative space-y-1">
                  <div className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-amber-600 border-4 border-white shadow-xs" />
                  <span className="inline-block px-2 py-0.5 rounded-md bg-amber-100 text-amber-800 text-xs font-semibold">
                    {step.time}
                  </span>
                  <h4 className="font-bold text-stone-900 text-base">{step.title}</h4>
                  <p className="text-sm text-stone-600 leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>
          </div>

          {displayedGuide && (
            <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs space-y-4">
              <h3 className="text-xl font-bold text-stone-900 font-serif">Meet Your Local Guide</h3>
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
                <img
                  src={displayedGuide.avatar}
                  alt={displayedGuide.name}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-500 shadow-md"
                />
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-lg font-bold text-stone-900">{displayedGuide.name}</h4>
                    <span className="flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      <ShieldCheck className="w-3 h-3" /> Verified Local Expert
                    </span>
                  </div>
                  <p className="text-sm text-stone-600 leading-relaxed">{displayedGuide.bio}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-28 bg-white p-6 sm:p-8 rounded-3xl border border-stone-200 shadow-xl space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <div>
                <span className="text-xs text-stone-400 font-medium uppercase">Price</span>
                <p className="text-2xl font-bold text-stone-900 font-serif">
                  {tour.isFree ? <span className="text-emerald-600">FREE</span> : `$${tour.price}`}
                  <span className="text-xs text-stone-500 font-sans font-normal"> / person</span>
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${spotsLeft > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                {spotsLeft > 0 ? `${spotsLeft} spots left` : 'Sold Out'}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-stone-600">
                <span>Group capacity</span>
                <span>{tour.spotsBooked} / {tour.maxGroupSize} booked</span>
              </div>
              <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-500"
                  style={{ width: `${percentBooked}%` }}
                />
              </div>
            </div>

            {spotsLeft > 0 ? (
              <div className="space-y-4">
                <div>
                  <label htmlFor="selected-tour-guide" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                    Choose Your Guide
                  </label>
                  {guideLoadError ? (
                    <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                      {guideLoadError}
                    </p>
                  ) : eligibleGuides.length > 0 ? (
                    <select
                      id="selected-tour-guide"
                      value={selectedGuideId}
                      onChange={event => setSelectedGuideId(event.target.value)}
                      className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-3 text-sm text-stone-900 focus:ring-2 focus:ring-amber-500"
                    >
                      {eligibleGuides.map(guide => (
                        <option key={guide.id} value={guide.id}>{guide.name}</option>
                      ))}
                    </select>
                  ) : (
                    <p className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                      No active guide is currently available for this tour.
                    </p>
                  )}
                  {selectedGuide && (
                    <p className="mt-2 text-xs text-stone-500">
                      {eligibleGuides.length === 1 ? 'This is the only guide currently offering this tour.' : `Hosted by ${selectedGuide.name}.`}
                    </p>
                  )}
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                    Select Number of Spots
                  </label>
                  <select
                    value={spots}
                    onChange={(e) => setSpots(Number(e.target.value))}
                    className="w-full px-4 py-3 rounded-xl border border-stone-300 bg-stone-50 text-stone-900 font-medium focus:ring-2 focus:ring-amber-500 cursor-pointer"
                  >
                    {Array.from({ length: Math.min(spotsLeft, 8) }, (_, i) => i + 1).map(num => (
                      <option key={num} value={num}>
                        {num} {num === 1 ? 'Spot' : 'Spots'} (${tour.isFree ? 0 : num * tour.price})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={() => setShowCheckout(true)}
                  disabled={!selectedGuide}
                  className="w-full py-4 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-base transition-all shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>Request to Book</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-center text-rose-800 text-sm font-semibold">
                This tour is fully booked. Check out other available tours in {tour.city}!
              </div>
            )}

            <div className="pt-4 border-t border-stone-100 space-y-2 text-xs text-stone-500">
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Guide confirmation before payment
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Spots confirmed after payment
              </p>
              <p className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Firestore atomic transaction safety
              </p>
            </div>
          </div>
        </div>
      </div>

      {showCheckout && tour && selectedGuide && (
        <CheckoutModal
          mode="request"
          tour={tour}
          guide={selectedGuide}
          spots={spots}
          onClose={() => setShowCheckout(false)}
          onSuccess={(data) => {
            setShowCheckout(false);
            setRequestBookingData(data);
          }}
        />
      )}

      {requestBookingData && (
        <BookingRequestModal
          booking={requestBookingData.booking}
          tour={requestBookingData.tour}
          guide={requestBookingData.guide}
          onClose={() => setRequestBookingData(null)}
          onViewMyBookings={() => {
            setRequestBookingData(null);
            onViewMyBookings();
          }}
        />
      )}

    </div>
  );
};
