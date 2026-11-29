import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDocs, 
  getDoc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  runTransaction,
  serverTimestamp 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { Guide, Tour, Booking } from '../types';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// Initial seed data templates
const INITIAL_GUIDES: Guide[] = [
  {
    id: 'g1',
    name: 'Elena Rostova',
    email: 'elena@wanderlocal.com',
    bio: 'Art historian and passionate Parisian local with 10+ years showing travelers the secret passages of Montmartre and Le Marais.',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    status: 'active',
    createdAt: new Date(Date.now() - 30 * 86400000).toISOString(),
  },
  {
    id: 'g2',
    name: 'Kenji Sato',
    email: 'kenji@wanderlocal.com',
    bio: 'Culinary expert and neighborhood historian in Tokyo. I love taking foodies off the tourist track into authentic hidden izakayas.',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80',
    status: 'active',
    createdAt: new Date(Date.now() - 25 * 86400000).toISOString(),
  },
  {
    id: 'g3',
    name: 'Sofia Morales',
    email: 'sofia@wanderlocal.com',
    bio: 'Architectural designer and Barcelona native. Let us explore Gaudi masterpieces and neighborhood tapas bars together!',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
    status: 'active',
    createdAt: new Date(Date.now() - 15 * 86400000).toISOString(),
  },
];

const INITIAL_TOURS: Tour[] = [
  {
    id: 't1',
    guideId: 'g1',
    title: 'Secret Passages & Artisans of Montmartre',
    city: 'Paris',
    meetingPoint: 'Metro Abbesses (In front of the Guimard entrance)',
    startAt: new Date(Date.now() + 2 * 86400000).toISOString(),
    durationMinutes: 150,
    maxGroupSize: 10,
    spotsBooked: 4,
    itinerary: [
      { time: '10:00 AM', title: 'Meeting & Intro', description: 'Meet at Abbesses station and discuss the Bohemian history of Montmartre.' },
      { time: '10:30 AM', title: 'Secret Vineyards', description: 'Visit the hidden vineyard of Montmartre tucked away from crowds.' },
      { time: '11:15 AM', title: 'Artisan Workshop', description: 'Stop by a traditional painter studio and local pastry shop.' },
      { time: '12:00 PM', title: 'Panoramic View', description: 'Finish at the steps of Sacré-Cœur with breathtaking views over Paris.' }
    ],
    price: 35,
    isFree: false,
    category: 'Culture',
    imageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(),
  },
  {
    id: 't2',
    guideId: 'g2',
    title: 'Hidden Izakayas & Alleyway Food Crawl',
    city: 'Tokyo',
    meetingPoint: 'Shinjuku Station East Exit Statue',
    startAt: new Date(Date.now() + 3 * 86400000).toISOString(),
    durationMinutes: 180,
    maxGroupSize: 8,
    spotsBooked: 6,
    itinerary: [
      { time: '6:00 PM', title: 'Omoide Yokocho', description: 'Wander through smoke-filled yakitori alleys.' },
      { time: '7:00 PM', title: 'Golden Gai Exploration', description: 'Navigate six narrow alleys packed with over 200 tiny bars.' },
      { time: '8:00 PM', title: 'Secret Ramen Spot', description: 'Enjoy artisanal ramen in a hidden basement stall.' }
    ],
    price: 65,
    isFree: false,
    category: 'Food',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 8 * 86400000).toISOString(),
  },
  {
    id: 't3',
    guideId: 'g3',
    title: 'Gothic Quarter Walking & Tapas Tour',
    city: 'Barcelona',
    meetingPoint: 'Plaza de Catalunya (Central Fountain)',
    startAt: new Date(Date.now() + 1 * 86400000).toISOString(),
    durationMinutes: 120,
    maxGroupSize: 12,
    spotsBooked: 10,
    itinerary: [
      { time: '4:00 PM', title: 'Roman Walls', description: 'Discover 2,000-year-old Roman history beneath medieval streets.' },
      { time: '4:45 PM', title: 'Hidden Plazas', description: 'Visit Plaça del Rei and romantic hidden courtyards.' },
      { time: '5:30 PM', title: 'Vermut & Tapas', description: 'Sip artisan vermouth with local cheeses and jamón.' }
    ],
    price: 0,
    isFree: true,
    category: 'Free',
    imageUrl: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  },
  {
    id: 't4',
    guideId: 'g1',
    title: 'Le Marais Historic Architecture & Jewish Quarter',
    city: 'Paris',
    meetingPoint: 'Hotel de Ville Main Steps',
    startAt: new Date(Date.now() + 4 * 86400000).toISOString(),
    durationMinutes: 120,
    maxGroupSize: 12,
    spotsBooked: 2,
    itinerary: [
      { time: '2:00 PM', title: 'Medieval Mansions', description: 'Explore aristocratic 17th-century private mansions (hôtels particuliers).' },
      { time: '2:45 PM', title: 'Place des Vosges', description: 'Stroll through Paris oldest planned square.' },
      { time: '3:30 PM', title: 'Culinary Heritage', description: 'Taste traditional falafel and pastries in rue des Rosiers.' }
    ],
    price: 30,
    isFree: false,
    category: 'History',
    imageUrl: 'https://images.unsplash.com/photo-1549144511-f099e773c147?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 6 * 86400000).toISOString(),
  },
  {
    id: 't5',
    guideId: 'g2',
    title: 'Old Kyoto Bamboo Groves & Zen Temples',
    city: 'Kyoto',
    meetingPoint: 'Arashiyama Station Main Exit',
    startAt: new Date(Date.now() + 5 * 86400000).toISOString(),
    durationMinutes: 180,
    maxGroupSize: 10,
    spotsBooked: 3,
    itinerary: [
      { time: '9:00 AM', title: 'Bamboo Whisper', description: 'Early morning walk through Arashiyama bamboo stalks.' },
      { time: '10:00 AM', title: 'Tenryu-ji Temple', description: 'Experience Zen garden landscape design.' },
      { time: '11:15 AM', title: 'Togetsukyo Bridge', description: 'Scenic river views and green tea tasting.' }
    ],
    price: 45,
    isFree: false,
    category: 'Nature',
    imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    id: 't6',
    guideId: 'g3',
    title: 'Modernism & Gaudí Bike Adventure',
    city: 'Barcelona',
    meetingPoint: 'Casa Batlló Corner (Passeig de Gràcia)',
    startAt: new Date(Date.now() + 6 * 86400000).toISOString(),
    durationMinutes: 180,
    maxGroupSize: 8,
    spotsBooked: 1,
    itinerary: [
      { time: '10:00 AM', title: 'Bike Fitting', description: 'Get equipped with city bikes and safety briefing.' },
      { time: '10:30 AM', title: 'Passeig de Gràcia', description: 'Admire Casa Milà and Casa Batlló facades.' },
      { time: '11:30 AM', title: 'Sagrada Família', description: 'Architectural breakdown of Gaudí masterpiece.' },
      { time: '12:30 PM', title: 'Beachside Finish', description: 'Ride down to Barceloneta beach for fresh orange juice.' }
    ],
    price: 50,
    isFree: false,
    category: 'Adventure',
    imageUrl: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 4 * 86400000).toISOString(),
  },
  {
    id: 't7',
    guideId: 'g1',
    title: 'Free Intro to Parisian Cafes & Literature',
    city: 'Paris',
    meetingPoint: 'Café de Flore Terrace',
    startAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    durationMinutes: 90,
    maxGroupSize: 15,
    spotsBooked: 12,
    itinerary: [
      { time: '3:00 PM', title: 'Literary Legends', description: 'Discuss Hemingway, Sartre, and Simone de Beauvoir.' },
      { time: '3:45 PM', title: 'Saint-Germain Stroll', description: 'Explore historic publishing houses and bohemian corners.' }
    ],
    price: 0,
    isFree: true,
    category: 'Free',
    imageUrl: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?w=800&auto=format&fit=crop&q=80',
    status: 'approved',
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(),
  },
  {
    id: 't8',
    guideId: 'g2',
    title: 'Tokyo Street Photography & Neon Nights',
    city: 'Tokyo',
    meetingPoint: 'Shibuya Crossing Hachiko Statue',
    startAt: new Date(Date.now() + 8 * 86400000).toISOString(),
    durationMinutes: 150,
    maxGroupSize: 8,
    spotsBooked: 5,
    itinerary: [
      { time: '7:00 PM', title: 'Shibuya Scramble', description: 'Master night street photography in the world busiest crossing.' },
      { time: '8:00 PM', title: 'Backstreet Neon', description: 'Discover cyberpunk alleys and vending machine art.' }
    ],
    price: 55,
    isFree: false,
    category: 'Adventure',
    imageUrl: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?w=800&auto=format&fit=crop&q=80',
    status: 'pending',
    createdAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  }
];

const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'b1',
    reference: 'WL-784920',
    tourId: 't1',
    guideId: 'g1',
    touristName: 'Alice Vance',
    touristEmail: 'alice@example.com',
    spots: 2,
    totalAmount: 70,
    paymentStatus: 'paid',
    transactionId: 'TXN-938201',
    cardLast4: '4242',
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
  {
    id: 'b2',
    reference: 'WL-392019',
    tourId: 't3',
    guideId: 'g3',
    touristName: 'Marcus Brody',
    touristEmail: 'marcus@example.com',
    spots: 3,
    totalAmount: 0,
    paymentStatus: 'free',
    transactionId: 'FREE-839201',
    cardLast4: '',
    createdAt: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: 'b3',
    reference: 'WL-102938',
    tourId: 't2',
    guideId: 'g2',
    touristName: 'Chloe Zhao',
    touristEmail: 'chloe@example.com',
    spots: 2,
    totalAmount: 130,
    paymentStatus: 'paid',
    transactionId: 'TXN-492018',
    cardLast4: '4242',
    createdAt: new Date(Date.now() - 12 * 3600000).toISOString(),
  }
];

// Seed script that runs only if collections are empty
export async function seedFirestoreIfNeeded() {
  try {
    const guidesSnap = await getDocs(collection(db, 'guides'));
    if (guidesSnap.empty) {
      console.log('Seeding guides collection...');
      for (const g of INITIAL_GUIDES) {
        await setDoc(doc(db, 'guides', g.id), g);
      }
    }

    const toursSnap = await getDocs(collection(db, 'tours'));
    if (toursSnap.empty) {
      console.log('Seeding tours collection...');
      for (const t of INITIAL_TOURS) {
        await setDoc(doc(db, 'tours', t.id), t);
      }
    }

    const bookingsSnap = await getDocs(collection(db, 'bookings'));
    if (bookingsSnap.empty) {
      console.log('Seeding bookings collection...');
      for (const b of INITIAL_BOOKINGS) {
        await setDoc(doc(db, 'bookings', b.id), b);
      }
    }
  } catch (err) {
    console.error('Error seeding Firestore:', err);
  }
}

// Data service methods
export async function getTours(filters?: { city?: string; category?: string; search?: string; status?: string }) {
  const toursRef = collection(db, 'tours');
  const snap = await getDocs(toursRef);
  let list: Tour[] = snap.docs.map(d => ({ id: d.id, ...d.data() } as Tour));

  // Fetch guides for lookup
  const guidesSnap = await getDocs(collection(db, 'guides'));
  const guidesMap = new Map<string, Guide>();
  guidesSnap.docs.forEach(d => guidesMap.set(d.id, { id: d.id, ...d.data() } as Guide));

  // Filter status
  if (filters?.status) {
    list = list.filter(t => t.status === filters.status);
  } else {
    // Public: approved tours and active guides only
    list = list.filter(t => {
      if (t.status !== 'approved') return false;
      const guide = guidesMap.get(t.guideId);
      return guide && guide.status === 'active';
    });
  }

  if (filters?.city && filters.city !== 'All') {
    list = list.filter(t => t.city.toLowerCase() === filters.city!.toLowerCase());
  }

  if (filters?.category && filters.category !== 'All') {
    list = list.filter(t => t.category.toLowerCase() === filters.category!.toLowerCase());
  }

  if (filters?.search) {
    const q = filters.search.toLowerCase();
    list = list.filter(t => 
      t.title.toLowerCase().includes(q) || 
      t.city.toLowerCase().includes(q) ||
      t.meetingPoint.toLowerCase().includes(q)
    );
  }

  return list.map(t => ({
    ...t,
    guide: guidesMap.get(t.guideId) || undefined
  }));
}

export async function getTourById(id: string) {
  const docRef = doc(db, 'tours', id);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  const tour = { id: snap.id, ...snap.data() } as Tour;

  const guideDoc = await getDoc(doc(db, 'guides', tour.guideId));
  const guide = guideDoc.exists() ? ({ id: guideDoc.id, ...guideDoc.data() } as Guide) : undefined;

  return { ...tour, guide };
}

export async function createTour(payload: Omit<Tour, 'id' | 'spotsBooked' | 'status' | 'createdAt'>) {
  const id = 't_' + Math.random().toString(36).substring(2, 9);
  const newTour: Tour = {
    ...payload,
    id,
    spotsBooked: 0,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'tours', id), newTour);
  return newTour;
}

export async function updateTour(id: string, updates: Partial<Tour>) {
  const ref = doc(db, 'tours', id);
  await updateDoc(ref, updates as any);
}

export async function deleteTour(id: string) {
  await deleteDoc(doc(db, 'tours', id));
}

// Guides
export async function getGuides() {
  const snap = await getDocs(collection(db, 'guides'));
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Guide));
}

export async function loginGuide(email: string, name?: string) {
  const q = query(collection(db, 'guides'), where('email', '==', email.toLowerCase()));
  const snap = await getDocs(q);
  if (!snap.empty) {
    const d = snap.docs[0];
    return { id: d.id, ...d.data() } as Guide;
  }
  // Auto register
  const id = 'g_' + Math.random().toString(36).substring(2, 9);
  const newGuide: Guide = {
    id,
    name: name || email.split('@')[0],
    email: email.toLowerCase(),
    bio: 'Local guide passionate about sharing hidden spots.',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
    status: 'active',
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'guides', id), newGuide);
  return newGuide;
}

export async function getGuideToursAndBookings(guideId: string) {
  const toursSnap = await getDocs(query(collection(db, 'tours'), where('guideId', '==', guideId)));
  const tours = toursSnap.docs.map(d => ({ id: d.id, ...d.data() } as Tour));

  const bookingsSnap = await getDocs(query(collection(db, 'bookings'), where('guideId', '==', guideId)));
  const bookings = bookingsSnap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));

  return { tours, bookings };
}

// Bookings with Firestore Transaction ensuring spotsBooked <= maxGroupSize
export async function createBooking(params: {
  tourId: string;
  touristName: string;
  touristEmail: string;
  spots: number;
  cardNumber?: string;
  cardExpiry?: string;
  cardCvc?: string;
}) {
  const { tourId, touristName, touristEmail, spots, cardNumber } = params;
  const requestedSpots = Number(spots);

  const tourRef = doc(db, 'tours', tourId);

  let bookingResult: Booking | null = null;
  let tourResult: Tour | null = null;
  let guideResult: Guide | null = null;

  await runTransaction(db, async (transaction) => {
    const tourDoc = await transaction.get(tourRef);
    if (!tourDoc.exists()) {
      throw new Error('Tour not found');
    }

    const tourData = { id: tourDoc.id, ...tourDoc.data() } as Tour;

    if (tourData.spotsBooked + requestedSpots > tourData.maxGroupSize) {
      throw new Error(`Not enough spots remaining. Only ${tourData.maxGroupSize - tourData.spotsBooked} spots left.`);
    }

    let paymentStatus: 'paid' | 'free' | 'failed' = 'free';
    let transactionId = 'FREE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    let cardLast4 = '';
    let totalAmount = 0;

    if (!tourData.isFree) {
      totalAmount = tourData.price * requestedSpots;
      const cleanCard = (cardNumber || '').replace(/\s+/g, '');
      if (cleanCard === '4000000000000002') {
        throw new Error('Payment declined by bank. Insufficient funds or restricted card.');
      }
      cardLast4 = cleanCard.slice(-4) || '4242';
      transactionId = 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      paymentStatus = 'paid';
    }

    const newSpotsBooked = tourData.spotsBooked + requestedSpots;
    transaction.update(tourRef, { spotsBooked: newSpotsBooked });

    const bookingId = 'b_' + Math.random().toString(36).substring(2, 9);
    const newBooking: Booking = {
      id: bookingId,
      reference: 'WL-' + Math.floor(100000 + Math.random() * 900000),
      tourId,
      guideId: tourData.guideId,
      touristName,
      touristEmail,
      spots: requestedSpots,
      totalAmount,
      paymentStatus,
      transactionId,
      cardLast4,
      createdAt: new Date().toISOString(),
    };

    const bookingRef = doc(db, 'bookings', bookingId);
    transaction.set(bookingRef, newBooking);

    bookingResult = newBooking;
    tourResult = { ...tourData, spotsBooked: newSpotsBooked };
  });

  // Fetch guide
  const guideDoc = await getDoc(doc(db, 'guides', tourResult!.guideId));
  guideResult = guideDoc.exists() ? ({ id: guideDoc.id, ...guideDoc.data() } as Guide) : ({ id: tourResult!.guideId, name: 'Guide', email: '', bio: '', avatar: '', status: 'active', createdAt: '' });

  return {
    booking: bookingResult!,
    tour: tourResult!,
    guide: guideResult!
  };
}

export async function lookupBookings(email?: string, reference?: string) {
  const bookingsRef = collection(db, 'bookings');
  const snap = await getDocs(bookingsRef);
  let list = snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking));

  if (email) {
    list = list.filter(b => b.touristEmail.toLowerCase() === email.toLowerCase());
  }
  if (reference) {
    list = list.filter(b => b.reference.toLowerCase() === reference.toLowerCase());
  }

  // Enrich with tour & guide
  const toursSnap = await getDocs(collection(db, 'tours'));
  const toursMap = new Map<string, Tour>();
  toursSnap.docs.forEach(d => toursMap.set(d.id, { id: d.id, ...d.data() } as Tour));

  const guidesSnap = await getDocs(collection(db, 'guides'));
  const guidesMap = new Map<string, Guide>();
  guidesSnap.docs.forEach(d => guidesMap.set(d.id, { id: d.id, ...d.data() } as Guide));

  return list.map(b => ({
    ...b,
    tour: toursMap.get(b.tourId) || undefined,
    guide: guidesMap.get(b.guideId) || undefined
  }));
}

// Admin real-time live bookings subscription using onSnapshot
export function subscribeLiveBookings(callback: (bookings: Booking[]) => void) {
  const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const list = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Booking));
    callback(list);
  }, (error) => {
    console.error('Error in live bookings snapshot:', error);
  });
}

// Admin stats & moderation
export async function getAdminStats() {
  const [toursSnap, guidesSnap, bookingsSnap] = await Promise.all([
    getDocs(collection(db, 'tours')),
    getDocs(collection(db, 'guides')),
    getDocs(collection(db, 'bookings')),
  ]);

  const tours = toursSnap.docs.map(d => d.data() as Tour);
  const guides = guidesSnap.docs.map(d => d.data() as Guide);
  const bookings = bookingsSnap.docs.map(d => d.data() as Booking);

  const totalTours = tours.length;
  const activeGuides = guides.filter(g => g.status === 'active').length;
  const totalBookings = bookings.length;
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);

  const today = new Date().toDateString();
  const todaysBookings = bookings.filter(b => new Date(b.createdAt).toDateString() === today).length;

  const cityBreakdown: Record<string, number> = {};
  bookings.forEach(b => {
    const t = tours.find(tour => tour.id === b.tourId);
    if (t) {
      cityBreakdown[t.city] = (cityBreakdown[t.city] || 0) + b.spots;
    }
  });

  return {
    totalTours,
    activeGuides,
    totalBookings,
    totalRevenue,
    todaysBookings,
    cityBreakdown,
  };
}

export async function adminUpdateTourStatus(tourId: string, status: 'approved' | 'suspended') {
  await updateDoc(doc(db, 'tours', tourId), { status });
}

export async function adminUpdateGuideStatus(guideId: string, status: 'active' | 'suspended') {
  await updateDoc(doc(db, 'guides', guideId), { status });
}
