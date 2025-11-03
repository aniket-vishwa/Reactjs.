import React, { useEffect, useState, useCallback, useRef } from 'react';
import { useBooking } from '../../context/BookingContext';
import Button from '../ui/Button';
import { Check, Calendar, MapPin, Video, ArrowRight, Loader2, XCircle } from 'lucide-react';
// Make sure this API function returns the 'data' object from the response
import { getRazorpayDetails } from '../../services/api'; 
import { useLocation, useNavigate } from 'react-router-dom';

// A simplified type for the flat API response data
interface BookingData {
  booking_id: number;
  client_email: string;
  booking_date: string;
  booking_time_slot_start: string;
  therapist_name?: string; // Therapist name is not in the API response, so it's optional
  booking_type: 'ONLINE' | 'OFFLINE';
  google_meet_link?: string; // Not in response
  location_name?: string; // Not in response
  location_address?: string; // Not in response
  // Add any other fields you need from the flat response
}


const Confirmation: React.FC = () => {
  const { resetBooking } = useBooking();
  const location = useLocation();
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [fullBookingData, setFullBookingData] = useState<BookingData | null>(null);
  
  const [razorpayPaymentId, setRazorpayPaymentId] = useState<string | null>(null);
  const [razorpayLinkStatus, setRazorpayLinkStatus] = useState<string | null>(null);

  const hasFetchedRef = useRef(false);

  const formatDate = useCallback((dateStr: string | undefined): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  }, []);

  const formatTime = useCallback((timeStr: string | undefined): string => {
    if (!timeStr) return 'N/A';
    const [hour, minute] = timeStr.split(':');
    const hourNum = parseInt(hour, 10);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return `${hour12}:${minute} ${period}`;
  }, []);

  useEffect(() => {
    if (hasFetchedRef.current) {
      return;
    }
    hasFetchedRef.current = true;

    const queryParams = new URLSearchParams(location.search);
    const paymentLinkId = queryParams.get('razorpay_payment_link_id');
    const paymentStatus = queryParams.get('razorpay_payment_link_status');
    const paymentId = queryParams.get('razorpay_payment_id');

    setRazorpayLinkStatus(paymentStatus);
    setRazorpayPaymentId(paymentId);

    const fetchPaymentDetails = async () => {
      if (!paymentStatus || !paymentLinkId) {
        setError("Payment was unsuccessful or the payment link is invalid.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Assuming getRazorpayDetails returns { data: { ... } }
        const response = await getRazorpayDetails(paymentLinkId,paymentStatus);
        
        setFullBookingData(response.data); // Set the nested 'data' object to state
        resetBooking();

      } catch (err: any) {
        console.error("[Confirmation] Error fetching Razorpay details:", err);
        setError(err.message || "Failed to retrieve booking details. Please contact support.");
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentDetails();

  }, [location.search, resetBooking]);

  const handleBookAnother = () => {
    resetBooking();
    navigate('/');
  };

  const handleGoToHome = () => {
    navigate('/');
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader2 className="h-12 w-12 animate-spin text-blue-500 mb-4" />
        <h2 className="text-xl font-semibold text-gray-800">Verifying your booking...</h2>
        <p className="text-gray-600 mt-2">Please do not close this window.</p>
      </div>
    );
  }

  if (!razorpayLinkStatus || error || !fullBookingData) {
    return (
      <div className="text-center py-10">
        <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          {razorpayLinkStatus !== 'paid' ? 'Payment Failed!' : 'Booking Confirmation Failed!'}
        </h2>
        <p className="text-red-600 mb-4">{error || "Your payment could not be processed."}</p>
        <p className="text-gray-600">Please try again or contact support with Payment ID: {razorpayPaymentId || 'N/A'}</p>
        <div className="mt-6 flex justify-center space-x-4">
          <Button onClick={handleGoToHome}>
            Go to Home Page
          </Button>
        </div>
      </div>
    );
  }

  // If confirmed and no errors, display success summary
  return (
    <div className="text-center space-y-6">
      <div className="flex flex-col items-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
          <Check className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Booking Confirmed!</h2>
        <p className="text-gray-600">
          Your appointment is booked. A confirmation has been sent to {fullBookingData.client_email || 'your email'}.
        </p>
        {fullBookingData.booking_id && (
            <div className="mt-3 py-1 px-3 bg-blue-100 text-blue-800 rounded-md text-sm font-medium">
                Booking Reference: {fullBookingData.booking_id}
            </div>
        )}
        {razorpayPaymentId && (
             <div className="mt-2 py-1 px-3 bg-green-100 text-green-800 rounded-md text-sm font-medium">
                Payment Successful (Payment ID: {razorpayPaymentId})
            </div>
        )}
      </div>

      <div className="bg-gray-50 rounded-lg p-6 mt-6 max-w-md mx-auto">
        <h3 className="text-lg font-medium text-gray-800 mb-4">Appointment Details</h3>
        <div className="space-y-4 text-left">
          <div className="flex items-start">
            <Calendar className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
            <div>
              <p className="font-medium">Date & Time</p>
              <p className="text-gray-600">{formatDate(fullBookingData.booking_date)}</p>
              <p className="text-gray-600">{formatTime(fullBookingData.booking_time_slot_start)}</p>
            </div>
          </div>

          <div className="flex items-start">
            <span className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" role="img" aria-label="therapist">
              👨‍⚕️
            </span>
            <div>
              <p className="font-medium">Therapist</p>
              <p className="text-gray-600">{fullBookingData.therapist_name || 'N/A'}</p>
            </div>
          </div>

          {fullBookingData.booking_type.toLowerCase() === 'online' ? (
            <div className="flex items-start">
              <Video className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <p className="font-medium">Meeting Link</p>
                {fullBookingData.google_meet_link ? (
                  <a href={fullBookingData.google_meet_link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {fullBookingData.google_meet_link}
                  </a>
                ) : (
                  <p className="text-gray-500 italic">Will be sent to your email.</p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Please join the link at your scheduled appointment time.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start">
              <MapPin className="h-5 w-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
              <div>
                <p className="font-medium">Office Location</p>
                <p className="text-gray-600">{fullBookingData.location_name || 'Details in email'}</p>
                <p className="text-gray-600">{fullBookingData.location_address || ''}</p>
                <p className="text-sm text-gray-500 mt-1">
                  Please arrive 10 minutes early for your appointment.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-gray-200 pt-6 space-y-4">
        <p className="text-gray-600">
          Need to reschedule or cancel? Please contact us at least 24 hours in advance.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center space-y-3 sm:space-y-0 sm:space-x-4">
          <Button variant="ghost" onClick={handleBookAnother}>
            Book Another Appointment
          </Button>
          <Button onClick={handleGoToHome}>
            <span className="flex items-center">
              Go to Home Page <ArrowRight className="ml-2 h-4 w-4" />
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Confirmation;