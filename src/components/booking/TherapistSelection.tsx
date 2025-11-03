import React, { useEffect, useState } from 'react';
import { useBooking } from '../../context/BookingContext';
import { fetchTherapists, fetchAllServices } from '../../services/api';
import { Therapist, Service } from '../../types';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Loader2, XCircle, Frown, ChevronRight, Star, Clock, IndianRupee } from 'lucide-react';
const categories = ["All", "Psychologist", "Psychiatrist", "Counsellor", "Nutritionist"];




const TherapistSelection: React.FC = () => {
  // --- All existing logic, state, and handlers remain unchanged ---
  const {
    bookingType,
    selectedLocation,
    selectedTherapist,
    setSelectedTherapist,
    setSelectedService,
    setCurrentStep
  } = useBooking();
  
const [selectedCategory, setSelectedCategory] = useState("All");

  const [availableTherapists, setAvailableTherapists] = useState<Therapist[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);
  
  useEffect(() => {
    const getData = async () => {
      setLoading(true);
      setError(null);
      try {
        const servicesData = await fetchAllServices();
        setAllServices(servicesData);

        const fetchedTherapists = await fetchTherapists();
        let filtered = fetchedTherapists;

        filtered = filtered.filter(therapist => {
          if (bookingType === 'online') {
            return therapist.type === 1;
          } else if (bookingType === 'offline') {
            return therapist.type === 2;
          }
          return false;
        });

        if (bookingType === 'offline' && selectedLocation) {
          const selectedLocationIdString = selectedLocation.id;
          filtered = filtered.filter(therapist =>
            selectedLocationIdString == String(therapist.locations)
          );
        }

        setAvailableTherapists(filtered);
      } catch (err: any) {
        console.error("Failed to fetch data for therapists:", err);
        setError("Failed to load therapists. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [bookingType, selectedLocation]);

  // ✅ Filtered therapists based on selected category
  // ✅ Corrected filter logic
const filteredTherapists = availableTherapists.filter((therapist) => {
  if (selectedCategory === "All") return true;
  if (!therapist.title) return false;

  const title = therapist.title.toLowerCase().trim();
  const category = selectedCategory.toLowerCase().trim();

  return (
    title.includes(category) || 
    therapist.name?.toLowerCase().includes(category)
  );
});

  

  const handleSelectTherapist = (therapistId: string) => {
    const therapist = availableTherapists.find(t => String(t.id) === String(therapistId));
    if (therapist) {
      const therapistWithoutTitle = {
        ...therapist,
        //name: therapist.name.split('.')[1].trim()
      };
      setSelectedTherapist(therapistWithoutTitle);
    } else {
      setSelectedTherapist(null);
    }

    const defaultService = allServices.find(s => String(s.id) === '1');
    if (defaultService) {
      setSelectedService(defaultService);
    } else {
      console.warn("Default service with ID 1 not found!");
      setSelectedService(null);
    }
    handleContinue();    
  };

  const handleBack = () => {
    setCurrentStep(bookingType === 'online' ? 1 : 2);
  };

  const handleContinue = () => {
    if (selectedTherapist) {
      setCurrentStep(bookingType === 'online' ? 3 : 4);
    }
  };
  
  const getServiceObjects = (serviceIds: (string | number)[] | undefined): Service[] => {
    if (!allServices.length || !serviceIds || serviceIds.length === 0) return [];
    
    return serviceIds.map(id => {
        const service = allServices.find(s => String(s.id) === String(id));
        return service;
    }).filter((service): service is Service => service !== undefined && service !== null);
  };

  // Loading State
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-8 px-4">
        <Loader2 className="h-8 w-8 sm:h-10 sm:w-10 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600 text-base sm:text-lg text-center">Finding therapists for your selection...</p>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] py-8 px-4 text-red-600">
        <XCircle className="h-8 w-8 sm:h-10 sm:w-10 mb-4" />
        <p className="text-base sm:text-lg font-medium text-center mb-2">{error}</p>
        <p className="text-sm text-gray-500 text-center">Please check your internet connection or try refreshing the page.</p>
      </div>
    );
  }

  // Validation States
  if (!bookingType) {
    return (
      <div className="text-center py-8 px-4">
        <Frown className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">Booking Type Not Selected</h2>
        <p className="text-gray-600 mb-4">Please go back and select a booking type.</p>
        <Button variant="outline" onClick={handleBack} className="mt-4">
          Select Booking Type
        </Button>
      </div>
    );
  }

  if (bookingType === 'offline' && !selectedLocation) {
    return (
      <div className="text-center py-8 px-4">
        <Frown className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-2">Location Not Selected</h2>
        <p className="text-gray-600 mb-4">For offline bookings, please go back and select a location first.</p>
        <Button variant="outline" onClick={handleBack} className="mt-4">
          Select Location
        </Button>
      </div>
    );
  }
  
  if (availableTherapists.length === 0) {
    return (
      <div className="text-center py-8 px-4 font-sans">
        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Therapists Found</h2>
        <p className="text-gray-600 max-w-md mx-auto">
          We couldn't find any therapists for your criteria
          {bookingType === 'offline' && selectedLocation && ` at ${selectedLocation.name}`}.
          Please try another selection.
        </p>
         <Button variant="outline" onClick={handleBack} className="mt-6">
          Go Back
        </Button>
      </div>
    );
  }

  // --- JSX with NEW Single Responsive Layout ---
  return (
    <div className="space-y-6 font-sans">
      <header className="text-center sm:text-left px-4">
        <h2 className="text-2xl md:text-3xl font-semibold text-gray-800">
          Select Your Therapist
        </h2>
        <p className="text-gray-600 mt-2">
          Choose the professional you'd prefer for your session
          {/* Category Filter Buttons */}
<div className="flex flex-wrap gap-3 justify-center sm:justify-start mt-4 mb-6">
  {categories.map((category) => (
    <button
      key={category}
      onClick={() => setSelectedCategory(category)}
      className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
        selectedCategory === category
          ? "bg-blue-600 text-white border-blue-600"
          : "bg-white text-gray-700 border-gray-300 hover:bg-blue-50"
      }`}
    >
      {category}
    </button>
  ))}
</div>

          {bookingType === 'offline' && selectedLocation && (
            <span className="font-medium"> at {selectedLocation.name}</span>
          )}
        </p>
      </header>

      

      {/* Therapists Grid */}

      
      <div className="grid gap-3 sm:gap-4">
        
       {filteredTherapists.map((therapist) => (

          <Card
            key={therapist.id}
            onClick={() => handleSelectTherapist(therapist.id)}
            selected={selectedTherapist?.id === therapist.id}
            className="cursor-pointer hover:shadow-lg transition-all duration-200 border-2 border-transparent hover:border-blue-100"
          >
            {/* Mobile Layout */}
            <div className="block sm:hidden flex items-center gap-3 p-3 sm:p-4 bg-white rounded-lg border border-gray-200">
              {/* Image - Responsive sizing */}
              <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 rounded-lg overflow-hidden">
                <img
                  src={`https://reflectwithinapi.datavoice.co.in/get_specific_image/${therapist.image_url}`}
                  alt={therapist.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Info Block - Responsive text and spacing */}
              <div className="flex-grow min-w-0 space-y-1 sm:space-y-2">
                <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                  {therapist.name}
                </h3>
                <p className="text-primary text-xs sm:text-sm truncate">
                  {therapist.title}
                </p>
                
                {/* Stats - Responsive layout */}
                <div className="flex flex-col xs:flex-row xs:items-center gap-1 sm:gap-2 mt-1 sm:mt-2">
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                    <span className="text-gray-700 text-xs sm:text-sm">
                      {therapist.bio.split('|')[2]}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <IndianRupee className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 flex-shrink-0" />
                    <span className="font-medium text-gray-800 text-xs sm:text-sm">
                      {therapist.price}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chevron - Responsive sizing and spacing */}
              <div className="flex-shrink-0 self-center ml-1 sm:ml-2">
                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6 text-gray-400" />
              </div>
            </div>

            {/* Desktop Layout */}
            <div className="hidden sm:flex flex-col md:flex-row gap-4 md:gap-6">
              {/* Therapist Image - Desktop */}
              <div className="flex-shrink-0 w-full md:w-48 h-48 md:h-auto rounded-lg overflow-hidden">
                <img
                  src={`https://reflectwithinapi.datavoice.co.in/get_specific_image/${therapist.image_url}`}
                  alt={therapist.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Therapist Info - Desktop */}
              <div className="flex-grow min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h3 className="text-lg font-medium text-gray-800">{therapist.name}</h3>
                    <p className="text-sm text-blue-600">{therapist.title}</p>
                    </div>
                  {selectedTherapist?.id === therapist.id && (
                    <div className="flex items-center gap-1 text-green-600">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="text-sm font-medium">Selected</span>
                    </div>
                  )}
                </div>
                
                <p className="text-sm text-gray-600 mb-2">{therapist.specialization}</p>
                <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                  {therapist.bio.split('|')[0]}
                </p>

                {/* Stats Row - Desktop */}
                <div className="flex flex-wrap gap-4 mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">Experience:</span>
                    <span className="text-sm font-medium text-gray-800">
                      {therapist.bio.split('|')[2]}
                    </span>
              </div>

                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-700">Consultation:</span>
                    <span className="text-sm font-medium text-gray-800">₹{therapist.price}</span>
                  </div>
                </div>

                {/* Services - Desktop */}
                {Array.isArray(therapist.offered_service_ids) && therapist.offered_service_ids.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs font-medium text-gray-700 mb-2">Deals with:</p>
                    <div className="flex flex-wrap gap-2">
                      {getServiceObjects(therapist.offered_service_ids).slice(0, 3).map(service => (
                        <span
                          key={service.id}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800"
                        >
                          {service.name.split('(')[0].trim()}
                        </span>
                      ))}
                      {getServiceObjects(therapist.offered_service_ids).length > 3 && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          +{getServiceObjects(therapist.offered_service_ids).length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>
      
      {/* Navigation Buttons */}
      <div className="flex flex-col-reverse sm:flex-row gap-3 sm:gap-4 justify-between pt-4 sm:pt-6 border-t border-gray-200">
        <Button
          variant="outline"
          onClick={handleBack}
          className="w-full sm:w-auto"
        >
             Back
          </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedTherapist}
          className="w-full sm:w-auto"
        >
          Continue
        </Button>
      </div>
    </div>
  );
};

export default TherapistSelection;