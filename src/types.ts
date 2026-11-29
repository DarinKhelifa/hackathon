export interface Guide {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatar: string;
  status: 'active' | 'suspended';
  createdAt: string;
  toursCount?: number;
}

export interface ItineraryStep {
  time: string;
  title: string;
  description: string;
}

export interface Tour {
  id: string;
  guideId: string;
  title: string;
  city: string;
  meetingPoint: string;
  startAt: string;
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
  eligibleGuideIds?: string[];
  guide?: Guide;
}

export interface Booking {
  id: string;
  reference: string;
  tourId: string;
  guideId: string;
  touristName: string;
  touristEmail: string;
  spots: number;
  totalAmount: number;
  paymentStatus: 'unpaid' | 'paid' | 'free' | 'failed';
  requestStatus?: 'pending' | 'accepted' | 'declined' | 'confirmed';
  transactionId: string;
  cardLast4: string;
  createdAt: string;
  respondedAt?: string;
  confirmedAt?: string;
  tour?: Tour;
  guide?: Guide;
}
