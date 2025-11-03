export type BookingType = 'online' | 'offline';
// types.ts
export interface Location {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  image: string;
  description: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // in minutes
}

export interface TimeSlot {
  id: string;
  date: string; // YYYY-MM-DD
  start_time: string; // HH:MM (24-hour format)
  end_time: string; // HH:MM (24-hour format)
  is_available: boolean;
  therapist_id: string;
  locationId: string;
  admin_blocked?: boolean; // Optional property for admin-blocked status
}

export interface Therapist {
  id: string;
  name: string;
  title: string;
  specialization: string;
  bio: string;
  image: string;
  services: string[]; // Array of service IDs
  locations: string[]; // Array of location IDs
  email: string[];
  // Add timeSlots here, assuming your API includes them with therapist details
  timeSlots?: TimeSlot[]; // Making it optional in case some therapists don't have them or it's not always returned.
  price: string;
  type : number;
  offered_service_ids?: number[];
  position?: string;
  category?: string;
  image_url?:string;
}

export interface ClientInfo {
  fullName: string;
  email: string;
  mobile: string;
  age: number | '';
  state?: string;
  city?: string;
  notes?: string;
  termsAccepted: boolean;
  sessionType: string; // Null initially
}

export interface Booking {
  id: string;
  type: BookingType;
  serviceId: string;
  therapistId: string;
  timeSlotId: string;
  locationId?: string;
  clientInfo: ClientInfo;
  createdAt: string;
  meetingLink?: string; // for online bookings
}

export interface FullBookingData {
  merchantTransactionId: string;
  bookingDetails: BackendBookingDetails;
  personalDetails: BackendPersonalDetails;
  therapistDetails: BackendTherapistDetials;
  locationDetails: BackendLocationDetails;
  amount: number;
  paymentStatus: string;
  phonepeTransactionId: string | null;
}

export interface BackendPersonalDetails {
  name: string;
  email: string;
  phone: string;
  terms_accepted: boolean;
  notes?: string;
}

export interface BackendBookingDetails {
    bookingType: 'online' | 'offline';
    serviceId: number;
    therapistId: string; // Ensure this matches your backend's expected type (string or number)
    timeSlotId: number;
    date: string;
    startTime: string; // HH:MM:SS format
    endTime: string;   // HH:MM:SS format
    locationId?: string; // Optional for offline bookings, ensure type matches backend
    client_full_name: string; // Added from your FastAPI model
    client_email: string;     // Added from your FastAPI model
    client_mobile: string;    // Added from your FastAPI model
    client_note?: string;     // Added from your FastAPI model, optional
    terms_accepted: boolean;  // Added from your FastAPI model
    service_name: string;
    therapist_name: string;
    google_meet_link?: string; // For online bookings
}

export interface BackendTherapistDetials {
  name: string;
  email: string;
}

export interface BackendLocationDetails {
  name: string;
  address: string;
}
export interface AdminTherapist {
  id: string;
  name: string;
  title: string;
  specialization: string;
  bio: string;
  image: string;
  services: string[]; // Array of service IDs
  locations: string[]; // Array of location IDs
  email: string[];
  // Add timeSlots here, assuming your API includes them with therapist details
  timeSlots?: TimeSlot[]; // Making it optional in case some therapists don't have them or it's not always returned.
  price: string;
  type : number;
  offered_service_ids?: number[];
  position?: string;
  category?: string;
  image_url?:string;
}

export interface AdminBookedSlot {
  id: number;
  service_id: number | null;
  therapist_id: number;
  therapist_name: string;
  location_id: number | null;
  booking_date: string;
  booking_time_slot_start: string;
  client_full_name: string;
  client_email: string;
  client_mobile: string;
  client_note: string;
  terms_accepted: boolean;
  booking_type: string;
  payment_status: string;
  google_meet_link: string | null;
  location_address: string | null;
  cancelled: boolean;
  payment_transaction_id?: string;
  amount?: number;
  payment_link_url?: string;
  merchantTransactionId?: string;
  price?: number;
}

export interface UpdatePaymentLinkRequest {
  payment_link_url: string;
  merchant_transaction_id?: string;
  phonepe_transaction_id?: string;
  razorpay_payment_link_id: string;
}

export interface UpdatePaymentLinkResponse {
  success: boolean;
  message: string;
  booking_id: number;
  payment_link_url: string;
  merchant_transaction_id?: string;
}





// For Admin Login
export interface AdminLoginResponse {
  access_token: string;
  token_type: string;
}

export interface AdminLoginPayload {
  username?: string; // Using optional for OAuth2PasswordRequestForm
  password?: string;
}

export interface AdminAuthResponse {
  access_token: string;
  token_type: string;
  username: string;
  is_superadmin: boolean;
  is_admin: boolean;
  is_active: boolean; // NEW (Corresponds to admin access / is_admin)
}
// You might also create an interface for Admin User Details
export interface AdminUserDetails {
  username: string;
  is_superadmin: boolean;
  is_admin:boolean;
  is_active: boolean;
}

export interface AdminApiResponse<T> {
  // Define a standard wrapper if your admin APIs use one, else just return T directly
  // For simplicity, assuming direct data response from protected endpoints
  data: T; // Example if your admin routes return {data: [...]}, otherwise remove
  message?: string;
}

export interface IncomePaymentDetail { // NEW: Define in types.ts too
  amount: number;
  payment_transaction_id: string;
  client_name: string;
  client_phone: string;
  booking_date: string;
}

export interface IncomeResponse { // NEW: Define in types.ts too
  total_amount: number;
  payments: IncomePaymentDetail[];
}

export interface InventoryReportResponse {
    total_bookings: number;
    total_revenue: number;
    inventory_items: Array<{
        id: number;
        name: string;
        quantity: number;
        status: string;
    }>;
}

export interface EODReportResponse {
    date: string;
    total_bookings: number;
    total_revenue: number;
    bookings: Array<{
        id: number;
        client_name: string;
        amount: number;
        status: string;
    }>;
}

export interface TherapistMonthlyReportResponse {
    year: number;
    month: number;
    therapists: Array<{
        id: number;
        name: string;
        total_bookings: number;
        total_revenue: number;
    }>;
}
export interface CalendarEvent { // Define this in types.ts too
  id: string;
  summary?: string;
  description?: string;
  start: { dateTime?: string; date?: string; timeZone?: string };
  end: { dateTime?: string; date?: string; timeZone?: string };
  htmlLink?: string;
  hangoutLink?: string;
  status?: string;
}

export interface CreateShareablePaymentLinkRequest {
  amount: number;
  description?: string;
  client_email?: string;
  client_mobile?: string;
  // Optional: If your backend needs these for association during link creation
  booking_id?: number;
  merchant_transaction_id?: string;
}

export interface ShareablePaymentLinkResponse {
  success: boolean;
  message: string;
  payment_link_url: string;
  merchant_transaction_id: string;
}


export interface PatientDetail {
  name: string;
  email: string;
  phone: string;
  id: number;
}

export interface TherapistDetails {
  id: number;
  email: string;
  specialization: string;
  price: string;
  locations: string | null;
  name: string;
  bio: string;
  category: string;
  position: string;
  type: number;
}

export interface BookingData {
  booking_date: string;
  terms_accepted: boolean;
  payment_link_url: string;
  booking_type: string;
  amount: number;
  booking_time_slot_start: string;
  payment_status: string;
  razorpay_order_id: string;
  google_meet_link: string;
  client_full_name: string;
  location_address: string | null;
  service_id: number | null;
  location_id: number | null;
  client_email: string;
  cancelled: boolean;
  id: number;
  therapist_id: number;
  client_mobile: string;
  payment_transaction_id: string;
  client_note: string;
  therapist_details: TherapistDetails;
}

export interface ClientBookingDetail {
  id: number;
  data: BookingData;
  payment_status: string;
  cancelled: boolean;
  client_full_name: string;
  client_email: string;
  client_mobile: string;
}

export interface PaymentLinkPayload {
  amount: number,
  currency: string,
  description: string,
  customer_name: string,
  customer_email: string,
  customer_phone: string,
  booking_id: number
}

export interface PaymentLinkResponse {
  payment_link_id: string,
  short_url: string,
  status: string
}

