export type UserRole = 'USER' | 'BUSINESS_OWNER' | 'ADMIN';

export type BusinessStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';
export type BusinessPlan   = 'FREE' | 'PREMIUM';
export type ReportStatus   = 'PENDING' | 'REVIEWED' | 'RESOLVED';
export type MediaType      = 'image' | 'video';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: UserRole;
  phone: string | null;
  city: string | null;
  is_banned: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  category_id: string | null;
  name: string;
  description: string | null;
  address: string | null;
  city: string | null;
  district: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  website: string | null;
  email: string | null;
  logo_url: string | null;
  cover_url: string | null;
  opening_hours: OpeningHours | null;
  status: BusinessStatus;
  is_featured: boolean;
  is_verified: boolean;
  plan: BusinessPlan;
  rating: number;
  review_count: number;
  view_count: number;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  // joins
  category?: Category;
  owner?: Profile;
}

export interface OpeningHours {
  monday?:    DayHours;
  tuesday?:   DayHours;
  wednesday?: DayHours;
  thursday?:  DayHours;
  friday?:    DayHours;
  saturday?:  DayHours;
  sunday?:    DayHours;
}

export interface DayHours {
  open: string;   // "09:00"
  close: string;  // "18:00"
  closed: boolean;
}

export interface Service {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  price: number | null;
  price_unit: string | null;
  duration_minutes: number | null;
  is_active: boolean;
  created_at: string;
}

export interface Review {
  id: string;
  business_id: string;
  user_id: string;
  rating: number;
  content: string | null;
  is_hidden: boolean;
  created_at: string;
  updated_at: string;
  // joins
  user?: Profile;
  replies?: ReviewReply[];
}

export interface ReviewReply {
  id: string;
  review_id: string;
  owner_id: string;
  content: string;
  created_at: string;
  owner?: Profile;
}

export interface Media {
  id: string;
  business_id: string;
  url: string;
  type: MediaType;
  sort_order: number;
  created_at: string;
}

export interface Favorite {
  id: string;
  user_id: string;
  business_id: string;
  created_at: string;
  business?: Business;
}

export interface Report {
  id: string;
  reporter_id: string;
  business_id: string | null;
  review_id: string | null;
  reason: string;
  description: string | null;
  status: ReportStatus;
  resolved_by: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  admin_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown> | null;
  created_at: string;
}

export interface Promotion {
  id: string;
  business_id: string;
  title: string;
  description: string | null;
  discount_percent: number | null;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  created_at: string;
}

// Auth
export interface AuthState {
  user: Profile | null;
  session: string | null;
  isLoading: boolean;
  isInitialized: boolean;
}
