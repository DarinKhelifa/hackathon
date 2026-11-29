import React, { useState } from 'react';
import { X, CreditCard, Lock, Sparkles, AlertCircle } from 'lucide-react';
import { Tour } from '../types';
import { createBooking } from '../services/firebaseService';

interface CheckoutModalProps {
  tour: Tour;
  spots: number;
  onClose: () => void;
  onSuccess: (bookingData: { booking: any; tour: Tour; guide: any }) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ tour, spots, onClose, onSuccess }) => {
  const [touristName, setTouristName] = useState('');
  const [touristEmail, setTouristEmail] = useState('');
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

    if (!touristName.trim() || !touristEmail.trim()) {
      setError('Please enter your full name and email address.');
      return;
    }

    if (!tour.isFree) {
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
      // Execute Firestore transaction booking
      const result = await createBooking({
        tourId: tour.id,
        touristName,
        touristEmail,
        spots,
        cardNumber,
        cardExpiry,
        cardCvc,
      });

      setTimeout(() => {
        setIsProcessing(false);
        onSuccess(result);
      }, 1500);

    } catch (err: any) {
      setIsProcessing(false);
      setError(err.message || 'Something went wrong. Please try again.');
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
              {tour.isFree ? 'Confirm Free Booking' : 'Secure Checkout'}
            </h3>
            <p className="text-xs text-stone-500">Firebase Firestore Atomic Transaction</p>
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
            </div>
          </div>
          <div className="pt-3 border-t border-stone-200/60 flex items-center justify-between font-bold text-stone-900">
            <span>Total Payable</span>
            <span className="text-lg text-amber-600 font-serif">
              {tour.isFree ? 'FREE' : `$${totalAmount}`}
            </span>
          </div>
        </div>

        {/* Test Mode Hints */}
        {!tour.isFree && (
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
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Your Full Name
              </label>
              <input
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                Email Address (for ticket)
              </label>
              <input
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

          {!tour.isFree && (
            <>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                  Card Number
                </label>
                <div className="relative">
                  <input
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    Expiry Date
                  </label>
                  <input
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
                  <label className="block text-xs font-semibold uppercase tracking-wider text-stone-600 mb-1">
                    CVC / CVV
                  </label>
                  <input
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
                  <span>Processing Payment...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>{tour.isFree ? 'Complete Free Booking' : `Pay $${totalAmount} & Book Now`}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-[11px] text-center text-stone-400 flex items-center justify-center gap-1">
            <Lock className="w-3 h-3 text-emerald-600" /> Firestore Atomic Transaction Protection • Instant Confirmation
          </p>
        </form>
      </div>
    </div>
  );
};
