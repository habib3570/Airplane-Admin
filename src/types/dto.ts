import type {
  UserRole,
  BookingStatus,
  FlightStatus,
  SeatClass,
  PaymentStatus,
  RefundStatus,
  TripType,
} from "./enums";

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
}

export interface UserDto {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  email?: string;
  phoneNumber?: string;
  role: UserRole;
  isEmailVerified: boolean;
  isActive: boolean;
  dateOfBirth: string;
  nationality?: string;
  profilePictureUrl?: string;
  createdAt: string;
}

export interface UserInfo {
  id: string;
  fullName?: string;
  email?: string;
  role?: string;
  isEmailVerified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: UserInfo;
}

export interface DashboardDto {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  cancelledBookings: number;
  totalRevenue: number;
  revenueToday: number;
  totalUsers: number;
  activeFlights: number;
  delayedFlights: number;
  cancelledFlights: number;
  revenueByLastSevenDays: RevenueByDay[];
}

export interface RevenueByDay {
  date: string;
  revenue: number;
  bookings: number;
}

export interface RevenueByRoute {
  originIata?: string;
  destinationIata?: string;
  bookingCount: number;
  revenue: number;
}

export interface RevenueByAirline {
  airlineName?: string;
  bookingCount: number;
  revenue: number;
}

export interface RevenueReportDto {
  totalRevenue: number;
  averageTicketPrice: number;
  totalTicketsSold: number;
  topRoutes: RevenueByRoute[];
  revenueByAirline: RevenueByAirline[];
}

export interface BookingReportDto {
  totalBookings: number;
  confirmed: number;
  cancelled: number;
  expired: number;
  refunded: number;
  cancellationRate: number;
}

export interface AuditLogDto {
  id: number;
  entityName?: string;
  entityId?: string;
  action?: string;
  userEmail?: string;
  ipAddress?: string;
  timestamp: string;
  correlationId?: string;
}

export interface AirportDto {
  id: string;
  iataCode?: string;
  icaoCode?: string;
  name?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timeZone?: string;
}

export interface CreateAirportRequest {
  iataCode?: string;
  icaoCode?: string;
  name?: string;
  city?: string;
  country?: string;
  countryCode?: string;
  latitude: number;
  longitude: number;
  timeZone?: string;
}

export interface CreateAirlineRequest {
  iataCode?: string;
  name?: string;
  country?: string;
  logoUrl?: string;
  contactEmail?: string;
}

export interface BookingSegmentDto {
  id: string;
  segmentOrder: number;
  seatClass: SeatClass;
  baseFare: number;
  taxes: number;
  fees: number;
  segmentTotal: number;
  flightNumber?: string;
  originIata?: string;
  destinationIata?: string;
  departureTime: string;
  arrivalTime: string;
}

export interface BookingPassengerDto {
  id: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  passengerType: string;
  dateOfBirth: string;
  seatNumber?: string;
  mealPreference?: string;
}

export interface PaymentSummaryDto {
  id: string;
  status: PaymentStatus;
  amount: number;
  paidAt?: string;
  receiptUrl?: string;
}

export interface BookingDto {
  id: string;
  bookingReference?: string;
  status: BookingStatus;
  tripType: TripType;
  totalAmount: number;
  discountAmount: number;
  currencyCode?: string;
  holdExpiresAt?: string;
  confirmedAt?: string;
  createdAt: string;
  segments: BookingSegmentDto[];
  passengers: BookingPassengerDto[];
  payment?: PaymentSummaryDto;
}

export interface FlightDto {
  id: string;
  flightNumber?: string;
  airlineName?: string;
  airlineIata?: string;
  airlineLogoUrl?: string;
  aircraftModel?: string;
  originIata?: string;
  originCity?: string;
  originCountry?: string;
  destinationIata?: string;
  destinationCity?: string;
  destinationCountry?: string;
  departureTime: string;
  arrivalTime: string;
  durationMinutes: number;
  status: FlightStatus;
  economyBasePrice: number;
  businessBasePrice: number;
  firstClassBasePrice: number;
  airportFee: number;
  taxPercentage: number;
  availableEconomySeats: number;
  availableBusinessSeats: number;
  availableFirstClassSeats: number;
  gateNumber?: string;
}

export interface CreateFlightRequest {
  flightNumber?: string;
  airlineId: string;
  aircraftId: string;
  routeId: string;
  departureTime: string;
  arrivalTime: string;
  economyBasePrice: number;
  businessBasePrice: number;
  firstClassBasePrice: number;
  airportFee: number;
  taxPercentage: number;
  gateNumber?: string;
}

export interface UpdateFlightStatusRequest {
  status: FlightStatus;
  gateNumber?: string;
  delayReason?: string;
}

export interface PaymentDto {
  id: string;
  bookingId: string;
  bookingReference?: string;
  stripePaymentIntentId?: string;
  amount: number;
  currencyCode?: string;
  status: PaymentStatus;
  paidAt?: string;
  receiptUrl?: string;
}

export interface RefundDto {
  id: string;
  bookingId: string;
  amount: number;
  status: RefundStatus;
  reason?: string;
  requestedAt: string;
  processedAt?: string;
}

export interface ProcessRefundRequest {
  approve: boolean;
  denialReason?: string;
}

export interface CreateAgentRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
}

export interface SetActiveRequest {
  isActive: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}