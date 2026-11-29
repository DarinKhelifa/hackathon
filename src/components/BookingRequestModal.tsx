import React from 'react';
import { CheckCircle2, Compass, Mail, Ticket, X } from 'lucide-react';
import { Booking, Guide, Tour } from '../types';

interface BookingRequestModalProps {
  booking: Booking;
  tour: Tour;
  guide: Guide;
  onClose: () => void;
  onViewMyBookings: () => void;
}

export const BookingRequestModal: React.FC<BookingRequestModalProps> = ({
  booking,
  tour,
  guide,
  onClose,
  onViewMyBookings,
}) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-950/70 p-4 backdrop-blur-xs">
    <div className="relative my-8 w-full max-w-md rounded-3xl border border-stone-200 bg-white p-7 text-center shadow-2xl">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close booking request confirmation"
        className="absolute right-4 top-4 rounded-full p-2 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
      >
        <X className="h-5 w-5" />
      </button>
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-2xl font-bold font-serif text-stone-900">Request sent to your guide</h2>
      <p className="mt-2 text-sm text-stone-600">
        {guide.name} will review your request for <span className="font-semibold">{tour.title}</span>.
      </p>
      <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-left">
        <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
          <Ticket className="h-4 w-4" /> Reference: {booking.reference}
        </div>
        <p className="mt-2 text-xs leading-relaxed text-amber-900">
          Your request is not confirmed, no spots are reserved, and you have not been charged. If the guide accepts, complete payment from My Bookings.
        </p>
      </div>
      <p className="mt-4 flex items-center justify-center gap-2 text-xs text-stone-500">
        <Mail className="h-4 w-4" /> We’ll email you when the guide responds.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-stone-300 px-4 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
        >
          Continue exploring
        </button>
        <button
          type="button"
          onClick={onViewMyBookings}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white hover:bg-stone-800"
        >
          <Compass className="h-4 w-4 text-amber-400" /> My Bookings
        </button>
      </div>
    </div>
  </div>
);
