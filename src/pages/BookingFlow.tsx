// BookingFlow.tsx
import React from 'react';
import { useBooking } from '../context/BookingContext';
import BookingTypeSelection from '../components/booking/BookingTypeSelection';
import LocationSelection from '../components/booking/LocationSelection';
import TherapistSelection from '../components/booking/TherapistSelection';
import DateTimeSelection from '../components/booking/DateTimeSelection';
import ClientInfoForm from '../components/booking/ClientInfoForm';
import PaymentStep from '../components/booking/PaymentStep';
// import Confirmation from '../components/booking/Confirmation'; // REMOVE this import
import ProgressBar from '../components/ui/ProgressBar';
import { Loader2 } from 'lucide-react';

const BookingFlow: React.FC = () => {
  const { currentStep, bookingType } = useBooking();

  // Define steps for ProgressBar. Note: Confirmation is no longer a step here.
  const steps = bookingType === 'online' 
    ? [
        { id: 1, label: 'Booking Type' },
        // { id: 2, label: 'Service' },
        { id: 2, label: 'Therapist' },
        { id: 3, label: 'Date & Time' },
        { id: 4, label: 'Your Details' },
        { id: 5, label: 'Payment' },
        // { id: 7, label: 'Confirmation' } // REMOVED
      ]
    : [
        { id: 1, label: 'Booking Type' },
        { id: 2, label: 'Location' },
        // { id: 3, label: 'Service' },
        { id: 3, label: 'Therapist' },
        { id: 4, label: 'Date & Time' },
        { id: 5, label: 'Your Details' },
        { id: 6, label: 'Payment' },
        // { id: 8, label: 'Confirmation' } // REMOVED
      ];

  const renderStep = () => {
    // Determine the max step ID before confirmation
    const maxBookingStep = bookingType === 'online' ? 6 : 7; 

    // If currentStep exceeds the max booking step, it means we've successfully
    // submitted payment and are waiting for the redirect to /booking-confirmation.
    // Or, if currentStep is out of bounds, default to the first step.
    if (currentStep > maxBookingStep) {
        // You might want to show a "Redirecting..." message here,
        // though the backend redirect should be fast.
        return (
            <div className="text-center py-10">
                <Loader2 className="h-10 w-10 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-gray-600">Processing payment and redirecting...</p>
            </div>
        );
    }

    if (bookingType === 'online') {
      switch (currentStep) {
        case 1:
          return <BookingTypeSelection />;
        case 2:
          return <TherapistSelection />;
        case 3:
          return <DateTimeSelection />;
        case 4:
          return <ClientInfoForm />;
        case 5:
          return <PaymentStep />;
        default:
          return <BookingTypeSelection />; // Default to first step if currentStep is invalid
      }
    } else { // Offline booking
      switch (currentStep) {
        case 1:
          return <BookingTypeSelection />;
        case 2:
          return <LocationSelection />;
        case 3:
          return <TherapistSelection />;
        case 4:
          return <DateTimeSelection />;
        case 5:
          return <ClientInfoForm />;
        case 6:
          return <PaymentStep />;
        default:
          return <BookingTypeSelection />; // Default to first step if currentStep is invalid
      }
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-semibold text-center mb-2 text-primary">
        Book Your Therapy Session
      </h1>
      <p className="text-center text-gray-600 mb-8">
        Schedule your appointment in a few simple steps
      </p>
      
      {/* ProgressBar should only show for the active booking steps, not after payment */}
      {((bookingType === 'online' && currentStep <= 6) || 
        (bookingType === 'offline' && currentStep <= 7)) && (
        <ProgressBar steps={steps} currentStep={currentStep} />
      )}
      
      <div className="mt-8 bg-white rounded-lg shadow-lg p-6 transition-all duration-300">
        {renderStep()}
      </div>
    </div>
  );
};

export default BookingFlow;