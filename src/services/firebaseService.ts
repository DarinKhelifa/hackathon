import { initializeApp } from 'firebase/app';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Booking, Guide, Tour } from '../types';
import { recordRecommendationSignal } from './recommendationService';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const ADMIN_TOKEN_KEY = 'wanderlocal_admin_token';

async function adminRequest<T>(url: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Content-Type', 'application/json');
  const token = localStorage.getItem(ADMIN_TOKEN_KEY);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(url, { ...init, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401) localStorage.removeItem(ADMIN_TOKEN_KEY);
    throw new Error(data.error || `Request failed (${response.status})`);
  }
  return data as T;
}

export async function seedFirestoreIfNeeded(): Promise<void> {
  try {
    const [guidesSnap, toursSnap, bookingsSnap] = await Promise.all([
      getDocs(collection(db, 'guides')),
      getDocs(collection(db, 'tours')),
      getDocs(collection(db, 'bookings')),
    ]);
    if (!guidesSnap.empty && !toursSnap.empty && !bookingsSnap.empty) return;

    const response = await fetch('/api/seed-data');
    if (!response.ok) throw new Error(`Failed to load starter data (${response.status})`);
    const { guides, tours, bookings } = await response.json() as {
      guides: Guide[];
      tours: Tour[];
      bookings: Booking[];
    };
    if (guidesSnap.empty) {
      await Promise.all(guides.map(guide => setDoc(doc(db, 'guides', guide.id), guide)));
    }
    if (toursSnap.empty) {
      await Promise.all(tours.map(tour => setDoc(doc(db, 'tours', tour.id), tour)));
    }
    if (bookingsSnap.empty) {
      await Promise.all(bookings.map(booking => setDoc(doc(db, 'bookings', booking.id), booking)));
    }
  } catch (error) {
    console.error('Error seeding Firestore:', error);
    throw error;
  }
}

export async function getTours(filters?: { city?: string; category?: string; search?: string; status?: string }): Promise<Tour[]> {
  const toursSnap = await getDocs(collection(db, 'tours'));
  let list = toursSnap.docs.map(item => ({ id: item.id, ...item.data() } as Tour));
  const guidesSnap = await getDocs(collection(db, 'guides'));
  const guides = new Map<string, Guide>();
  guidesSnap.docs.forEach(item => guides.set(item.id, { id: item.id, ...item.data() } as Guide));

  if (filters?.status) {
    list = list.filter(tour => tour.status === filters.status);
  } else {
    list = list.filter(tour => tour.status === 'approved' && guides.get(tour.guideId)?.status === 'active');
  }
  if (filters?.city && filters.city !== 'All') {
    list = list.filter(tour => tour.city.toLowerCase() === filters.city!.toLowerCase());
  }
  if (filters?.category && filters.category !== 'All') {
    list = list.filter(tour => tour.category.toLowerCase() === filters.category!.toLowerCase());
  }
  if (filters?.search) {
    const text = filters.search.toLowerCase();
    list = list.filter(tour =>
      tour.title.toLowerCase().includes(text) ||
      tour.city.toLowerCase().includes(text) ||
      tour.meetingPoint.toLowerCase().includes(text),
    );
  }
  return list.map(tour => ({ ...tour, guide: guides.get(tour.guideId) }));
}

export async function getTourById(id: string): Promise<(Tour & { guide?: Guide }) | null> {
  const tourDoc = await getDoc(doc(db, 'tours', id));
  if (!tourDoc.exists()) return null;
  const tour = { id: tourDoc.id, ...tourDoc.data() } as Tour;
  const guideDoc = await getDoc(doc(db, 'guides', tour.guideId));
  const guide = guideDoc.exists() ? ({ id: guideDoc.id, ...guideDoc.data() } as Guide) : undefined;
  return { ...tour, guide };
}

export async function createTour(payload: Omit<Tour, 'id' | 'spotsBooked' | 'status' | 'createdAt'>): Promise<Tour> {
  const id = `t_${Math.random().toString(36).substring(2, 9)}`;
  const eligibleGuideIds = [...new Set([payload.guideId, ...(payload.eligibleGuideIds || [])])];
  const tour: Tour = { ...payload, eligibleGuideIds, id, spotsBooked: 0, status: 'pending', createdAt: new Date().toISOString() };
  await setDoc(doc(db, 'tours', id), tour);
  return tour;
}

export async function updateTour(id: string, updates: Partial<Tour>): Promise<void> {
  await updateDoc(doc(db, 'tours', id), updates);
}

export async function deleteTour(id: string): Promise<void> {
  await deleteDoc(doc(db, 'tours', id));
}

export async function getGuides(): Promise<Guide[]> {
  const snapshot = await getDocs(collection(db, 'guides'));
  return snapshot.docs.map(item => ({ id: item.id, ...item.data() } as Guide));
}

export async function getEligibleGuidesForTour(tour: Tour): Promise<Guide[]> {
  const eligibleGuideIds = new Set(tour.eligibleGuideIds?.length ? tour.eligibleGuideIds : [tour.guideId]);
  eligibleGuideIds.add(tour.guideId);
  return (await getGuides()).filter(guide => guide.status === 'active' && eligibleGuideIds.has(guide.id));
}

export async function loginGuide(email: string, name?: string): Promise<Guide> {
  const normalizedEmail = email.toLowerCase();
  const snapshot = await getDocs(query(collection(db, 'guides'), where('email', '==', normalizedEmail)));
  if (!snapshot.empty) {
    const guideDoc = snapshot.docs[0];
    return { id: guideDoc.id, ...guideDoc.data() } as Guide;
  }

  const id = `g_${Math.random().toString(36).substring(2, 9)}`;
  const guide: Guide = {
    id,
    name: name || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    bio: 'Local guide passionate about sharing hidden spots.',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'guides', id), guide);
  return guide;
}

export async function getGuideToursAndBookings(guideId: string): Promise<{ tours: Tour[]; bookings: Booking[] }> {
  const [toursSnap, assignedBookingsSnap, guidesSnap] = await Promise.all([
    getDocs(query(collection(db, 'tours'), where('guideId', '==', guideId))),
    getDocs(query(collection(db, 'bookings'), where('guideId', '==', guideId))),
    getDocs(collection(db, 'guides')),
  ]);
  const tours = toursSnap.docs.map(item => ({ id: item.id, ...item.data() } as Tour));
  const tourIds = tours.map(tour => tour.id);
  const ownedTourBookingSnapshots = await Promise.all(
    Array.from({ length: Math.ceil(tourIds.length / 30) }, (_, index) =>
      getDocs(query(
        collection(db, 'bookings'),
        where('tourId', 'in', tourIds.slice(index * 30, (index + 1) * 30)),
      )),
    ),
  );
  const bookingDocs = new Map([
    ...assignedBookingsSnap.docs.map(item => [item.id, item] as const),
    ...ownedTourBookingSnapshots.flatMap(snapshot => snapshot.docs.map(item => [item.id, item] as const)),
  ]);
  const guideMap = new Map(guidesSnap.docs.map(item => [item.id, { id: item.id, ...item.data() } as Guide]));
  const tourMap = new Map(tours.map(tour => [tour.id, tour]));
  const bookings = await Promise.all([...bookingDocs.values()].map(async item => {
    const booking = { id: item.id, ...item.data() } as Booking;
    const tour = tourMap.get(booking.tourId) || await getTourById(booking.tourId) || undefined;
    return { ...booking, tour, guide: guideMap.get(booking.guideId) };
  }));
  return {
    tours,
    bookings,
  };
}

export async function createBookingRequest(params: {
  tourId: string;
  guideId: string;
  touristName: string;
  touristEmail: string;
  spots: number;
}): Promise<{ booking: Booking; tour: Tour; guide: Guide }> {
  const { tourId, guideId, touristName, touristEmail, spots } = params;
  const requestedSpots = Number(spots);
  if (!Number.isInteger(requestedSpots) || requestedSpots < 1) throw new Error('Choose a valid number of spots.');
  if (!touristName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(touristEmail.trim())) {
    throw new Error('Enter your name and a valid email address.');
  }

  const bookingResult: { booking?: Booking; tour?: Tour; guide?: Guide } = {};
  const tourRef = doc(db, 'tours', tourId);

  await runTransaction(db, async transaction => {
    const tourDoc = await transaction.get(tourRef);
    if (!tourDoc.exists()) throw new Error('Tour not found');
    const tourData = { id: tourDoc.id, ...tourDoc.data() } as Tour;
    const eligibleGuideIds = tourData.eligibleGuideIds?.length ? tourData.eligibleGuideIds : [tourData.guideId];
    if (!eligibleGuideIds.includes(guideId) && guideId !== tourData.guideId) {
      throw new Error('The selected guide is not available for this tour.');
    }
    const guideRef = doc(db, 'guides', guideId);
    const guideDoc = await transaction.get(guideRef);
    if (!guideDoc.exists() || guideDoc.data().status !== 'active' || tourData.status !== 'approved') {
      throw new Error('This tour is not available for booking');
    }
    const guideData = { id: guideDoc.id, ...guideDoc.data() } as Guide;
    if (tourData.spotsBooked + requestedSpots > tourData.maxGroupSize) {
      throw new Error(`Not enough spots remaining. Only ${tourData.maxGroupSize - tourData.spotsBooked} spots left.`);
    }

    const totalAmount = tourData.isFree ? 0 : tourData.price * requestedSpots;
    const bookingId = `b_${Math.random().toString(36).substring(2, 9)}`;
    const newBooking: Booking = {
      id: bookingId,
      reference: `WL-${Math.floor(100000 + Math.random() * 900000)}`,
      tourId,
      guideId,
      touristName,
      touristEmail,
      spots: requestedSpots,
      totalAmount,
      paymentStatus: 'unpaid',
      requestStatus: 'pending',
      transactionId: '',
      cardLast4: '',
      createdAt: new Date().toISOString(),
    };
    transaction.set(doc(db, 'bookings', bookingId), newBooking);
    bookingResult.booking = newBooking;
    bookingResult.tour = tourData;
    bookingResult.guide = guideData;
  });

  const { booking, tour, guide } = bookingResult;
  if (!booking || !tour || !guide) throw new Error('Booking request could not be created.');
  try {
    const response = await fetch('/api/notifications/booking-request', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking, tour, guide }),
    });
    if (!response.ok) throw new Error(`Booking request email failed (${response.status}): ${await response.text()}`);
  } catch (error) {
    console.error(`Booking request ${booking.reference} was saved, but request emails failed:`, error);
  }
  return { booking, tour, guide };
}

export async function updateBookingRequestStatus(
  bookingId: string,
  guideId: string,
  status: 'accepted' | 'declined',
): Promise<void> {
  const bookingRef = doc(db, 'bookings', bookingId);
  const result: { booking?: Booking; tour?: Tour; guide?: Guide } = {};
  await runTransaction(db, async transaction => {
    const bookingDoc = await transaction.get(bookingRef);
    if (!bookingDoc.exists()) throw new Error('Booking request not found.');
    const booking = { id: bookingDoc.id, ...bookingDoc.data() } as Booking;
    if (booking.guideId !== guideId) throw new Error('This request is assigned to another guide.');
    if (booking.requestStatus !== 'pending') throw new Error('This request has already been answered.');

    const tourRef = doc(db, 'tours', booking.tourId);
    const guideRef = doc(db, 'guides', guideId);
    const [tourDoc, guideDoc] = await Promise.all([transaction.get(tourRef), transaction.get(guideRef)]);
    if (!tourDoc.exists() || !guideDoc.exists() || guideDoc.data().status !== 'active') {
      throw new Error('The tour or assigned guide is no longer available.');
    }
    const tour = { id: tourDoc.id, ...tourDoc.data() } as Tour;
    const guide = { id: guideDoc.id, ...guideDoc.data() } as Guide;
    const eligibleGuideIds = tour.eligibleGuideIds?.length ? tour.eligibleGuideIds : [tour.guideId];
    if (!eligibleGuideIds.includes(guideId) && guideId !== tour.guideId) {
      throw new Error('This guide is no longer eligible for the tour.');
    }
    if (status === 'accepted' && tour.spotsBooked + booking.spots > tour.maxGroupSize) {
      throw new Error('There are no longer enough spots available for this request.');
    }

    const updatedBooking = { ...booking, requestStatus: status, respondedAt: new Date().toISOString() };
    transaction.update(bookingRef, { requestStatus: status, respondedAt: updatedBooking.respondedAt });
    result.booking = updatedBooking;
    result.tour = tour;
    result.guide = guide;
  });

  const { booking, tour, guide } = result;
  if (!booking || !tour || !guide) throw new Error('Booking request could not be updated.');
  try {
    const response = await fetch('/api/notifications/booking-status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking, tour, guide, status }),
    });
    if (!response.ok) throw new Error(`Booking status email failed (${response.status}): ${await response.text()}`);
  } catch (error) {
    console.error(`Booking request ${booking.reference} was updated, but the traveler email failed:`, error);
  }
}

export async function payAcceptedBooking(
  bookingId: string,
  cardNumber?: string,
): Promise<{ booking: Booking; tour: Tour; guide: Guide }> {
  const bookingRef = doc(db, 'bookings', bookingId);
  const bookingResult: { booking?: Booking; tour?: Tour; guide?: Guide } = {};

  await runTransaction(db, async transaction => {
    const bookingDoc = await transaction.get(bookingRef);
    if (!bookingDoc.exists()) throw new Error('Booking request not found.');
    const bookingData = { id: bookingDoc.id, ...bookingDoc.data() } as Booking;
    if (bookingData.requestStatus !== 'accepted' || bookingData.paymentStatus !== 'unpaid') {
      throw new Error('This request is not ready for payment.');
    }

    const tourRef = doc(db, 'tours', bookingData.tourId);
    const guideRef = doc(db, 'guides', bookingData.guideId);
    const [tourDoc, guideDoc] = await Promise.all([transaction.get(tourRef), transaction.get(guideRef)]);
    if (!tourDoc.exists() || !guideDoc.exists() || guideDoc.data().status !== 'active') {
      throw new Error('The tour or selected guide is no longer available.');
    }
    const tour = { id: tourDoc.id, ...tourDoc.data() } as Tour;
    const guide = { id: guideDoc.id, ...guideDoc.data() } as Guide;
    if (tour.status !== 'approved') throw new Error('This tour is no longer available.');
    const eligibleGuideIds = tour.eligibleGuideIds?.length ? tour.eligibleGuideIds : [tour.guideId];
    if (!eligibleGuideIds.includes(bookingData.guideId) && bookingData.guideId !== tour.guideId) {
      throw new Error('The selected guide is no longer eligible for the tour.');
    }
    if (tour.spotsBooked + bookingData.spots > tour.maxGroupSize) {
      throw new Error(`Not enough spots remain. Only ${tour.maxGroupSize - tour.spotsBooked} spots left.`);
    }

    let paymentStatus: Booking['paymentStatus'] = 'free';
    let transactionId = `FREE-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    let cardLast4 = '';
    const totalAmount = tour.isFree ? 0 : tour.price * bookingData.spots;
    if (!tour.isFree) {
      const cleanCard = (cardNumber || '').replace(/\s+/g, '');
      if (!/^\d{16}$/.test(cleanCard)) {
        throw new Error('Enter a valid 16-digit card number.');
      }
      if (cleanCard === '4000000000000002') {
        throw new Error('Payment declined by bank. Insufficient funds or restricted card.');
      }
      cardLast4 = cleanCard.slice(-4) || '4242';
      transactionId = `TXN-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      paymentStatus = 'paid';
    }

    const confirmedBooking: Booking = {
      ...bookingData,
      requestStatus: 'confirmed',
      paymentStatus,
      totalAmount,
      transactionId,
      cardLast4,
      confirmedAt: new Date().toISOString(),
    };
    transaction.update(bookingRef, {
      requestStatus: confirmedBooking.requestStatus,
      paymentStatus: confirmedBooking.paymentStatus,
      totalAmount: confirmedBooking.totalAmount,
      transactionId: confirmedBooking.transactionId,
      cardLast4: confirmedBooking.cardLast4,
      confirmedAt: confirmedBooking.confirmedAt,
    });
    transaction.update(tourRef, { spotsBooked: tour.spotsBooked + bookingData.spots });
    bookingResult.booking = confirmedBooking;
    bookingResult.tour = { ...tour, spotsBooked: tour.spotsBooked + bookingData.spots };
    bookingResult.guide = guide;
  });

  const { booking, tour, guide } = bookingResult;
  if (!booking || !tour || !guide) throw new Error('Booking payment could not be completed.');
  recordRecommendationSignal('booked', tour.id);
  try {
    const response = await fetch('/api/notifications/booking', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ booking, tour, guide }),
    });
    if (!response.ok) throw new Error(`Booking confirmation email failed (${response.status}): ${await response.text()}`);
  } catch (error) {
    console.error(`Booking ${booking.reference} was confirmed, but confirmation emails failed:`, error);
  }
  return { booking, tour, guide };
}

export async function lookupBookings(email?: string, reference?: string): Promise<Array<Booking & { tour?: Tour; guide?: Guide }>> {
  const [bookingsSnap, toursSnap, guidesSnap] = await Promise.all([
    getDocs(collection(db, 'bookings')),
    getDocs(collection(db, 'tours')),
    getDocs(collection(db, 'guides')),
  ]);
  let list = bookingsSnap.docs.map(item => ({ id: item.id, ...item.data() } as Booking));
  if (email) list = list.filter(booking => booking.touristEmail.toLowerCase() === email.toLowerCase());
  if (reference) list = list.filter(booking => booking.reference.toLowerCase() === reference.toLowerCase());
  const tours = new Map<string, Tour>();
  const guides = new Map<string, Guide>();
  toursSnap.docs.forEach(item => tours.set(item.id, { id: item.id, ...item.data() } as Tour));
  guidesSnap.docs.forEach(item => guides.set(item.id, { id: item.id, ...item.data() } as Guide));
  return list.map(booking => ({
    ...booking,
    tour: tours.get(booking.tourId),
    guide: guides.get(booking.guideId),
  }));
}

export function subscribeLiveBookings(callback: (bookings: Booking[]) => void): () => void {
  return onSnapshot(
    query(collection(db, 'bookings'), orderBy('createdAt', 'desc')),
    snapshot => callback(snapshot.docs.map(item => ({ id: item.id, ...item.data() } as Booking))),
    error => console.error('Error in live bookings snapshot:', error),
  );
}

export async function getAdminStats() {
  const [toursSnap, guidesSnap, bookingsSnap] = await Promise.all([
    getDocs(collection(db, 'tours')),
    getDocs(collection(db, 'guides')),
    getDocs(collection(db, 'bookings')),
  ]);
  const tours = toursSnap.docs.map(item => ({ id: item.id, ...item.data() } as Tour));
  const guides = guidesSnap.docs.map(item => item.data() as Guide);
  const bookings = bookingsSnap.docs.map(item => item.data() as Booking);
  const cityBreakdown: Record<string, number> = {};
  bookings.forEach(booking => {
    const bookingTour = tours.find(item => item.id === booking.tourId);
    if (bookingTour) cityBreakdown[bookingTour.city] = (cityBreakdown[bookingTour.city] || 0) + booking.spots;
  });
  return {
    totalTours: tours.length,
    activeGuides: guides.filter(item => item.status === 'active').length,
    totalBookings: bookings.length,
    totalRevenue: bookings.reduce((sum, item) => sum + (item.paymentStatus === 'paid' ? item.totalAmount : 0), 0),
    todaysBookings: bookings.filter(item => new Date(item.createdAt).toDateString() === new Date().toDateString()).length,
    cityBreakdown,
  };
}

export async function getAdminTours(): Promise<Array<Tour & { guide?: Guide }>> {
  const [toursSnap, guidesSnap] = await Promise.all([
    getDocs(collection(db, 'tours')),
    getDocs(collection(db, 'guides')),
  ]);
  const guides = new Map<string, Guide>();
  guidesSnap.docs.forEach(item => guides.set(item.id, { id: item.id, ...item.data() } as Guide));
  return toursSnap.docs.map(item => {
    const tour = { id: item.id, ...item.data() } as Tour;
    return { ...tour, guide: guides.get(tour.guideId) };
  });
}

export async function getAdminGuides(): Promise<Array<Guide & { toursCount?: number }>> {
  const [guidesSnap, toursSnap] = await Promise.all([
    getDocs(collection(db, 'guides')),
    getDocs(collection(db, 'tours')),
  ]);
  const tours = toursSnap.docs.map(item => item.data() as Tour);
  return guidesSnap.docs.map(item => {
    const guide = { id: item.id, ...item.data() } as Guide;
    return { ...guide, toursCount: tours.filter(tour => tour.guideId === guide.id).length };
  });
}

export async function adminLogin(email: string, password: string): Promise<{ success: boolean; token: string }> {
  return adminRequest('/api/admin/login', { method: 'POST', body: JSON.stringify({ email, password }) });
}

export async function validateAdminSession(): Promise<void> {
  await adminRequest('/api/admin/stats');
}

export async function adminLogout(): Promise<void> {
  try {
    await adminRequest('/api/admin/logout', { method: 'POST' });
  } finally {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

export async function adminUpdateTourStatus(tourId: string, status: 'approved' | 'suspended'): Promise<void> {
  const tour = await getTourById(tourId);
  if (!tour) throw new Error('Tour not found');
  await updateDoc(doc(db, 'tours', tourId), { status });
  if (tour.guide) {
    try {
      await adminRequest('/api/admin/tour-status-notification', {
        method: 'POST',
        body: JSON.stringify({ tour, guide: tour.guide, status }),
      });
    } catch (error) {
      console.error(`Tour ${tourId} status changed, but guide email notification failed:`, error);
    }
  }
}

export async function adminUpdateGuideStatus(guideId: string, status: 'active' | 'suspended'): Promise<void> {
  await updateDoc(doc(db, 'guides', guideId), { status });
}
