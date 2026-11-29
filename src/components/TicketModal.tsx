import React, { useEffect } from 'react';
import { X, CheckCircle2, Calendar, MapPin, User, Ticket, Download, Compass } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { Tour, Guide, Booking } from '../types';

interface TicketModalProps {
  booking: Booking;
  tour: Tour;
  guide: Guide;
  onClose: () => void;
  onViewMyBookings: () => void;
}

export const TicketModal: React.FC<TicketModalProps> = ({ booking, tour, guide, onClose, onViewMyBookings }) => {
  useEffect(() => {
    // Fire celebratory confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 }
    });
  }, []);

  const formattedDate = new Date(tour.startAt).toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
  const startAt = new Date(tour.startAt);
  const endAt = new Date(startAt.getTime() + tour.durationMinutes * 60_000);
  const calendarUrl = new URL('https://calendar.google.com/calendar/render');
  calendarUrl.searchParams.set('action', 'TEMPLATE');
  calendarUrl.searchParams.set('text', tour.title);
  calendarUrl.searchParams.set(
    'dates',
    `${startAt.toISOString().replace(/[-:]|\.\d{3}/g, '')}/${endAt.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
  );
  calendarUrl.searchParams.set('details', `WanderLocal booking ${booking.reference}`);
  calendarUrl.searchParams.set('location', tour.meetingPoint);

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-stone-200 relative animate-in fade-in zoom-in-95 duration-300 my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-stone-400 hover:text-stone-600 p-1.5 rounded-full hover:bg-stone-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Success Header */}
        <div className="text-center pb-6 border-b border-stone-200">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h3 className="text-2xl font-bold text-stone-900 font-serif">You Are Booked!</h3>
          <p className="text-sm text-stone-600 mt-1">
            Ticket details for <span className="font-semibold text-stone-900">{booking.touristEmail}</span>
          </p>
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 bg-amber-50 border border-amber-200 text-amber-900 rounded-full text-xs font-mono font-semibold">
            <Ticket className="w-3.5 h-3.5 text-amber-600" />
            Booking Ref: {booking.reference}
          </div>
        </div>

        {/* Ticket Card Body */}
        <div className="py-6 space-y-4">
          <div className="flex gap-4 items-center">
            <img src={tour.imageUrl} alt={tour.title} className="w-20 h-20 rounded-2xl object-cover shadow-sm" />
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2 py-0.5 rounded-full bg-stone-100 text-stone-800 text-[10px] font-bold uppercase mb-1">
                {tour.city} • {tour.category}
              </span>
              <h4 className="font-bold text-stone-900 text-base font-serif leading-tight">{tour.title}</h4>
            </div>
          </div>

          <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200 space-y-3 text-sm">
            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 font-medium">Date & Time</p>
                <p className="font-semibold text-stone-900">{formattedDate} ({tour.durationMinutes} mins)</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 font-medium">Meeting Point</p>
                <p className="font-semibold text-stone-900">{tour.meetingPoint}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs text-stone-500 font-medium">Your Local Guide</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <img src={guide.avatar} alt={guide.name} className="w-6 h-6 rounded-full object-cover" />
                  <span className="font-semibold text-stone-900">{guide.name}</span>
                </div>
              </div>
            </div>
          </div>

          {/* QR Code Section */}
          <div className="flex flex-col sm:flex-row items-center gap-6 bg-amber-50/50 p-4 rounded-2xl border border-amber-200/60">
            <div className="bg-white p-3 rounded-xl shadow-xs border border-stone-200">
              <QRCodeSVG
                value={`WANDERLOCAL-TICKET-${booking.reference}-${tour.id}`}
                size={96}
                level="M"
                includeMargin={false}
              />
            </div>
            <div className="text-center sm:text-left space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-900">Digital Access Pass</p>
              <p className="text-xs text-stone-600">
                Show this QR code to your guide at the meeting point. You can also look up your booking anytime in <span className="font-semibold">My Bookings</span>.
              </p>
              <div className="pt-1 flex items-center justify-center sm:justify-start gap-3 text-xs font-semibold text-stone-900">
                <span>Spots: {booking.spots}</span>
                <span>•</span>
                <span>{booking.paymentStatus === 'free' ? 'Free Tour' : `Paid: $${booking.totalAmount}`}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <a
            href={calendarUrl.toString()}
            target="_blank"
            rel="noreferrer"
            className="flex-1 px-4 py-3 rounded-xl border border-amber-300 font-semibold text-amber-900 hover:bg-amber-50 flex items-center justify-center gap-2 transition-colors"
          >
            <Calendar className="w-4 h-4" />
            Add to Calendar
          </a>
          <button
            onClick={() => window.print()}
            className="flex-1 px-4 py-3 rounded-xl border border-stone-300 font-semibold text-stone-700 hover:bg-stone-50 flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Print / Save Ticket
          </button>
          <button
            onClick={() => {
              onClose();
              onViewMyBookings();
            }}
            className="flex-1 px-4 py-3 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold flex items-center justify-center gap-2 transition-colors shadow-md cursor-pointer"
          >
            <Compass className="w-4 h-4 text-amber-500" />
            View My Bookings
          </button>
        </div>
      </div>
    </div>
  );
};
