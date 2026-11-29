import React, { useState } from 'react';
import { Search, Ticket, Calendar, MapPin, QrCode, Compass } from 'lucide-react';
import { Booking, Tour, Guide } from '../types';
import { TicketModal } from '../components/TicketModal';
import { lookupBookings } from '../services/firebaseService';

interface MyBookingsProps {
  onExplore: () => void;
}

export const MyBookings: React.FC<MyBookingsProps> = ({ onExplore }) => {
  const [emailInput, setEmailInput] = useState('');
  const [refInput, setRefInput] = useState('');
  const [bookings, setBookings] = useState<(Booking & { tour?: Tour; guide?: Guide })[]>([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<{ booking: Booking; tour: Tour; guide: Guide } | null>(null);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() && !refInput.trim()) {
      return;
    }
    setLoading(true);
    setSearched(true);
    try {
      const list = await lookupBookings(emailInput.trim() || undefined, refInput.trim() || undefined);
      setBookings(list);
    } catch (err) {
      console.error('Failed to lookup bookings', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <Ticket className="w-6 h-6" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-bold font-serif text-stone-900">My Bookings & Tickets</h1>
        <p className="text-stone-600 text-sm">
          Look up your reserved tours stored in Firestore using your email address or booking reference code.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl border border-stone-200 max-w-3xl mx-auto">
        <form onSubmit={handleLookup} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="alice@example.com"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1.5">
                Booking Reference (Optional)
              </label>
              <input
                type="text"
                value={refInput}
                onChange={(e) => setRefInput(e.target.value.toUpperCase())}
                placeholder="WL-784920"
                className="w-full px-4 py-3 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 text-sm font-mono uppercase"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 bg-stone-900 hover:bg-stone-800 text-white font-semibold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Search className="w-4 h-4 text-amber-500" />
            <span>Find My Bookings</span>
          </button>
        </form>
      </div>

      {searched && (
        <div className="space-y-6">
          <h3 className="text-xl font-bold font-serif text-stone-900">
            Booking Results ({bookings.length})
          </h3>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map(n => (
                <div key={n} className="bg-white p-6 rounded-3xl animate-pulse h-40 border border-stone-200" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-4 shadow-xs">
              <Ticket className="w-16 h-16 text-stone-300 mx-auto" />
              <h4 className="text-lg font-bold font-serif text-stone-900">No bookings found</h4>
              <p className="text-sm text-stone-500 max-w-md mx-auto">
                We could not find any bookings for <span className="font-semibold">{emailInput || refInput}</span>. Make sure you entered the exact email used during checkout.
              </p>
              <button
                onClick={onExplore}
                className="px-6 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Explore Available Tours</span>
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {bookings.map(b => {
                const tour = b.tour;
                const guide = b.guide;
                const formattedDate = tour ? new Date(tour.startAt).toLocaleString('en-US', {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                }) : '';

                return (
                  <div key={b.id} className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div className="flex gap-4 items-start sm:items-center">
                      {tour && (
                        <img src={tour.imageUrl} alt={tour.title} className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0" />
                      )}
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className="px-3 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-mono font-bold">
                            {b.reference}
                          </span>
                          <span className="px-3 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold uppercase">
                            {b.paymentStatus}
                          </span>
                        </div>
                        <h4 className="text-lg font-bold font-serif text-stone-900">{tour?.title || 'Tour'}</h4>
                        <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
                          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-amber-600" /> {formattedDate}</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-amber-600" /> {tour?.city}</span>
                          <span className="font-semibold text-stone-900">{b.spots} {b.spots === 1 ? 'spot' : 'spots'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto justify-end pt-4 md:pt-0 border-t md:border-t-0 border-stone-100">
                      {tour && guide && (
                        <button
                          onClick={() => setSelectedTicket({ booking: b, tour, guide })}
                          className="px-5 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold text-sm flex items-center gap-2 shadow-md transition-all cursor-pointer w-full md:w-auto justify-center"
                        >
                          <QrCode className="w-4 h-4 text-amber-400" />
                          <span>View QR Ticket</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedTicket && (
        <TicketModal
          booking={selectedTicket.booking}
          tour={selectedTicket.tour}
          guide={selectedTicket.guide}
          onClose={() => setSelectedTicket(null)}
          onViewMyBookings={() => setSelectedTicket(null)}
        />
      )}
    </div>
  );
};
