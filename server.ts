import express from 'express';
import { fileURLToPath } from 'url';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

interface Guide {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatar: string;
  status: 'active' | 'suspended';
  createdAt: string;
}

interface ItineraryStep {
  time: string;
  title: string;
  description: string;
}

interface Tour {
  id: string;
  guideId: string;
  title: string;
  city: string;
  meetingPoint: string;
  startAt: string; // ISO date string
  durationMinutes: number;
  maxGroupSize: number;
  spotsBooked: number;
  itinerary: ItineraryStep[];
  price: number;
  isFree: boolean;
  category: 'Culture' | 'Food' | 'Adventure' | 'History' | 'Nature' | 'Free';
  imageUrl: string;
  status: 'pending' | 'approved' | 'suspended';
  createdAt: string;
}

interface Booking {
  id: string;
  reference: string;
  tourId: string;
  guideId: string;
  touristName: string;
  touristEmail: string;
  spots: number;
  totalAmount: number;
  paymentStatus: 'paid' | 'free' | 'failed';
  transactionId: string;
  cardLast4: string;
  createdAt: string;
}

// In-memory data store with rich seed data
let guides: Guide[] = [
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

let tours: Tour[] = [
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

let bookings: Booking[] = [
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

const ADMIN_PIN = process.env.ADMIN_PIN || '1234';
const activeAdminTokens = new Set<string>();

export async function createServer() {
  const app = express();
  app.use(express.json());

  // Email stub log
  const sendBookingEmail = (booking: Booking, tour: Tour, guide: Guide) => {
    console.log(`[EMAIL STUB SENT] To: ${booking.touristEmail} | Subject: Your WanderLocal Ticket (${booking.reference}) for "${tour.title}"`);
    console.log(`[EMAIL STUB SENT] To Guide (${guide.email}) | Subject: New Booking for "${tour.title}" by ${booking.touristName} (${booking.spots} spots)`);
  };

  // API Routes
  // 1. Get tours (with optional filtering)
  app.get('/api/tours', (req, res) => {
    const { city, category, search, status } = req.query;
    let result = [...tours];

    // By default, public listing only shows approved tours unless specifically requested by admin or guide
    if (status) {
      result = result.filter(t => t.status === status);
    } else {
      // Hide suspended tours from public
      result = result.filter(t => t.status === 'approved');
      // Also filter out tours where guide is suspended
      const suspendedGuideIds = new Set(guides.filter(g => g.status === 'suspended').map(g => g.id));
      result = result.filter(t => !suspendedGuideIds.has(t.guideId));
    }

    if (city && city !== 'All') {
      result = result.filter(t => t.city.toLowerCase() === String(city).toLowerCase());
    }

    if (category && category !== 'All') {
      result = result.filter(t => t.category.toLowerCase() === String(category).toLowerCase());
    }

    if (search) {
      const q = String(search).toLowerCase();
      result = result.filter(t => 
        t.title.toLowerCase().includes(q) || 
        t.city.toLowerCase().includes(q) ||
        t.meetingPoint.toLowerCase().includes(q)
      );
    }

    // Enrich with guide info
    const enriched = result.map(t => ({
      ...t,
      guide: guides.find(g => g.id === t.guideId) || null
    }));

    res.json(enriched);
  });

  // 2. Get single tour detail
  app.get('/api/tours/:id', (req, res) => {
    const tour = tours.find(t => t.id === req.params.id);
    if (!tour) {
      return res.status(404).json({ error: 'Tour not found' });
    }
    const guide = guides.find(g => g.id === tour.guideId);
    res.json({ ...tour, guide });
  });

  // 3. Create tour (Guide)
  app.post('/api/tours', (req, res) => {
    const { guideId, title, city, meetingPoint, startAt, durationMinutes, maxGroupSize, itinerary, price, isFree, category, imageUrl } = req.body;
    if (!guideId || !title || !city || !startAt) {
      return res.status(400).json({ error: 'Missing required tour fields' });
    }

    const newTour: Tour = {
      id: 't_' + Math.random().toString(36).substring(2, 9),
      guideId,
      title,
      city,
      meetingPoint: meetingPoint || 'City Center',
      startAt: startAt || new Date(Date.now() + 86400000).toISOString(),
      durationMinutes: Number(durationMinutes) || 120,
      maxGroupSize: Number(maxGroupSize) || 10,
      spotsBooked: 0,
      itinerary: Array.isArray(itinerary) ? itinerary : [],
      price: isFree ? 0 : Number(price) || 25,
      isFree: Boolean(isFree),
      category: category || 'Culture',
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&auto=format&fit=crop&q=80',
      status: 'pending', // Starts as pending until admin approval
      createdAt: new Date().toISOString(),
    };

    tours.unshift(newTour);
    res.status(201).json(newTour);
  });

  // 4. Update tour
  app.put('/api/tours/:id', (req, res) => {
    const tour = tours.find(t => t.id === req.params.id);
    if (!tour) {
      return res.status(404).json({ error: 'Tour not found' });
    }
    Object.assign(tour, req.body);
    res.json(tour);
  });

  // 5. Delete tour
  app.delete('/api/tours/:id', (req, res) => {
    const idx = tours.findIndex(t => t.id === req.params.id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Tour not found' });
    }
    tours.splice(idx, 1);
    res.json({ success: true });
  });

  // 6. Guides list & login/register
  app.get('/api/guides', (req, res) => {
    res.json(guides);
  });

  app.post('/api/guides/login', (req, res) => {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    let guide = guides.find(g => g.email.toLowerCase() === email.toLowerCase());
    if (!guide) {
      // Auto-register convenience for guide portal MVP
      guide = {
        id: 'g_' + Math.random().toString(36).substring(2, 9),
        name: email.split('@')[0].replace('.', ' '),
        email,
        bio: 'Local guide passionate about sharing hidden spots.',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
        status: 'active',
        createdAt: new Date().toISOString(),
      };
      guides.push(guide);
    }
    res.json(guide);
  });

  app.get('/api/guides/:id/tours', (req, res) => {
    const guideTours = tours.filter(t => t.guideId === req.params.id);
    const guideBookings = bookings.filter(b => b.guideId === req.params.id);
    res.json({ tours: guideTours, bookings: guideBookings });
  });

  // 7. Admin Auth & Actions
  app.post('/api/admin/login', (req, res) => {
    const { pin } = req.body;
    if (pin === ADMIN_PIN) {
      const token = 'adm_tok_' + Math.random().toString(36).substring(2);
      activeAdminTokens.add(token);
      return res.json({ success: true, token });
    }
    res.status(401).json({ error: 'Invalid Admin PIN' });
  });

  const requireAdmin = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const token = req.headers['x-admin-token'];
    if (token && typeof token === 'string' && activeAdminTokens.has(token)) {
      return next();
    }
    res.status(401).json({ error: 'Unauthorized admin session' });
  };

  app.get('/api/admin/stats', requireAdmin, (req, res) => {
    const totalTours = tours.length;
    const activeGuides = guides.filter(g => g.status === 'active').length;
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.paymentStatus === 'paid' ? b.totalAmount : 0), 0);
    
    // Today's bookings
    const today = new Date().toDateString();
    const todaysBookings = bookings.filter(b => new Date(b.createdAt).toDateString() === today).length;

    // Bookings by city
    const cityMap: Record<string, number> = {};
    bookings.forEach(b => {
      const tour = tours.find(t => t.id === b.tourId);
      if (tour) {
        cityMap[tour.city] = (cityMap[tour.city] || 0) + b.spots;
      }
    });

    res.json({
      totalTours,
      activeGuides,
      totalBookings,
      totalRevenue,
      todaysBookings,
      cityBreakdown: cityMap,
    });
  });

  app.get('/api/admin/tours', requireAdmin, (req, res) => {
    const enriched = tours.map(t => ({
      ...t,
      guide: guides.find(g => g.id === t.guideId) || null
    }));
    res.json(enriched);
  });

  app.patch('/api/admin/tours/:id/status', requireAdmin, (req, res) => {
    const { status } = req.body;
    const tour = tours.find(t => t.id === req.params.id);
    if (!tour) return res.status(404).json({ error: 'Tour not found' });
    tour.status = status;
    res.json(tour);
  });

  app.get('/api/admin/guides', requireAdmin, (req, res) => {
    const enriched = guides.map(g => ({
      ...g,
      toursCount: tours.filter(t => t.guideId === g.id).length
    }));
    res.json(enriched);
  });

  app.patch('/api/admin/guides/:id/status', requireAdmin, (req, res) => {
    const { status } = req.body;
    const guide = guides.find(g => g.id === req.params.id);
    if (!guide) return res.status(404).json({ error: 'Guide not found' });
    guide.status = status;
    res.json(guide);
  });

  app.get('/api/admin/bookings', requireAdmin, (req, res) => {
    const enriched = bookings.map(b => ({
      ...b,
      tour: tours.find(t => t.id === b.tourId) || null,
      guide: guides.find(g => g.id === b.guideId) || null
    }));
    res.json(enriched);
  });

  // 8. Bookings & Checkout API with concurrency/capacity validation and simulated payment
  app.post('/api/bookings', (req, res) => {
    const { tourId, touristName, touristEmail, spots, cardNumber, cardExpiry, cardCvc } = req.body;
    if (!tourId || !touristName || !touristEmail || !spots) {
      return res.status(400).json({ error: 'Missing booking details' });
    }

    const tour = tours.find(t => t.id === tourId);
    if (!tour) {
      return res.status(404).json({ error: 'Tour not found' });
    }

    const requestedSpots = Number(spots);
    if (tour.spotsBooked + requestedSpots > tour.maxGroupSize) {
      return res.status(400).json({ error: `Not enough spots remaining. Only ${tour.maxGroupSize - tour.spotsBooked} spots left.` });
    }

    let paymentStatus: 'paid' | 'free' | 'failed' = 'free';
    let transactionId = 'FREE-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    let cardLast4 = '';
    let totalAmount = 0;

    if (!tour.isFree) {
      totalAmount = tour.price * requestedSpots;
      // Simulated payment logic
      // Test card 4242 4242 4242 4242 succeeds
      // Test card 4000 0000 0000 0002 simulates decline
      const cleanCard = (cardNumber || '').replace(/\s+/g, '');
      if (cleanCard === '4000000000000002') {
        return res.status(400).json({ error: 'Payment declined by bank. Insufficient funds or restricted card.' });
      }

      cardLast4 = cleanCard.slice(-4) || '4242';
      transactionId = 'TXN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      paymentStatus = 'paid';
    }

    // Update spots booked
    tour.spotsBooked += requestedSpots;

    const newBooking: Booking = {
      id: 'b_' + Math.random().toString(36).substring(2, 9),
      reference: 'WL-' + Math.floor(100000 + Math.random() * 900000),
      tourId,
      guideId: tour.guideId,
      touristName,
      touristEmail,
      spots: requestedSpots,
      totalAmount,
      paymentStatus,
      transactionId,
      cardLast4,
      createdAt: new Date().toISOString(),
    };

    bookings.unshift(newBooking);

    // Trigger email stub
    const guide = guides.find(g => g.id === tour.guideId)!;
    sendBookingEmail(newBooking, tour, guide);

    res.status(201).json({
      booking: newBooking,
      tour,
      guide
    });
  });

  // 9. Lookup bookings
  app.get('/api/bookings/lookup', (req, res) => {
    const { email, reference } = req.query;
    if (!email && !reference) {
      return res.status(400).json({ error: 'Provide email or reference' });
    }

    let result = [...bookings];
    if (email) {
      result = result.filter(b => b.touristEmail.toLowerCase() === String(email).toLowerCase());
    }
    if (reference) {
      result = result.filter(b => b.reference.toLowerCase() === String(reference).toLowerCase());
    }

    const enriched = result.map(b => ({
      ...b,
      tour: tours.find(t => t.id === b.tourId) || null,
      guide: guides.find(g => g.id === b.guideId) || null
    }));

    res.json(enriched);
  });

  // Vite middleware in development, static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`WanderLocal running on http://localhost:${port}`);
  });
}

createServer();
