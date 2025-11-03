import React, { useState, useEffect } from 'react';
import { useBooking } from '../../context/BookingContext';
import { fetchAllLocations } from '../../services/api'; 
import { Location } from '../../types'; 
import Card from '../ui/Card';
import Button from '../ui/Button';
import { MapPin, Phone, Loader2, XCircle, Frown } from 'lucide-react'; 

const LocationSelection: React.FC = () => {
  const { selectedLocation, setSelectedLocation, setCurrentStep } = useBooking();

  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // --- All logic, including useEffect, remains unchanged ---
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  useEffect(() => {
    const getLocations = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllLocations();
        setLocations(data);
      } catch (err: any) {
        console.error("Failed to fetch locations:", err);
        setError("Failed to load locations. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    getLocations();
  }, []);

  const handleSelect = (locationId: string) => {
    const location = locations.find(l => l.id === locationId);
    setSelectedLocation(location || null);
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleContinue = () => {
    if (selectedLocation) {
      setCurrentStep(3);
    }
  };

  // --- Loading and Error states are already responsive ---
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 font-sans">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-gray-600 text-lg">Loading available locations...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-600 font-sans">
        <XCircle className="h-10 w-10 mb-4" />
        <p className="text-lg font-medium">{error}</p>
        <p className="text-sm text-gray-500 mt-2">Please check your internet connection or try again.</p>
      </div>
    );
  }

  if (locations.length === 0) {
    return (
      <div className="text-center py-10 font-sans">
        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Locations Available</h2>
        <p className="text-gray-600">It seems there are no therapy centers currently listed. Please check back later.</p>
      </div>
    );
  }

  // --- JSX with refined responsive classes ---
  return (
    <div className="space-y-8 font-sans">
      <header>
        {/* Responsive heading for better balance on mobile */}
        <h2 className="text-xl md:text-2xl font-semibold text-gray-800">Select Location</h2>
        <p className="text-gray-600 mt-2">
          Choose the therapy center most convenient for you.
        </p>
      </header>

      {/* Grid is already responsive, but gap is now adaptive */}
      <main className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        {[...locations].reverse().map((location) => (
          <Card
            key={location.id}
            onClick={() => handleSelect(location.id)}
            selected={selectedLocation?.id === location.id}
            className="overflow-hidden h-full"
          >
            <div className="relative h-48 overflow-hidden">
              <img
                src={`https://reflectwithinapi.datavoice.co.in/get_location_image/${location.id}.png`}
                alt={location.name}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="p-4">
              <h3 className="text-lg font-medium text-gray-800 mb-2">{location.name}</h3>
              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{location.description}</p>
              <div className="space-y-2 text-sm text-gray-700">
                <div className="flex items-start">
                  <MapPin className="h-4 w-4 text-primary mt-0.5 mr-2 flex-shrink-0" />
                  <span>{location.address}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="h-4 w-4 text-primary mr-2" />
                  <span>+91 8928-467-288</span>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </main>

      {/* Responsive button container: stacks on mobile, row on larger screens */}
      <footer className="flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-3 pt-4">
        <Button
          variant="outline"
          onClick={handleBack}
          className="w-full sm:w-auto" // Full-width on mobile, auto on larger screens
        >
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedLocation}
          className="w-full sm:w-auto" // Full-width on mobile, auto on larger screens
        >
          Continue
        </Button>
      </footer>
    </div>
  );
};

export default LocationSelection;