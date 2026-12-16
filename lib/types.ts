// TANGOUIRA — types partagés client / serveur
export type {
  Destination, VirtualTour, Product, Itinerary, Accommodation, Podcast,
} from "./data";

export type PublishStatus = "publié" | "brouillon" | "en révision";

export interface Timestamps { createdAt?: string; updatedAt?: string }

export interface ActivityItem extends Timestamps {
  id: string;
  name: string;
  category: string;
  destination: string;
  destinationId?: string;
  price: number;
  duration: string;
  maxPeople: number;
  rating: number;
  reviews: number;
  image: string;
  highlights: string[];
  description?: string;
  status?: PublishStatus;
}

export interface Restaurant extends Timestamps {
  id: string;
  name: string;
  category: string;
  city: string;
  cuisine: string[];
  priceRange: string;
  avgPrice: number;
  rating: number;
  reviews: number;
  image: string;
  openHours: string;
  speciality: string;
  reservable: boolean;
  address?: string;
  status?: PublishStatus;
}

export interface TransportOption extends Timestamps {
  id: string;
  kind: "car" | "transfer" | "train" | "bus" | "4x4";
  title: string;
  subtitle: string;
  description: string;
  price: number;
  unit: string;
  features: string[];
  color: string;
  popular: boolean;
}

export interface TransportRoute extends Timestamps {
  id: string;
  from: string;
  to: string;
  duration: string;
  price: number;
  mode: string;
}

export interface Post extends Timestamps {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  category: string;
  author: string;
  readTime: string;
  publishedAt: string;
  status: PublishStatus;
  views: number;
  featured?: boolean;
  tags?: string[];
}

export interface Partner extends Timestamps {
  id: string;
  name: string;
  logo: string;
  description: string;
  category: string;
  website?: string;
  since: string;
  status: "actif" | "en négociation" | "inactif";
  contact?: string;
  commission?: number;
}

export interface Testimonial extends Timestamps {
  id: string;
  name: string;
  country: string;
  flag: string;
  avatar: string;
  rating: number;
  text: string;
  tour: string;
  approved?: boolean;
}

export interface PodcastItem extends Timestamps {
  id: string;
  title: string;
  series: string;
  duration: string;
  image: string;
  description: string;
  episodes: number;
  listens?: number;
  audioUrl?: string;
  host?: string;
  status?: PublishStatus;
}

export interface HostCity extends Timestamps {
  id: string;
  name: string;
  stadium: string;
  capacity: number;
  image: string;
  matches?: number;
  fanZone?: string;
}

export interface FanPack extends Timestamps {
  id: string;
  name: string;
  price: number;
  duration: string;
  includes: string[];
  image: string;
  stock?: number;
  sold?: number;
}

export type UserRole = "super_admin" | "admin" | "moderator" | "voyageur" | "artisan" | "partenaire";

export interface User extends Timestamps {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  country: string;
  city?: string;
  phone?: string;
  avatar?: string;
  status: "actif" | "suspendu" | "en attente";
  passwordHash?: string;
  lastLoginAt?: string;
  bookings?: number;
  spent?: number;
  points?: number;
  language?: string;
}

export type ReservationType = "hebergement" | "activite" | "restaurant" | "transport" | "fan_pack" | "itineraire";
export type ReservationStatus = "en attente" | "confirmé" | "annulé" | "terminé";

export interface Reservation extends Timestamps {
  id: string;
  ref: string;
  type: ReservationType;
  itemId: string;
  itemName: string;
  city?: string;
  userId?: string;
  customerName: string;
  email: string;
  phone?: string;
  country?: string;
  startDate: string;
  endDate?: string;
  time?: string;
  guests: number;
  unitPrice: number;
  total: number;
  currency: "MAD";
  status: ReservationStatus;
  paymentStatus: "payé" | "en attente" | "remboursé";
  notes?: string;
}

export type OrderStatus = "en préparation" | "expédiée" | "livrée" | "annulée" | "en attente";

export interface OrderLine { productId: string; name: string; price: number; quantity: number; image?: string }

export interface Order extends Timestamps {
  id: string;
  ref: string;
  userId?: string;
  customerName: string;
  email: string;
  phone?: string;
  address: string;
  city: string;
  country: string;
  items: OrderLine[];
  subtotal: number;
  shipping: number;
  total: number;
  currency: "MAD";
  status: OrderStatus;
  paymentMethod: "carte" | "paypal" | "à la livraison";
  trackingNumber?: string;
}

export interface Review extends Timestamps {
  id: string;
  targetType: "destination" | "product" | "accommodation" | "activity" | "restaurant" | "tour" | "itinerary";
  targetId: string;
  targetName?: string;
  userId?: string;
  author: string;
  country?: string;
  rating: number;
  title?: string;
  comment: string;
  status: "publié" | "en attente" | "rejeté";
}

export interface Subscriber extends Timestamps { id: string; email: string; source: string; language: string; active: boolean }

export interface ContactMessage extends Timestamps {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  kind: "contact" | "partenariat" | "support" | "presse";
  status: "nouveau" | "lu" | "traité";
  company?: string;
}

export interface Favorite extends Timestamps { id: string; userId: string; targetType: string; targetId: string }

export interface AnalyticsDay extends Timestamps {
  id: string; // YYYY-MM-DD
  date: string;
  visits: number;
  uniqueVisitors: number;
  pageViews: number;
  tours360: number;
  aiItineraries: number;
  signups: number;
  bounceRate: number;
  avgSessionSec: number;
  sources: Record<string, number>;
  countries: Record<string, number>;
  devices: Record<string, number>;
}

export interface SiteSettings extends Timestamps {
  id: "site";
  siteName: string;
  tagline: string;
  contactEmail: string;
  phone: string;
  address: string;
  currency: string;
  defaultLanguage: string;
  languages: string[];
  maintenance: boolean;
  allowSignups: boolean;
  commissionRate: number;
  freeShippingThreshold: number;
  socials: Record<string, string>;
  notifications: Record<string, boolean>;
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  announcement?: string;
}

export interface Artisan extends Timestamps {
  id: string;
  name: string;
  cooperative: string;
  region: string;
  craft: string;
  since: number;
  avatar?: string;
  verified: boolean;
  bio: string;
}

export interface LogEntry extends Timestamps { id: string; actor: string; action: string; target: string; detail?: string }
