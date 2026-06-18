export type UserRole = 'admin' | 'resident' | 'guest';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  company?: string;
  freeMeetingCredits: number;
  avatar?: string;
  createdAt: string;
}

export type ResourceType = 'desk' | 'office' | 'meeting_room';
export type ResourceStatus = 'available' | 'occupied' | 'maintenance';

export interface Resource {
  id: number;
  name: string;
  type: ResourceType;
  description: string;
  capacity?: number;
  dailyPrice: number;
  monthlyPrice: number;
  minBookingHours: number;
  amenities: string[];
  images: string[];
  status: ResourceStatus;
  location: string;
  floor?: number;
  area?: number;
}

export type BookingType = 'daily' | 'weekly' | 'monthly';
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';
export type PaymentStatus = 'unpaid' | 'paid' | 'monthly_settlement';

export interface Booking {
  id: number;
  resourceId: number;
  resourceName: string;
  resourceType: ResourceType;
  userId: number;
  userName: string;
  startDate: string;
  endDate: string;
  durationHours: number;
  type: BookingType;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  freeMeetingCreditsUsed: number;
  createdAt: string;
}

export interface AccessQRCode {
  bookingId: number;
  token: string;
  expiresAt: string;
  qrCodeData: string;
  resourceName: string;
  userName: string;
}

export type VisitorStatus = 'waiting' | 'checked_in' | 'checked_out';

export interface Visitor {
  id: number;
  name: string;
  phone: string;
  company: string;
  hostId: number;
  hostName: string;
  purpose: string;
  checkInTime: string;
  checkOutTime?: string;
  status: VisitorStatus;
}

export type CommunityPostType = 'job' | 'cooperation';

export interface CommunityPost {
  id: number;
  userId: number;
  userName: string;
  userCompany: string;
  type: CommunityPostType;
  title: string;
  content: string;
  tags: string[];
  contactInfo: string;
  createdAt: string;
  likes: number;
  likedByMe?: boolean;
}

export interface ReportOverview {
  occupancyRate: number;
  vacancyRate: number;
  monthlyRevenue: number;
  totalBookings: number;
  activeUsers: number;
}

export interface RevenueByType {
  type: string;
  amount: number;
}

export interface OccupancyByResource {
  name: string;
  rate: number;
  type: ResourceType;
}

export interface MonthlyTrend {
  month: string;
  revenue: number;
  bookings: number;
}

export interface ReportData {
  overview: ReportOverview;
  revenueByType: RevenueByType[];
  occupancyByResource: OccupancyByResource[];
  monthlyTrend: MonthlyTrend[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'resident' | 'guest';
  company?: string;
}

export interface CreateBookingRequest {
  resourceId: number;
  startDate: string;
  endDate: string;
  type: BookingType;
  useFreeCredits?: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}
