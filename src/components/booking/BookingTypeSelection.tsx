import React, { useEffect } from 'react';
import { useBooking } from '../../context/BookingContext';
import { BookingType } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Video, MapPin } from 'lucide-react';


const BookingTypeSelection: React.FC = () => {
  const { bookingType, setBookingType, setCurrentStep } = useBooking();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  // All logic remains the same
  const handleSelect = (type: BookingType) => {
    setBookingType(type);
  };

  const handleContinue = () => {
    if (bookingType) {
      setCurrentStep(2);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      <header>
        {/* Responsive heading for better fit on small screens */}
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">How would you like to meet?</h2>
        <p className="text-gray-600">
          Choose between a virtual video meeting or an in-person session at one of our locations.
        </p>
      </header>

      {/* Grid is already responsive: stacks to 1 column on mobile, 2 on medium+ screens */}
      <main className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <Card
          onClick={() => handleSelect('online')}
          selected={bookingType === 'online'}
          className="p-6 h-full border-2 border-transparent transition-all duration-200"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mb-4">
              <Video className="h-8 w-8 text-primary-dark" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">Online Session</h3>
            <p className="text-gray-600">
              Meet with your therapist via a secure video call from the comfort of your own space.
            </p>
            <div className="mt-4 text-sm text-gray-500">
              <ul className="space-y-1 text-left w-full max-w-xs mx-auto">
                <li>• Convenient access from anywhere</li>
                <li>• No travel time required</li>
                <li>• Secure, private connection</li>
              </ul>
            </div>
          </div>
        </Card>

        <Card
          onClick={() => handleSelect('offline')}
          selected={bookingType === 'offline'}
          className="p-6 h-full border-2 border-transparent transition-all duration-200"
        >
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-primary-light rounded-full flex items-center justify-center mb-4">
              <MapPin className="h-8 w-8 text-primary-dark" />
            </div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">In-Person Session</h3>
            <p className="text-gray-600">
              Visit one of our locations for a face-to-face session in a comfortable, private environment.
            </p>
            <div className="mt-4 text-sm text-gray-500">
              <ul className="space-y-1 text-left w-full max-w-xs mx-auto">
                <li>• Personal face-to-face interaction</li>
                <li>• Calm, therapeutic office setting</li>
                <li>• Complete privacy and confidentiality</li>
              </ul>
            </div>
          </div>
        </Card>
      </main>

      {/* Responsive button container */}
      <footer className="flex justify-end pt-4">
        <Button
          onClick={handleContinue}
          disabled={!bookingType}
          // Button is full-width on mobile and auto-width on larger screens
          className="w-full sm:w-auto"
        >
          Continue
        </Button>
      </footer>
    </div>
  );
};

export default BookingTypeSelection;