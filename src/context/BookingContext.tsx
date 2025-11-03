import React, { createContext, useContext, useState } from 'react';
import { Service, Therapist, TimeSlot, BookingType, ClientInfo, Location } from '../types';

interface BookingContextType {
  currentStep: number;
  bookingType: BookingType | null;
  selectedLocation: Location | null;
  selectedService: Service | null;
  selectedTherapist: Therapist | null;
  selectedTimeSlot: TimeSlot | null;
  clientInfo: ClientInfo;
  termsAccepted: boolean;
  paymentComplete: boolean;
  
  setCurrentStep: (step: number) => void;
  setBookingType: (type: BookingType) => void;
  setSelectedLocation: (location: Location | null) => void;
  setSelectedService: (service: Service | null) => void;
  setSelectedTherapist: (therapist: Therapist | null) => void;
  setSelectedTimeSlot: (timeSlot: TimeSlot | null) => void;
  setClientInfo: (info: Partial<ClientInfo>) => void;
  setTermsAccepted: (accepted: boolean) => void;
  setPaymentComplete: (complete: boolean) => void;
  resetBooking: () => void;
}

const defaultClientInfo: ClientInfo = {
  fullName: '',
  email: '',
  mobile: '',
  notes: '',
  termsAccepted: true,
  age: '',
  state: '',
  city: '',
  sessionType: ''
};

const BookingContext = createContext<BookingContextType | undefined>(undefined);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within a BookingProvider');
  }
  return context;
};

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [bookingType, setBookingType] = useState<BookingType | null>(null);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedTherapist, setSelectedTherapist] = useState<Therapist | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<TimeSlot | null>(null);
  const [clientInfo, setClientInfo] = useState<ClientInfo>(defaultClientInfo);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [paymentComplete, setPaymentComplete] = useState(false);

  const updateClientInfo = (info: Partial<ClientInfo>) => {
    setClientInfo(prev => ({ ...prev, ...info }));
  };

  const resetBooking = () => {
    setCurrentStep(1);
    setBookingType(null);
    setSelectedLocation(null);
    setSelectedService(null);
    setSelectedTherapist(null);
    setSelectedTimeSlot(null);
    setClientInfo(defaultClientInfo);
    setTermsAccepted(false);
    setPaymentComplete(false);
  };

  const value = {
    currentStep,
    bookingType,
    selectedLocation,
    selectedService,
    selectedTherapist,
    selectedTimeSlot,
    clientInfo,
    termsAccepted,
    paymentComplete,
    
    setCurrentStep,
    setBookingType,
    setSelectedLocation,
    setSelectedService,
    setSelectedTherapist,
    setSelectedTimeSlot,
    setClientInfo: updateClientInfo,
    setTermsAccepted,
    setPaymentComplete,
    resetBooking
  };

  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
};