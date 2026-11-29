import React, { useState, useEffect } from 'react';
import { ShieldAlert, Users, Activity } from 'lucide-react';
import { Tour, Guide, Booking } from '../types';
import {
  adminLogin,
  adminLogout,
  adminUpdateTourStatus,
  adminUpdateGuideStatus,
  getAdminGuides,
  getAdminStats,
  getAdminTours,
  subscribeLiveBookings,
  validateAdminSession,
} from '../services/firebaseService';

export const AdminPortal: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [actionError, setActionError] = useState('');

  const [stats, setStats] = useState<any>(null);
  const [tours, setTours] = useState<(Tour & { guide?: Guide })[]>([]);
  const [guides, setGuides] = useState<(Guide & { toursCount?: number })[]>([]);
  const [bookings, setBookings] = useState<(Booking & { tour?: Tour; guide?: Guide })[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tours' | 'guides' | 'liveLog'>('overview');

  useEffect(() => {
    const token = localStorage.getItem('wanderlocal_admin_token');
    if (!token) {
      setIsCheckingSession(false);
      return;
    }
    validateAdminSession()
      .then(() => setIsAuthenticated(true))
      .catch(error => {
        console.error('Admin session validation failed:', error);
        setIsAuthenticated(false);
      })
      .finally(() => setIsCheckingSession(false));
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    void fetchAllAdminData();
    const unsubscribe = subscribeLiveBookings((liveBookings) => {
      setBookings(liveBookings);
    });
    return () => unsubscribe();
  }, [isAuthenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    try {
      const { token } = await adminLogin(emailInput, passwordInput);
      localStorage.setItem('wanderlocal_admin_token', token);
      setPasswordInput('');
      setIsAuthenticated(true);
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : 'Failed to verify admin credentials');
    }
  };

  const fetchAllAdminData = async () => {
    setLoading(true);
    try {
      const [statsData, toursList, guidesList] = await Promise.all([
        getAdminStats(),
        getAdminTours(),
        getAdminGuides(),
      ]);
      setStats(statsData);
      setTours(toursList);
      setGuides(guidesList);
      setActionError('');
    } catch (error) {
      console.error('Failed to load admin data:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to load admin data');
      if (!localStorage.getItem('wanderlocal_admin_token')) setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const updateTour = async (tourId: string, status: 'approved' | 'suspended') => {
    try {
      await adminUpdateTourStatus(tourId, status);
      await fetchAllAdminData();
    } catch (error) {
      console.error('Failed to update tour status:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to update tour status');
    }
  };

  const updateGuide = async (guideId: string, status: 'active' | 'suspended') => {
    try {
      await adminUpdateGuideStatus(guideId, status);
      await fetchAllAdminData();
    } catch (error) {
      console.error('Failed to update guide status:', error);
      setActionError(error instanceof Error ? error.message : 'Failed to update guide status');
    }
  };

  if (isCheckingSession) {
    return <div className="max-w-md mx-auto px-4 py-20 text-center text-stone-500">Checking admin session…</div>;
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-stone-200 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 bg-stone-900 text-amber-400 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <ShieldAlert className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-bold font-serif text-stone-900">Admin Portal</h2>
            <p className="text-sm text-stone-600">
              Sign in to access platform metrics and moderation controls.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@example.com"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-amber-500"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 text-sm focus:ring-2 focus:ring-amber-500"
              />
            </div>

            {loginError && (
              <p className="text-xs text-rose-600 font-medium bg-rose-50 p-3 rounded-xl border border-rose-200">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="bg-stone-900 text-white p-8 rounded-3xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-serif">Admin Control Center</h1>
            <p className="text-xs text-stone-400">Manage tours, guide verification, and the live booking log.</p>
          </div>
        </div>

        <button
          onClick={async () => {
            try {
              await adminLogout();
            } catch (error) {
              console.error('Failed to invalidate admin session:', error);
            }
            setIsAuthenticated(false);
          }}
          className="px-4 py-2.5 rounded-xl bg-stone-800 hover:bg-stone-700 text-stone-300 font-medium text-xs cursor-pointer"
        >
          Log Out
        </button>
      </div>

      {actionError && (
        <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">{actionError}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 pb-2">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'overview' ? 'bg-stone-900 text-white shadow-xs' : 'bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          Metrics & Analytics
        </button>
        <button
          onClick={() => setActiveTab('tours')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'tours' ? 'bg-stone-900 text-white shadow-xs' : 'bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          Tours Moderation ({tours.length})
        </button>
        <button
          onClick={() => setActiveTab('guides')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'guides' ? 'bg-stone-900 text-white shadow-xs' : 'bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          Guides Management ({guides.length})
        </button>
        <button
          onClick={() => setActiveTab('liveLog')}
          className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 cursor-pointer ${
            activeTab === 'liveLog' ? 'bg-amber-600 text-white shadow-xs' : 'bg-white text-stone-600 hover:bg-stone-100'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          Live Booking Log ({bookings.length})
        </button>
      </div>

      {activeTab === 'overview' && stats && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Tours</span>
              <p className="text-3xl font-bold font-serif text-stone-900">{stats.totalTours}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Active Guides</span>
              <p className="text-3xl font-bold font-serif text-stone-900">{stats.activeGuides}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Bookings</span>
              <p className="text-3xl font-bold font-serif text-stone-900">{stats.totalBookings}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Total Revenue</span>
              <p className="text-3xl font-bold font-serif text-amber-600">${stats.totalRevenue}</p>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs space-y-1">
              <span className="text-xs font-bold text-stone-400 uppercase tracking-wider">Today's Bookings</span>
              <p className="text-3xl font-bold font-serif text-emerald-600">{stats.todaysBookings}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-3xl border border-stone-200 shadow-xs space-y-6">
              <h3 className="text-xl font-bold font-serif text-stone-900">Bookings by City</h3>
              <div className="space-y-4">
                {Object.entries(stats.cityBreakdown || {}).map(([city, count]: [string, any]) => (
                  <div key={city} className="space-y-1">
                    <div className="flex justify-between text-sm font-semibold text-stone-800">
                      <span>{city}</span>
                      <span>{count} spots booked</span>
                    </div>
                    <div className="w-full h-3 bg-stone-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-500 rounded-full"
                        style={{ width: `${Math.min(100, (count / (stats.totalBookings || 1)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-stone-900 text-white p-8 rounded-3xl shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold font-serif text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-amber-400" /> Live Booking Feed
                </h3>
                <span className="px-3 py-1 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-mono font-semibold">
                  Live Streaming
                </span>
              </div>
              <div className="space-y-3">
                {bookings.slice(0, 5).map(b => (
                  <div key={b.id} className="bg-stone-800/80 p-4 rounded-2xl border border-stone-700 flex items-center justify-between text-sm">
                    <div>
                      <p className="font-semibold text-white">{b.touristName} booked {b.spots} spots</p>
                      <p className="text-xs text-stone-400">{new Date(b.createdAt).toLocaleTimeString()}</p>
                    </div>
                    <span className="text-amber-400 font-mono font-bold text-xs">{b.paymentStatus === 'free' ? 'FREE' : `$${b.totalAmount}`}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'tours' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-bold font-serif text-stone-900">Tour Submissions Moderation</h3>
              <span className="text-xs text-stone-500">Total Tours: {tours.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase text-stone-500 tracking-wider">
                    <th className="p-4">Tour Title</th>
                    <th className="p-4">City</th>
                    <th className="p-4">Guide</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {tours.map(tour => (
                    <tr key={tour.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="p-4 font-bold text-stone-900 max-w-xs truncate">{tour.title}</td>
                      <td className="p-4 text-stone-600">{tour.city}</td>
                      <td className="p-4 text-stone-600">{tour.guide?.name || 'Unknown'}</td>
                      <td className="p-4 font-semibold text-stone-900">{tour.isFree ? 'Free' : `$${tour.price}`}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          tour.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                          tour.status === 'pending' ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {tour.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        {tour.status !== 'approved' && (
                          <button
                            onClick={() => updateTour(tour.id, 'approved')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            Approve
                          </button>
                        )}
                        {tour.status !== 'suspended' && (
                          <button
                            onClick={() => updateTour(tour.id, 'suspended')}
                            className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            Suspend
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'guides' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between">
              <h3 className="text-lg font-bold font-serif text-stone-900">Local Guides Directory</h3>
              <span className="text-xs text-stone-500">Total Guides: {guides.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-stone-50 border-b border-stone-200 text-xs font-bold uppercase text-stone-500 tracking-wider">
                    <th className="p-4">Guide Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Tours Created</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-sm">
                  {guides.map(g => (
                    <tr key={g.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img src={g.avatar} alt={g.name} className="w-9 h-9 rounded-full object-cover border" />
                        <span className="font-bold text-stone-900">{g.name}</span>
                      </td>
                      <td className="p-4 text-stone-600">{g.email}</td>
                      <td className="p-4 font-semibold text-stone-900">{g.toursCount || 0} tours</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                          g.status === 'active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {g.status}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {g.status === 'active' ? (
                          <button
                            onClick={() => updateGuide(g.id, 'suspended')}
                            className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-semibold cursor-pointer"
                          >
                            Suspend Guide
                          </button>
                        ) : (
                          <button
                            onClick={() => updateGuide(g.id, 'active')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs cursor-pointer"
                          >
                            Reactivate Guide
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'liveLog' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-6 border-b border-stone-200 flex items-center justify-between bg-amber-50/50">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-lg font-bold font-serif text-stone-900">Live Booking Log</h3>
              </div>
              <span className="text-xs text-stone-500">Updates every 3 seconds</span>
            </div>

            <div className="divide-y divide-stone-100">
              {bookings.map(b => (
                <div key={b.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-stone-50 transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-mono font-bold">
                        {b.reference}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase ${
                        b.paymentStatus === 'paid' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-100 text-stone-800'
                      }`}>
                        {b.paymentStatus}
                      </span>
                    </div>
                    <h4 className="font-bold text-stone-900 text-base">{b.touristName} ({b.touristEmail})</h4>
                    <p className="text-xs text-stone-500">
                      Booked <span className="font-semibold text-stone-900">{b.spots} spots</span> for tour <span className="font-semibold text-stone-900">{b.tourId}</span>
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-lg font-bold font-serif text-amber-600">{b.paymentStatus === 'free' ? 'FREE' : `$${b.totalAmount}`}</p>
                    <p className="text-[11px] text-stone-400 font-mono">{new Date(b.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
