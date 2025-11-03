
import { Service, Therapist, Location, TimeSlot, UpdatePaymentLinkRequest, UpdatePaymentLinkResponse } from '../types'; // Adjust the path as needed
import {baseUrl as BASE_URL} from '../Urls'

const MAIL_API_BASE_URL = 'https://mailapi.datavoice.co.in';

/**
 * Fetches and returns all locations.
 * This function effectively replaces your static 'locations' array.
 * @returns A promise that resolves to an array of Location objects.
 */
export const fetchAllLocations = async (): Promise<Location[]> => {
  try {
    const response = await fetch(`${BASE_URL}/locations`);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching locations:", error);
    throw error;
  }
};

/**
 * Fetches and returns all services.
 * This function effectively replaces your static 'services' array.
 * @returns A promise that resolves to an array of Service objects.
 */
export const fetchAllServices = async (): Promise<Service[]> => {
    try {
      const response = await fetch(`${BASE_URL}/services`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json(); // Return the data property from the API response
    } catch (error) {
      console.error("Error fetching services:", error);
      throw error;
    }
};
/**
 * Fetches therapists, optionally filtered by service ID.
 * This function effectively replaces how you would access a filtered list of therapists.
 * @param serviceId - Optional. The ID of the service to filter therapists by.
 * @returns A promise that resolves to an array of Therapist objects.
 */
export const fetchTherapists = async (serviceId?: string): Promise<Therapist[]> => {
  try {
    let url = `${BASE_URL}/therapists`;
    if (serviceId) {
      url += `?service_id=${serviceId}`;
    }
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("Error fetching therapists:", error);
    throw error;
  }
};

/**
 * Fetches a single therapist by ID, optionally filtered by service ID.
 * This function replaces accessing a specific therapist from your static array.
 * @param therapistId - The ID of the therapist to fetch.
 * @param serviceId - Optional. The ID of the service to filter the therapist by.
 * @returns A promise that resolves to a single Therapist object, or null if not found.
 */
export const fetchTherapistById = async (therapistId: string, serviceId?: string): Promise<Therapist | null> => {
  try {
    let url = `${BASE_URL}/therapists/${therapistId}`;
    if (serviceId) {
      url += `?service_id=${serviceId}`;
    }
    const response = await fetch(url);
    if (response.status === 404) {
      return null; // Therapist not found
    }
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching therapist with ID ${therapistId}:`, error);
    throw error;
  }
};

// If your API introduces an endpoint for time slots, you would add a similar function:
export const fetchTimeSlots = async (params: { therapistId?: string; }): Promise<TimeSlot[]> => {
    try {
      const url = new URL(`${BASE_URL}/availability-slots`);
      if (params.therapistId) url.searchParams.append('therapist_id', params.therapistId);
  
      const response = await fetch(url.toString());
        if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Error fetching time slots:", error);
        throw error;
    }
  };

// Define the structure of the payload for confirm-booking
interface ConfirmBookingPayload {
  therapist_id: number | string; // Use number | string as therapistId could be either
  booking_date: string;
  booking_time_slot_start: string; // Ensure this is in the expected ISO format or HH:MM:SS
  client_full_name: string;
  client_email: string;
  client_mobile: string;
  client_note: string; // Optional, might be null/empty string
  terms_accepted: boolean;
  booking_type: 'ONLINE' | 'OFFLINE'; // Assuming these enum values
  location_id?: number | string; // Optional for offline bookings
}

// Define the expected response structure from confirm-booking API
interface ConfirmBookingResponse {
  success: boolean;
  message: string;
  booking_id?: string; // The actual booking ID from the backend
  google_meet_link?: string; // For online bookings
  booking_date: string;
  booking_time: string;
  location_address?: string; // For offline bookings
  service_name: string;
  therapist_name: string;
  // Add other fields your API might return, e.g., 'status', 'error_code'
}

/**
 * Calls the backend API to confirm a booking.
 * @param payload The booking details to send to the API.
 * @returns A promise that resolves to the confirmation response from the API.
 */
export const confirmBooking = async (payload: ConfirmBookingPayload): Promise<ConfirmBookingResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/confirm-booking`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json' // Often good practice to include
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error confirming booking:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: ConfirmBookingResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error confirming booking:", error);
    throw error;
  }
};

interface BackendBookingDetails {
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
}

export interface FullBookingData {
    merchantTransactionId: string;
    bookingDetails: BackendBookingDetails;
    personalDetails: BackendPersonalDetails; // Using the new BackendBookingDetails
    therapistDetails: BackendTherapistDetials;
    locationDetails: BackendLocationDetails;
    amount: number;
    paymentStatus: string; // e.g., "COMPLETED", "FAILED", "PENDING"
    phonepeTransactionId: string | null;
  }
  
  export interface BackendPersonalDetails {
    name: string;
    email: string;
    phone: string;
    terms_accepted: boolean;
    notes?: string;
  }

  export interface BackendTherapistDetials {
    name: string;
    email: string;
  }

  export interface NotificationDetials {
    message: string
  }

  export interface BackendLocationDetails {
    name: string;
    address: string;
  }
  
/**
 * Fetches stored booking details by merchant transaction ID from the backend.
 * @param transactionId The merchant transaction ID from the URL.
 * @returns A promise that resolves to the full booking data.
 */
export const fetchBookingDetails = async (transactionId: string): Promise<FullBookingData> => {
  try {
    const response = await fetch(`${BASE_URL}/api/booking-details/${transactionId}`);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching booking details:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: FullBookingData = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching booking details:", error);
    throw error;
  }
};

interface SendMailPayload {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  message: string;
  mail_name: string;
}

interface SendMailResponse {
  code: number;
  message: string;
}

/**
 * Sends an email via the mail API.
 * @param payload The email details (to, subject, message).
 * @returns A promise that resolves to the mail API response.
 */
export const sendBookingConfirmationEmail = async (payload: SendMailPayload): Promise<SendMailResponse> => {
  try {
    const response = await fetch(`${MAIL_API_BASE_URL}/api/send-mail`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error sending email:", errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: SendMailResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error sending email:", error);
    throw error;
  }
};

interface BookedSlot {
  booking_date: string; // YYYY-MM-DD
  booking_time_slot_start: string; // HH:MM:SS
}

/**
 * Fetches already booked time slots for a specific therapist.
 * @param therapistId The ID of the therapist.
 * @returns A promise that resolves to an array of BookedSlot objects.
 */
export const fetchBookedSlots = async (therapistId: string): Promise<BookedSlot[]> => {
  try {
    const response = await fetch(`${BASE_URL}/booked-slots?therapist_id=${therapistId}`);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching booked slots:", errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: BookedSlot[] = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching booked slots:", error);
    throw error;
  }
};

interface SendSmsPayload {
  user: string[]; // List of mobile numbers
  template_name: string;
  vars: string[]; // List of variables for the template
  // Add other required fields if your SMS API needs them (e.g., sender_id, authentication)
}

interface SendSmsResponse {
  code: number; // Assuming code 1 for success, 0 for failure
  message: string;
  // Add other fields if your SMS API returns them
}

/**
 * Sends an SMS via the SMS API.
 * @param payload The SMS details (user, template_name, vars).
 * @returns A promise that resolves to the SMS API response.
 */
export const sendBookingConfirmationSms = async (payload: SendSmsPayload): Promise<SendSmsResponse> => {
  try {
    const response = await fetch(`${MAIL_API_BASE_URL}/api/send-sms`, { // Assuming SMS API is also under MAIL_API_BASE_URL
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json'
        // Add any required API keys or authorization headers here
        // 'Authorization': `Bearer YOUR_SMS_API_KEY`
      },
      body: JSON.stringify(payload),
    });

    // SMS API response structure might differ from email API (e.g., 'code' instead of 'success')
    // Check response.ok first for HTTP errors
    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error sending SMS:", errorData);
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

  const result: SendSmsResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error sending SMS:", error);
    throw error;
  }
};

export const updateBookingPaymentLink = async (bookingId: number, payload: UpdatePaymentLinkRequest): Promise<UpdatePaymentLinkResponse> => {
  try {
    const response = await fetch(`${BASE_URL}/api/admin/bookings/${bookingId}/update-payment-link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'accept': 'application/json'
        // Add any required API keys or authorization headers here
        // 'Authorization': `Bearer YOUR_SMS_API_KEY`
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error updating payment link:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: UpdatePaymentLinkResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error updating payment link:", error);
    throw error;
  }
};

export const getRazorpayDetails = async (transactionId: string,payment_status: string): Promise<FullBookingData> => {
  try {
    const response = await fetch(`${BASE_URL}/api/get-razorpay-details/${transactionId}?payment_status=${payment_status}`);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching booking details:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: FullBookingData = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching booking details:", error);
    throw error;
  }
};

export const sendNotification = async (booking_id: number): Promise<NotificationDetials> => {
  try {
    const response = await fetch(`${BASE_URL}/api/send-notifications?booking_id=${booking_id}`);

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error fetching booking details:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: NotificationDetials = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching booking details:", error);
    throw error;
  }
};