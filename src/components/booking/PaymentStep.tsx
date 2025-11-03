import React, { useState, useEffect } from 'react';
import { useBooking } from '../../context/BookingContext';
import Button from '../ui/Button';
import { IndianRupee, Lock, Loader2, CheckCircle } from 'lucide-react';
import { confirmBooking, updateBookingPaymentLink } from '../../services/api';
import { baseUrl as API_BASE_URL } from '../../Urls';

const PaymentStep: React.FC = () => {
  const {
    bookingType,
    selectedLocation,
    selectedService,
    selectedTherapist,
    selectedTimeSlot,
    clientInfo,
    setCurrentStep
  } = useBooking();

  // --- All existing logic, state, and handlers remain unchanged ---
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const formatDate = (dateStr: string | undefined): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  };

  const formatTime = (timeStr: string | undefined): string => {
    if (!timeStr) return 'N/A';
    const [hour, minute] = timeStr.split(':');
    const hourNum = parseInt(hour, 10);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return `${hour12}:${minute} ${period}`;
  };

  const handleBookingSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrors({});

    try {
      const confirmationPayload = {
        therapist_id: selectedTherapist ? parseInt(selectedTherapist.id.toString()) : 0,
        booking_date: selectedTimeSlot ? selectedTimeSlot.date : '',
        booking_time_slot_start: selectedTimeSlot ? selectedTimeSlot.start_time : '00:00',
        client_full_name: clientInfo ? clientInfo.fullName : 'N/A',
        client_email: clientInfo ? clientInfo.email : 'N/A',
        client_mobile: clientInfo ? clientInfo.mobile : 'N/A',
        client_note: clientInfo?.notes ?? '',
        city: clientInfo?.city ?? '',
        state: clientInfo?.state ?? '',
        terms_accepted: true,
        booking_type: (bookingType ?? 'online').toUpperCase() as 'ONLINE' | 'OFFLINE',
        location_id: bookingType === 'offline' && selectedLocation ? String(selectedLocation.id) : 0,
        payment_transaction_id: '',
        therapist_email: selectedTherapist?.email || 'N/A',
        amount: selectedTherapist?.price ? parseInt(selectedTherapist?.price) : 0
      };

      const confirmationResponse = await confirmBooking(confirmationPayload);

      if (!confirmationResponse || !confirmationResponse.booking_id) {
        throw new Error(confirmationResponse.message || 'Failed to create booking. Please try again.');
      }
      
      const bookingId = Number(confirmationResponse.booking_id);

      
      const paymentGatewayPayload = {
        amount: selectedTherapist?.price ? parseInt(selectedTherapist.price) : 1,
        currency: 'INR',
        description: `Booking for ${selectedService?.name || 'session'} with ${selectedTherapist?.name || 'therapist'}`,
        customer_name: clientInfo ? clientInfo.fullName : 'N/A',
        customer_email: clientInfo ? clientInfo.email : 'N/A',
        customer_phone: clientInfo ? clientInfo.mobile : 'N/A',
        booking_id: bookingId
      };

      const paymentResponse = await fetch(`${API_BASE_URL}/api/payment/generate-link`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(paymentGatewayPayload),
      });
      
      const paymentResponseData = await paymentResponse.json();

      if (paymentResponse.ok && paymentResponseData.short_url) {
        await updateBookingPaymentLink(bookingId, { payment_link_url: paymentResponseData.short_url, razorpay_payment_link_id: paymentResponseData.payment_link_id});
        if (bookingType === 'online') {
          window.location.href = paymentResponseData.short_url;        
        } else {
          window.location.href = `/payment-status?razorpay_payment_id=&razorpay_payment_link_id=${paymentResponseData.payment_link_id}&razorpay_payment_link_reference_id=&razorpay_payment_link_status=pending&razorpay_signature=`;
        }
      } else {
        throw new Error('Failed to generate payment link. Please contact support.');
      }
    } catch (error: any) {
      console.error('Network or unexpected error during booking submission:', error);
      setErrors({ general: error.message || 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!selectedTherapist || !selectedTimeSlot || !clientInfo) {
    return (
      <div className="text-center py-10 text-gray-700">
        <h2 className="text-xl font-semibold mb-2">Booking Information Missing</h2>
        <p>It looks like some required booking details are not selected. Please go back to complete all steps.</p>
        <Button onClick={() => setCurrentStep(1)} className="mt-4">
          Start Over
        </Button>
      </div>
    );
  }

  const servicePrice = selectedTherapist.price ?? 'N/A';
  const serviceDuration = 60;
  const isOnlineBooking = bookingType === 'online';
  const buttonText = isOnlineBooking ? 'Pay Now' : 'Confirm Booking';
  const buttonIcon = isOnlineBooking ? <IndianRupee className="h-5 w-5 mr-2" /> : <CheckCircle className="h-5 w-5 mr-2" />;
  const processingText = isOnlineBooking ? 'Redirecting to Payment...' : 'Confirming...';

  return (
    <form onSubmit={handleBookingSubmission} className="space-y-8 font-sans">
      <header>
        {/* Responsive heading size */}
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
          {isOnlineBooking ? 'Confirm Payment' : 'Confirm Booking'}
        </h2>
        <p className="text-gray-600 mt-2">
          {isOnlineBooking
            ? 'Please review your booking details and click "Pay Now" to proceed.'
            : 'Please review your details and click "Confirm Booking" to finalize your session.'}
        </p>
      </header>

      {/* Responsive grid: stacks on mobile, two columns on desktop */}
      <main className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Section 1: Booking Summary */}
        <section className="bg-gray-50 p-4 md:p-6 rounded-lg">
          <h3 className="text-lg font-medium text-gray-800 mb-4">Booking Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Session Type:</span>
              <span className="font-medium text-right">{isOnlineBooking ? 'Online Video Session' : 'In-Person Session'}</span>
            </div>
            {!isOnlineBooking && selectedLocation && (
              <div className="flex justify-between">
                <span className="text-gray-600">Location:</span>
                <span className="font-medium text-right">{selectedLocation.name}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-600">Therapist:</span>
              <span className="font-medium text-right">{selectedTherapist.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Date:</span>
              <span className="font-medium text-right">{formatDate(selectedTimeSlot.date)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Time:</span>
              <span className="font-medium text-right">{formatTime(selectedTimeSlot.start_time)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duration:</span>
              <span className="font-medium text-right">{serviceDuration} minutes</span>
            </div>
            <div className="pt-3 mt-3 border-t border-gray-200">
              <div className="flex justify-between text-base font-semibold">
                <span>Total:</span>
                <span className="text-primary">₹{servicePrice}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Payment/Confirmation Call-to-Action */}
        <section className="bg-white p-4 md:p-6 rounded-lg border border-gray-200 flex flex-col items-center justify-center text-center">
          {isOnlineBooking ? (
            <>
              <Lock className="h-10 w-10 text-green-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800">Secure Payment</h3>
              <p className="text-gray-600 mt-2 text-sm">
                You will be securely redirected to our payment partner to complete your transaction.
              </p>
            </>
          ) : (
            <>
              <CheckCircle className="h-10 w-10 text-blue-600 mb-3" />
              <h3 className="text-lg font-semibold text-gray-800">Confirm Your Booking</h3>
              <p className="text-gray-600 mt-2 text-sm">
                The amount of ₹{servicePrice} will be collected during your visit.
              </p>
            </>
          )}
          
          <div className="w-full mt-6">
            {errors.general && (
              <p className="mb-4 text-sm text-red-500 text-center">{errors.general}</p>
            )}

            {/* The button is already responsive with w-full and sm:w-auto */}
            <Button type="submit" disabled={isProcessing} className="w-full sm:w-auto px-8 py-3 text-base">
              {isProcessing ? (
                <span className="flex items-center justify-center">
                  <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" />
                  {processingText}
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  {buttonIcon} {buttonText}
                </span>
              )}
            </Button>
            <p className="text-xs text-gray-500 mt-4">
              Beyond the scheduled 60-minute session, additional charges apply for every 15-minute interval.
          </p>
          </div>
        </section>
      </main>
    </form>
  );
};

export default PaymentStep;