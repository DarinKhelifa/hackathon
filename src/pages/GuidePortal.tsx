import React, { useState, useEffect } from 'react';
import { UserCheck, Plus, Users, Trash2, Edit, CheckCircle2, X, Compass } from 'lucide-react';
import { Guide, Tour, Booking } from '../types';
import {
  loginGuide,
  getGuideToursAndBookings,
  getGuides,
  createTour,
  updateTour,
  deleteTour,
  updateBookingRequestStatus,
} from '../services/firebaseService';

export const GuidePortal: React.FC = () => {
  const [guide, setGuide] = useState<Guide | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [loginError, setLoginError] = useState('');

  const [tours, setTours] = useState<Tour[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [coGuideOptions, setCoGuideOptions] = useState<Guide[]>([]);
  const [selectedCoGuideIds, setSelectedCoGuideIds] = useState<string[]>([]);
  const [bookingDecisionError, setBookingDecisionError] = useState('');
  const [bookingDecisionLoading, setBookingDecisionLoading] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [showTourModal, setShowTourModal] = useState(false);
  const [editingTourId, setEditingTourId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Paris');
  const [meetingPoint, setMeetingPoint] = useState('');
  const [startAt, setStartAt] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(120);
  const [maxGroupSize, setMaxGroupSize] = useState(10);
  const [price, setPrice] = useState(35);
  const [isFree, setIsFree] = useState(false);
  const [category, setCategory] = useState<'Culture' | 'Food' | 'Adventure' | 'History' | 'Nature' | 'Free'>('Culture');
  const [imageUrl, setImageUrl] = useState('');
  const [itinerary, setItinerary] = useState<{ time: string; title: string; description: string }[]>([
    { time: '10:00 AM', title: 'Meeting & Intro', description: 'Meet at meeting point.' },
    { time: '11:00 AM', title: 'Main Highlights', description: 'Explore hidden landmarks.' }
  ]);

  const [selectedTourAttendees, setSelectedTourAttendees] = useState<{ tour: Tour; attendees: Booking[] } | null>(null);

  useEffect(() => {
    const savedGuide = localStorage.getItem('wanderlocal_guide');
    if (savedGuide) {
      try {
        const g = JSON.parse(savedGuide);
        setGuide(g);
        fetchGuideData(g.id);
      } catch {
        localStorage.removeItem('wanderlocal_guide');
      }
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!emailInput.trim()) {
      setLoginError('Please enter your email address.');
      return;
    }
    try {
      const g = await loginGuide(emailInput.trim(), nameInput.trim());
      setGuide(g);
      localStorage.setItem('wanderlocal_guide', JSON.stringify(g));
      fetchGuideData(g.id);
    } catch (err: any) {
      setLoginError(err.message || 'Login failed');
    }
  };

  const fetchGuideData = async (guideId: string) => {
    setLoading(true);
    try {
      const [data, guidesList] = await Promise.all([getGuideToursAndBookings(guideId), getGuides()]);
      setTours(data.tours || []);
      setBookings(data.bookings || []);
      setCoGuideOptions(guidesList.filter(item => item.status === 'active' && item.id !== guideId));
    } catch (err) {
      console.error('Failed to fetch guide tours', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveTour = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guide) return;

    const payload = {
      guideId: guide.id,
      title,
      city,
      meetingPoint,
      startAt: startAt ? new Date(startAt).toISOString() : new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: Number(durationMinutes),
      maxGroupSize: Number(maxGroupSize),
      price: isFree ? 0 : Number(price),
      isFree,
      category,
      eligibleGuideIds: [...new Set([guide.id, ...selectedCoGuideIds])],
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80',
      itinerary,
    };

    try {
      if (editingTourId) {
        await updateTour(editingTourId, payload);
      } else {
        await createTour(payload);
      }
      setShowTourModal(false);
      fetchGuideData(guide.id);
      resetTourForm();
    } catch (err) {
      console.error('Failed to save tour', err);
    }
  };

  const handleDeleteTour = async (tourId: string) => {
    if (!confirm('Are you sure you want to delete this tour?')) return;
    try {
      await deleteTour(tourId);
      if (guide) fetchGuideData(guide.id);
    } catch (err) {
      console.error('Failed to delete tour', err);
    }
  };

  const handleBookingDecision = async (booking: Booking, status: 'accepted' | 'declined') => {
    if (!guide) return;
    setBookingDecisionError('');
    setBookingDecisionLoading(booking.id);
    try {
      await updateBookingRequestStatus(booking.id, guide.id, status);
      await fetchGuideData(guide.id);
    } catch (err) {
      setBookingDecisionError(err instanceof Error ? err.message : 'Could not update this booking request.');
    } finally {
      setBookingDecisionLoading(null);
    }
  };

  const openEditTour = (tour: Tour) => {
    setEditingTourId(tour.id);
    setTitle(tour.title);
    setCity(tour.city);
    setMeetingPoint(tour.meetingPoint);
    setStartAt(tour.startAt ? tour.startAt.slice(0, 16) : '');
    setDurationMinutes(tour.durationMinutes);
    setMaxGroupSize(tour.maxGroupSize);
    setPrice(tour.price);
    setIsFree(tour.isFree);
    setCategory(tour.category);
    setImageUrl(tour.imageUrl);
    setItinerary(tour.itinerary || []);
    setSelectedCoGuideIds((tour.eligibleGuideIds || []).filter(id => id !== tour.guideId));
    setShowTourModal(true);
  };

  const resetTourForm = () => {
    setEditingTourId(null);
    setTitle('');
    setCity('Paris');
    setMeetingPoint('');
    setStartAt('');
    setDurationMinutes(120);
    setMaxGroupSize(10);
    setPrice(35);
    setIsFree(false);
    setCategory('Culture');
    setImageUrl('');
    setSelectedCoGuideIds([]);
    setItinerary([
      { time: '10:00 AM', title: 'Meeting & Intro', description: 'Meet at meeting point.' },
      { time: '11:00 AM', title: 'Main Highlights', description: 'Explore hidden landmarks.' }
    ]);
  };

  if (!guide) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-stone-200 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
              <UserCheck className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold font-serif text-stone-900">Guide Portal Sign In</h2>
            <p className="text-sm text-stone-600">
              Manage your Firestore local tours, view attendee rosters, and track earnings.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Elena Rostova"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="elena@wanderlocal.com"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-600 font-medium bg-rose-50 p-3 rounded-xl border border-rose-200">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-emerald-700 hover:bg-emerald-800 text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Sign In / Register as Guide
            </button>
          </form>

          <div className="pt-4 border-t border-stone-100 text-xs text-stone-400 text-center">
            New guides are automatically registered and can submit tours for admin approval instantly.
          </div>
        </div>
      </div>
    );
  }

  const totalEarnings = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);
  const activeToursCount = tours.filter(t => t.status === 'approved').length;
  const pendingToursCount = tours.filter(t => t.status === 'pending').length;
  const pendingBookingRequests = bookings.filter(
    booking => booking.requestStatus === 'pending' && booking.guideId === guide.id,
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-gradient-to-r from-stone-900 to-stone-950 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <img src={guide.avatar} alt={guide.name} className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-md" />
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold font-serif">{guide.name}</h1>
              <span className="px-3 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold uppercase">
                {guide.status} Guide
              </span>
            </div>
            <p className="text-sm text-stone-300">{guide.email}</p>
            <p className="text-xs text-stone-400 max-w-xl">{guide.bio}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end">
          <button
            onClick={() => {
              resetTourForm();
              setShowTourModal(true);
            }}
            className="px-5 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-amber-600/30 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Tour</span>
          </button>
          <button
            onClick={() => {
              localStorage.removeItem('wanderlocal_guide');
              setGuide(null);
            }}
            className="px-4 py-3 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-sm cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">My Total Tours</span>
          <p className="text-3xl font-bold font-serif text-stone-900">{tours.length}</p>
          <p className="text-xs text-emerald-600 font-medium">{activeToursCount} approved, {pendingToursCount} pending</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Bookings</span>
          <p className="text-3xl font-bold font-serif text-stone-900">{bookings.length}</p>
          <p className="text-xs text-stone-500">Across all active tours</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Earnings</span>
          <p className="text-3xl font-bold font-serif text-amber-600">${totalEarnings}</p>
          <p className="text-xs text-stone-500">90% payout model</p>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Account Status</span>
          <p className="text-xl font-bold text-emerald-600 flex items-center gap-1.5 mt-1">
            <CheckCircle2 className="w-5 h-5" /> Verified & Active
          </p>
          <p className="text-xs text-stone-400">Ready to host travelers</p>
        </div>
      </div>

      {pendingBookingRequests.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-bold font-serif text-stone-900">
              Booking Requests ({pendingBookingRequests.length})
            </h3>
          </div>
          {bookingDecisionError && (
            <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {bookingDecisionError}
            </p>
          )}
          {pendingBookingRequests.map(booking => (
            <div key={booking.id} className="flex flex-col gap-4 rounded-2xl border border-amber-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-amber-700">{booking.reference}</p>
                <h4 className="mt-1 text-base font-bold text-stone-900">{booking.tour?.title || 'Tour request'}</h4>
                <p className="mt-1 text-sm text-stone-600">
                  {booking.touristName} · {booking.touristEmail} · {booking.spots} {booking.spots === 1 ? 'spot' : 'spots'}
                </p>
                <p className="mt-1 text-xs text-stone-500">
                  No payment or spots are reserved until you accept and the traveler completes payment.
                </p>
              </div>
              <div className="flex gap-2 sm:shrink-0">
                <button
                  type="button"
                  disabled={bookingDecisionLoading === booking.id}
                  onClick={() => void handleBookingDecision(booking, 'declined')}
                  className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50"
                >
                  Decline
                </button>
                <button
                  type="button"
                  disabled={bookingDecisionLoading === booking.id}
                  onClick={() => void handleBookingDecision(booking, 'accepted')}
                  className="rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
                >
                  {bookingDecisionLoading === booking.id ? 'Saving…' : 'Accept'}
                </button>
              </div>
            </div>
          ))}
        </section>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-bold font-serif text-stone-900">My Tours Management</h3>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map(n => <div key={n} className="bg-white p-6 rounded-3xl animate-pulse h-32 border border-stone-200" />)}
          </div>
        ) : tours.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-4">
            <Compass className="w-12 h-12 text-stone-300 mx-auto" />
            <h4 className="text-lg font-bold font-serif text-stone-900">You haven't created any tours yet</h4>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              Create your first tour to start receiving bookings from travelers worldwide.
            </p>
            <button
              onClick={() => {
                resetTourForm();
                setShowTourModal(true);
              }}
              className="px-6 py-2.5 bg-amber-600 text-white rounded-xl text-sm font-semibold cursor-pointer"
            >
              Create Your First Tour
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {tours.map(tour => {
              const tourBookings = bookings.filter(b => b.tourId === tour.id);
              const spotsLeft = tour.maxGroupSize - tour.spotsBooked;

              return (
                <div key={tour.id} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                  <div className="flex gap-4 items-center">
                    <img src={tour.imageUrl} alt={tour.title} className="w-24 h-24 rounded-2xl object-cover shrink-0" />
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          tour.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          tour.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {tour.status}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 text-[10px] font-medium">
                          {tour.city} • {tour.category}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold font-serif text-stone-900">{tour.title}</h4>
                      <p className="text-xs text-stone-500 flex items-center gap-3">
                        <span>Booked: {tour.spotsBooked}/{tour.maxGroupSize} ({spotsLeft} spots left)</span>
                        <span>•</span>
                        <span>Price: {tour.isFree ? 'Free' : `$${tour.price}`}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full md:w-auto justify-end pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
                    <button
                      onClick={() => setSelectedTourAttendees({ tour, attendees: tourBookings })}
                      className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Users className="w-4 h-4 text-stone-600" />
                      <span>Attendees ({tourBookings.length})</span>
                    </button>
                    <button
                      onClick={() => openEditTour(tour)}
                      className="px-4 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit className="w-4 h-4 text-stone-600" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeleteTour(tour.id)}
                      className="p-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer"
                      title="Delete Tour"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showTourModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative my-8 max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowTourModal(false)}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-stone-900 mb-6">
              {editingTourId ? 'Edit Tour' : 'Create New Local Tour'}
            </h3>

            <form onSubmit={handleSaveTour} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Tour Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Secret Passages & Hidden Cafes"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-stone-50"
                  >
                    <option value="Paris">Paris</option>
                    <option value="Tokyo">Tokyo</option>
                    <option value="Barcelona">Barcelona</option>
                    <option value="Kyoto">Kyoto</option>
                    <option value="Rome">Rome</option>
                    <option value="New York">New York</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e: any) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm bg-stone-50"
                  >
                    <option value="Culture">Culture</option>
                    <option value="Food">Food</option>
                    <option value="Adventure">Adventure</option>
                    <option value="History">History</option>
                    <option value="Nature">Nature</option>
                    <option value="Free">Free</option>
                  </select>
                </div>
              </div>

              <fieldset className="rounded-2xl border border-stone-200 p-4">
                <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-stone-600">
                  Co-guides
                </legend>
                <p className="mb-3 text-xs text-stone-500">
                  Select active guides who have agreed to host this experience with you. You are included automatically.
                </p>
                {coGuideOptions.length === 0 ? (
                  <p className="text-sm text-stone-500">No other active guides are available yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {coGuideOptions.map(coGuide => (
                      <label key={coGuide.id} className="flex items-center gap-2 rounded-xl bg-stone-50 px-3 py-2 text-sm text-stone-700">
                        <input
                          type="checkbox"
                          checked={selectedCoGuideIds.includes(coGuide.id)}
                          onChange={event => setSelectedCoGuideIds(current => event.target.checked
                            ? [...new Set([...current, coGuide.id])]
                            : current.filter(id => id !== coGuide.id))}
                          className="h-4 w-4 accent-amber-600"
                        />
                        <span>{coGuide.name}</span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Meeting Point Description
                </label>
                <input
                  type="text"
                  required
                  value={meetingPoint}
                  onChange={(e) => setMeetingPoint(e.target.value)}
                  placeholder="Metro Abbesses in front of Guimard entrance"
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Start Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={startAt}
                    onChange={(e) => setStartAt(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Duration (Minutes)
                  </label>
                  <input
                    type="number"
                    required
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Max Group Size
                  </label>
                  <input
                    type="number"
                    required
                    value={maxGroupSize}
                    onChange={(e) => setMaxGroupSize(Number(e.target.value))}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                <div className="flex items-center gap-3 pt-6">
                  <input
                    type="checkbox"
                    id="isFreeToggle"
                    checked={isFree}
                    onChange={(e) => setIsFree(e.target.checked)}
                    className="w-4 h-4 text-amber-600 rounded-sm"
                  />
                  <label htmlFor="isFreeToggle" className="text-sm font-semibold text-stone-900 cursor-pointer">
                    Free Community Tour
                  </label>
                </div>

                {!isFree && (
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                      Price per Person ($)
                    </label>
                    <input
                      type="number"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm font-semibold"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Cover Image URL (Unsplash)
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowTourModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-stone-300 text-stone-700 font-semibold hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold shadow-md"
                >
                  {editingTourId ? 'Save Changes' : 'Submit for Admin Approval'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {selectedTourAttendees && (
        <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative my-8">
            <button
              onClick={() => setSelectedTourAttendees(null)}
              className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold font-serif text-stone-900 mb-1">Attendee Roster</h3>
            <p className="text-xs text-stone-500 mb-6 truncate">{selectedTourAttendees.tour.title}</p>

            {selectedTourAttendees.attendees.length === 0 ? (
              <p className="text-sm text-stone-500 text-center py-8">No bookings yet for this tour.</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {selectedTourAttendees.attendees.map(att => (
                  <div key={att.id} className="bg-stone-50 p-4 rounded-2xl border border-stone-200 flex items-center justify-between">
                    <div>
                      <p className="font-bold text-stone-900 text-sm">{att.touristName}</p>
                      <p className="text-xs text-stone-500">{att.touristEmail}</p>
                      <p className="text-[10px] font-mono text-amber-800 mt-0.5">Ref: {att.reference}</p>
                    </div>
                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                        {att.spots} spots
                      </span>
                      <p className="text-[10px] text-stone-400 mt-1">{att.paymentStatus === 'free' ? 'Free' : `$${att.totalAmount}`}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
