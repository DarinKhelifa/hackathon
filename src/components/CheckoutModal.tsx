import React, { useState } from 'react';
import { X, CreditCard, Lock, Sparkles, AlertCircle } from 'lucide-react';
import { Booking, Guide, Tour } from '../types';
import { createBookingRequest, payAcceptedBooking } from '../services/firebaseService';

interface CheckoutModalProps {
  mode: 'request' | 'payment';
  tour: Tour;
  guide: Guide;
  spots: number;
  booking?: Booking;
  onClose: () => void;
  onSuccess: (bookingData: { booking: Booking; tour: Tour; guide: Guide }) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ mode, tour, guide, spots, booking, onClose, onSuccess }) => {
  const [touristName, setTouristName] = useState(booking?.touristName || '');
  const [touristEmail, setTouristEmail] = useState(booking?.touristEmail || '');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const totalAmount = tour.isFree ? 0 : tour.price * spots;

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 16) val = val.slice(0, 16);
    const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 4) val = val.slice(0, 4);
    if (val.length >= 2) {
      val = val.slice(0, 2) + '/' + val.slice(2);
    }
    setCardExpiry(val);
  };

  const fillTestCard = (type: 'success' | 'decline') => {
    if (type === 'success') {
      setCardNumber('4242 4242 4242 4242');
    } else {
      setCardNumber('4000 0000 0000 0002');
    }
    setCardExpiry('12/28');
    setCardCvc('888');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'request' && (!touristName.trim() || !touristEmail.trim())) {
      setError('Please enter your full name and email address.');
      return;
    }

    if (mode === 'payment' && !tour.isFree) {
      const cleanCard = cardNumber.replace(/\s+/g, '');
      if (cleanCard.length < 16) {
        setError('Please enter a valid 16-digit card number.');
        return;
      }
      if (!cardExpiry.includes('/') || cardExpiry.length < 5) {
        setError('Please enter a valid expiry date (MM/YY).');
        return;
      }
      if (cardCvc.length < 3) {
        setError('Please enter a valid CVC code.');
        return;
      }
    }

    setIsProcessing(true);

    try {
      const result = mode === 'request'
        ? await createBookingRequest({
          tourId: tour.id,
          guideId: guide.id,
          touristName,
          touristEmail,
          spots,
        })
        : booking
          ? await payAcceptedBooking(booking.id, cardNumber)
          : (() => { throw new Error('Booking request is missing.'); })();

      setIsProcessing(false);
      onSuccess(result);

    } catch (err) {
      setIsProcessing(false);
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-200 my-8">
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
            <CreditCard className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-stone-900 font-serif">
              {mode === 'request' ? 'Request to Book' : tour.isFree ? 'Confirm Free Booking' : 'Complete Payment'}
            </h3>
            <p className="text-xs text-stone-500">
              {mode === 'request' ? `Send your request to ${guide.name}` : `Complete your booking with ${guide.name}`}
            </p>
          </div>
        </div>

        {/* Order Summary Box */}
        <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 mb-6 space-y-3">
          <div className="flex gap-3 items-center">
            <img src={tour.imageUrl} alt={tour.title} className="w-16 h-16 rounded-xl object-cover" />
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-semibold uppercase mb-1">
                {tour.city} • {tour.category}
              </span>
              <h4 className="font-bold text-stone-900 text-sm truncate">{tour.title}</h4>
              <p className="text-xs text-stone-500">
                {spots} {spots === 1 ? 'spot' : 'spots'} × {tour.isFree ? 'Free' : `$${tour.price}`}
              </p>
              <p className="text-xs text-stone-500">Guide: {guide.name}</p>
            </div>
          </div>
          <div className="pt-3 border-t border-stone-200/60 flex items-center justify-between font-bold text-stone-900">
            <span>{mode === 'request' ? 'Due after acceptance' : 'Total payable'}</span>
            <span className="text-lg text-amber-600 font-serif">
              {mode === 'request' ? (tour.isFree ? 'FREE' : `$${totalAmount}`) : (tour.isFree ? 'FREE' : `$${totalAmount}`)}
            </span>
          </div>
        </div>

        {/* Test Mode Hints */}
        {mode === 'payment' && !tour.isFree && (
          <div className="mb-6 bg-amber-50 border border-amber-200/80 rounded-2xl p-3.5 text-xs text-amber-900">
            <div className="flex items-center gap-1.5 font-semibold mb-1.5 text-amber-900">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span>Simulated Payment Test Cards</span>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillTestCard('success')}
                className="px-2.5 py-1.5 bg-white hover:bg-amber-100 border border-amber-300 rounded-lg text-amber-900 font-medium transition-colors shadow-2xs"
              >
                Fill Success Card (4242...)
              </button>
              <button
                type="button"
                onClick={() => fillTestCard('decline')}
                className="px-2.5 py-1.5 bg-white hover:bg-rose-100 border border-rose-300 rounded-lg text-rose-900 font-medium transition-colors shadow-2xs"
              >
                Fill Decline Card (4000...)
              </button>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'request' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="booking-tourist-name" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Your Full Name
              </label>
              <input
                id="booking-tourist-name"
                type="text"
                required
                value={touristName}
                onChange={(e) => setTouristName(e.target.value)}
                placeholder="Jane Doe"
                disabled={isProcessing}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
              />
            </div>
            <div>
              <label htmlFor="booking-tourist-email" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Email Address (for updates)
              </label>
              <input
                id="booking-tourist-email"
                type="email"
                required
                value={touristEmail}
                onChange={(e) => setTouristEmail(e.target.value)}
                placeholder="jane@example.com"
                disabled={isProcessing}
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm"
              />
            </div>
          </div>
          ) : (
            <div className="rounded-xl bg-stone-50 p-3 text-sm text-stone-700">
              Paying as <span className="font-semibold">{booking?.touristName}</span> ({booking?.touristEmail})
            </div>
          )}

          {mode === 'payment' && !tour.isFree && (
            <>
              <div>
                <label htmlFor="booking-card-number" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Card Number
                </label>
                <div className="relative">
                  <input
                    id="booking-card-number"
                    type="text"
                    required
                    value={cardNumber}
                    onChange={handleCardNumberChange}
                    placeholder="4242 4242 4242 4242"
                    disabled={isProcessing}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-mono"
                  />
                  <CreditCard className="w-4 h-4 text-stone-400 absolute left-3.5 top-3" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="booking-card-expiry" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Expiry Date
                  </label>
                  <input
                    id="booking-card-expiry"
                    type="text"
                    required
                    value={cardExpiry}
                    onChange={handleExpiryChange}
                    placeholder="MM/YY"
                    disabled={isProcessing}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-mono text-center"
                  />
                </div>
                <div>
                  <label htmlFor="booking-card-cvc" className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    CVC / CVV
                  </label>
                  <input
                    id="booking-card-cvc"
                    type="password"
                    maxLength={4}
                    required
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                    placeholder="123"
                    disabled={isProcessing}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-mono text-center"
                  />
                </div>
              </div>
            </>
          )}

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-3.5 px-6 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-all shadow-lg shadow-amber-600/25 flex items-center justify-center gap-2 disabled:opacity-75 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>{mode === 'request' ? 'Sending Request...' : 'Processing Payment...'}</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>
                    {mode === 'request'
                      ? 'Send Booking Request'
                      : tour.isFree
                        ? 'Confirm Free Booking'
                        : `Pay $${totalAmount} & Confirm`}
                  </span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-center text-stone-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3 text-emerald-600" />
            {mode === 'request'
              ? 'No charge or seat reservation until the guide accepts and you complete payment.'
              : 'Availability is checked when payment is completed. This is simulated payment.'}
          </p>
        </form>
      </div>
    </div>
  );
};
