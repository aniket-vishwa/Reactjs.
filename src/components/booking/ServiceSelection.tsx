import React, { useState, useEffect } from 'react';
import { useBooking } from '../../context/BookingContext';
import { fetchAllServices } from '../../services/api'; // Adjust path
import { Service } from '../../types'; // Adjust path
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Loader2, XCircle, Frown } from 'lucide-react';

const ServiceSelection: React.FC = () => {
  const { bookingType, selectedService, setSelectedService, setCurrentStep } = useBooking();

  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    const getServices = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchAllServices();
        setServices(data);
      } catch (err: any) {
        console.error("Failed to fetch services:", err);
        setError("Failed to load services. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    getServices();
  }, []);

  const handleSelect = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    setSelectedService(service || null);
  };

  const handleBack = () => {
    setCurrentStep(bookingType === 'online' ? 1 : 2);
  };

  const handleContinue = () => {
    if (selectedService) {
      setCurrentStep(bookingType === 'online' ? 3 : 4);
    }
  };

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500 mb-4" />
        <p className="text-gray-600 text-lg">Loading available services...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-red-600">
        <XCircle className="h-10 w-10 mb-4" />
        <p className="text-lg font-medium">{error}</p>
        <p className="text-sm text-gray-500 mt-2">Please check your internet connection or try refreshing the page.</p>
      </div>
    );
  }

  if (filteredServices.length === 0 && searchTerm !== '') {
    return (
      <div className="text-center py-10">
        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Matching Services Found</h2>
        <p className="text-gray-600">No services match your search for "{searchTerm}". Please try a different term.</p>
        <div className="mt-6 w-full max-w-md mx-auto">
          <input
            type="text"
            placeholder="Search services..."
            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex justify-between mt-8 w-full max-w-md mx-auto">
          <Button variant="outline" onClick={handleBack}>
            Back
          </Button>
        </div>
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-10">
        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">No Services Available</h2>
        <p className="text-gray-600">It seems there are no therapy services currently listed. Please check back later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Container for title and search bar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-gray-800">Select a Service</h2>
          <p className="text-gray-600 mt-2 md:mt-0">
            Choose the type of therapy session that best fits your needs.
          </p>
        </div>
        {/* Search Bar */}
        <div className="w-full md:w-1/3 mt-4 md:mt-0"> {/* Adjust width as needed */}
          <input
            type="text"
            placeholder="Search services..."
            className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filteredServices.map((service) => (
          <Card
            key={service.id}
            onClick={() => handleSelect(service.id)}
            selected={selectedService?.id === service.id}
            className="p-4 flex flex-col h-full"
          >
            <div>
              <p className="text-gray-600 text-sm mb-3">{service.name.split('(')[0]}</p>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex justify-between mt-8">
        <Button
          variant="outline"
          onClick={handleBack}
        >
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedService}
        >
          Continue
        </Button>
      </div>
    </div>
  );
};

export default ServiceSelection;