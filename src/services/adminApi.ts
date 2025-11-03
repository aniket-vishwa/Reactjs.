import {baseUrl as API_BASE_URL} from '../Urls'

import { AdminTherapist, AdminBookedSlot, TimeSlot, AdminLoginPayload, AdminAuthResponse, AdminUserDetails, IncomeResponse, InventoryReportResponse, EODReportResponse, TherapistMonthlyReportResponse ,CalendarEvent, CreateShareablePaymentLinkRequest, ShareablePaymentLinkResponse, UpdatePaymentLinkRequest, UpdatePaymentLinkResponse, ClientBookingDetail, PatientDetail, PaymentLinkResponse, PaymentLinkPayload} from '../types'; // Import types
let adminToken: string | null = null;
let adminUserDetails: AdminUserDetails | null = null; // NEW state for user details
const ADMIN_TOKEN_KEY = 'admin_token';
const ADMIN_USER_DETAILS_KEY = 'admin_user_details';

export const setAdminAuthToken = (data: AdminAuthResponse) => { // CHANGED FUNCTION NAME & PARAMETER
  adminToken = data.access_token;
  adminUserDetails = { // Extract and set details
    username: data.username,
    is_superadmin: data.is_superadmin,
    is_admin: data.is_admin,
    is_active: data.is_active,
  };
  localStorage.setItem(ADMIN_TOKEN_KEY, data.access_token);
  localStorage.setItem(ADMIN_USER_DETAILS_KEY, JSON.stringify(adminUserDetails)); // Store as JSON
};

export const getAdminAuthToken = (): string | null => {
  if (adminToken) return adminToken;
  const storedToken = localStorage.getItem('admin_token');
  if (storedToken) {
    adminToken = storedToken;
    return storedToken;
  }
  return null;
};

export const removeAdminAuthToken = () => {
  adminToken = null;
  localStorage.removeItem('admin_token');
};

export const adminLogin = async (payload: AdminLoginPayload): Promise<AdminAuthResponse> => {
  try {
    // For OAuth2PasswordRequestForm, FastAPI expects x-www-form-urlencoded
    const formData = new URLSearchParams();
    if (payload.username) formData.append('username', payload.username);
    if (payload.password) formData.append('password', payload.password);

    const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Admin login error:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result: AdminAuthResponse = await response.json();
    setAdminAuthToken(result); // Pass the full response object
    return result;
  } catch (error) {
    console.error("Network or unexpected error during admin login:", error);
    throw error;
  }
};

const getAuthHeaders = () => {
  const token = getAdminAuthToken();
  if (!token) {
    throw new Error("No admin authentication token found.");
  }
  return {
    'Authorization': `Bearer ${token}`,
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };
};

export const fetchAdminTherapists = async (): Promise<AdminTherapist[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/therapists`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken(); // Clear token on unauthorized
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching admin therapists:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result: AdminTherapist[] = await response.json(); // Assuming direct array response
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching admin therapists:", error);
    throw error;
  }
};

export const fetchAdminBookings = async (): Promise<AdminBookedSlot[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/bookings`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching admin bookings:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result: AdminBookedSlot[] = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching admin bookings:", error);
    throw error;
  }
};

export const cancelAdminBooking = async (transactionId: string): Promise<any> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/bookings/${transactionId}/cancel`, {
      method: 'POST',
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error canceling booking:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error canceling booking:", error);
    throw error;
  }
};

export const blockAdminAvailabilitySlot = async (therapist_id: number, start_time: string, date: string): Promise<TimeSlot> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/availability/block`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        therapist_id: therapist_id,
        start_time: start_time,
        date: date
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error("Error blocking/unblocking slot:", error);
    throw error;
  }
};

export const getAdminUserDetails = (): AdminUserDetails | null => { // NEW function to get user details
  if (adminUserDetails) return adminUserDetails;
  const storedDetails = localStorage.getItem(ADMIN_USER_DETAILS_KEY);
  if (storedDetails) {
    try {
      adminUserDetails = JSON.parse(storedDetails);
      return adminUserDetails;
    } catch (e) {
      console.error("Error parsing admin user details from localStorage", e);
      removeAdminAuthData(); // Clear potentially corrupted data
      return null;
    }
  }
  return null;
};

export const removeAdminAuthData = () => { // CHANGED FUNCTION NAME
  adminToken = null;
  adminUserDetails = null;
  localStorage.removeItem(ADMIN_TOKEN_KEY);
  localStorage.removeItem(ADMIN_USER_DETAILS_KEY);
};



export const fetchAdminIncome = async (): Promise<IncomeResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/income`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching admin income:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result: IncomeResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching admin income:", error);
    throw error;
  }
};

export const fetchInventoryReport = async (): Promise<InventoryReportResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/reports/inventory`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) { /* ... error handling ... */ }
    return response.json();
  } catch (error) { /* ... error handling ... */ throw error; }
};

export const fetchEODReport = async (date: string): Promise<EODReportResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/reports/eod?report_date=${date}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) { /* ... error handling ... */ }
    return response.json();
  } catch (error) { /* ... error handling ... */ throw error; }
};

export const fetchTherapistMonthlyReport = async (year: number, month: number): Promise<TherapistMonthlyReportResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/reports/therapist-monthly?year=${year}&month=${month}`, {
      headers: getAuthHeaders(),
    });
    if (!response.ok) { /* ... error handling ... */ }
    return response.json();
  } catch (error) { /* ... error handling ... */ throw error; }
};

export const fetchCalendarEvents = async (calendarId: string,startDate?: string,endDate?: string): Promise<CalendarEvent[]> => {
  try {
    let url = `${API_BASE_URL}/api/admin/calendar-events?calendar_id=${calendarId}`;
    if (startDate) url += `&start_date=${startDate}`;
    if (endDate) url += `&end_date=${endDate}`;

    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching calendar events:", errorData);
      throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
    }

    const result: CalendarEvent[] = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching calendar events:", error);
    throw error;
  }
};

export const createShareablePaymentLink = async (payload: CreateShareablePaymentLinkRequest): Promise<ShareablePaymentLinkResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/create-shareable-payment-link`, {
      method: 'POST',
      headers: getAuthHeaders(), // Use your existing authentication headers
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Handle HTTP errors (e.g., 400, 401, 500)
      if (response.status === 401) {
        removeAdminAuthToken(); // Clear token if unauthorized
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error creating shareable payment link:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: ShareablePaymentLinkResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error creating shareable payment link:", error);
    throw error; // Re-throw to allow component to catch and display
  }
};

export const updateBookingPaymentLink = async (bookingId: number, payload: UpdatePaymentLinkRequest): Promise<UpdatePaymentLinkResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/admin/bookings/${bookingId}/update-payment-link`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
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

export const fetchClientsWithTherapists = async (searchQuery?: string): Promise<ClientBookingDetail[]> => {
  try {
    let url = `${API_BASE_URL}/api/admin/clients-with-therapists`;
    if (searchQuery) url += `?name=${searchQuery}`;
    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching client-therapist data:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: ClientBookingDetail[] = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching client-therapist data:", error);
    throw error;
  }
};

export const searchClients = async (searchQuery?: string ): Promise<PatientDetail[]> => {
  try {
    let url = `${API_BASE_URL}/api/admin/search-clients`;
    if (searchQuery) url += `?name=${searchQuery}`;
    const response = await fetch(url, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 401) {
        removeAdminAuthToken();
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error fetching client data:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: PatientDetail[] = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error fetching client data:", error);
    throw error;
  }
};

export const createNewShareablePaymentLink = async (payload: PaymentLinkPayload): Promise<PaymentLinkResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/payment/generate-link`, {
      method: 'POST',
      headers: getAuthHeaders(), // Use your existing authentication headers
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      // Handle HTTP errors (e.g., 400, 401, 500)
      if (response.status === 401) {
        removeAdminAuthToken(); // Clear token if unauthorized
        throw new Error("Unauthorized. Please log in again.");
      }
      const errorData = await response.json();
      console.error("Error creating shareable payment link:", errorData);
      throw new Error(errorData.detail || errorData.message || `HTTP error! status: ${response.status}`);
    }

    const result: PaymentLinkResponse = await response.json();
    return result;
  } catch (error) {
    console.error("Network or unexpected error creating shareable payment link:", error);
    throw error; // Re-throw to allow component to catch and display
  }
};