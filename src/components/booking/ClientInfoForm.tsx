// src/components/booking/ClientInfoForm.tsx
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { useBooking } from '../../context/BookingContext';
import Button from '../ui/Button';
import Select, { SingleValue } from 'react-select';

// Import your JSON data
import indiaStatesAndCities from '../../data/indiaStatesAndCities.json'; // Adjust path as needed

// Define the type for the JSON data
interface StatesAndCities {
  [key: string]: string[];
}

const citiesByState: StatesAndCities = indiaStatesAndCities; // Assign imported data

type Option = { label: string; value: string };

const ClientInfoForm: React.FC = () => {
  const {
    bookingType,
    clientInfo,
    setClientInfo,
    setCurrentStep
  } = useBooking();

  // --- ALL LOGIC AND STATE MANAGEMENT REMAINS UNCHANGED ---
  const [localFullName, setLocalFullName] = useState('');
  const [localEmail, setLocalEmail] = useState('');
  const [localMobile, setLocalMobile] = useState('');
  const [localAge, setLocalAge] = useState<number | ''>('');
  const [localState, setLocalState] = useState('');
  const [localCity, setLocalCity] = useState('');
  const [localNotes, setLocalNotes] = useState('');
  const [localTermsAccepted, setLocalTermsAccepted] = useState(false);
  const [localSessionType, setLocalSessionType] = useState<'individual' | 'couple' | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [states, setStates] = useState<string[]>([]);
  const [cities, setCities] = useState<string[]>([]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    setLocalFullName(clientInfo.fullName || '');
    setLocalEmail(clientInfo.email || '');
    setLocalMobile(clientInfo.mobile || '');
    setLocalAge(clientInfo.age ?? '');
    setLocalState(clientInfo.state || '');
    setLocalCity(clientInfo.city || '');
    setLocalNotes(clientInfo.notes || '');
    setLocalTermsAccepted(false); // Always start unchecked
    setLocalSessionType((clientInfo.sessionType as 'individual' | 'couple') || null);

    const loadedStates = Object.keys(citiesByState).sort();
    setStates(loadedStates);

    if (clientInfo.state && citiesByState[clientInfo.state]) {
      setCities(citiesByState[clientInfo.state].sort());
      if (!citiesByState[clientInfo.state].includes(clientInfo.city || '')) {
        setLocalCity('');
      }
    } else {
      setCities([]);
      setLocalCity('');
    }
  }, [clientInfo]);

  useEffect(() => {
    if (localState && citiesByState[localState]) {
      setCities(citiesByState[localState].sort());
      if (!citiesByState[localState].includes(localCity)) {
        setLocalCity('');
      }
    } else {
      setCities([]);
      setLocalCity('');
    }
  }, [localState, localCity]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    switch (name) {
      case 'fullName': setLocalFullName(value); break;
      case 'email': setLocalEmail(value); break;
      case 'mobile': setLocalMobile(value); break;
      case 'age': setLocalAge(value === '' ? '' : parseInt(value, 10)); break;
      case 'notes': setLocalNotes(value); break;
      default: break;
    }
    if (errors[name]) {
      setErrors(prevErrors => {
        const { [name]: _, ...rest } = prevErrors;
        return rest;
      });
    }
  }, [errors]);

  // handlers for state and city using react-select SingleValue type
  const handleStateSelect = useCallback((option: SingleValue<Option>) => {
    const selectedState = option ? option.value : '';
    setLocalState(selectedState);
    setLocalCity(''); // Reset city when state changes
    if (errors.state) {
      setErrors(prevErrors => {
        const { state: _, ...rest } = prevErrors;
        return rest;
      });
    }
  }, [errors]);

  const handleCitySelect = useCallback((option: SingleValue<Option>) => {
    const selectedCity = option ? option.value : '';
    setLocalCity(selectedCity);
    if (errors.city) {
      setErrors(prevErrors => {
        const { city: _, ...rest } = prevErrors;
        return rest;
      });
    }
  }, [errors]);

  const handleTermsChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    setLocalTermsAccepted(checked);
    if (errors.termsAccepted) {
      setErrors(prevErrors => {
        const { termsAccepted: _, ...rest } = prevErrors;
        return rest;
      });
    }
  }, [errors]);

  const handleSessionTypeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const type = e.target.value as 'individual' | 'couple';
    setLocalSessionType(type);
    if (errors.sessionType) {
      setErrors(prevErrors => {
        const { sessionType: _, ...rest } = prevErrors;
        return rest;
      });
    }
  }, [errors]);

  const validateForm = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!localFullName.trim()) newErrors.fullName = 'Full name is required';
    if (!localEmail.trim()) {
        newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+$/.test(localEmail)) {
        newErrors.email = 'Please enter a valid email address';
    }
    if (!localMobile.trim()) {
        newErrors.mobile = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(localMobile)) {
        newErrors.mobile = 'Mobile number must be 10 digits';
    }
    if (localAge === '' || localAge < 1) newErrors.age = 'Age is required';
    if (!localSessionType) newErrors.sessionType = 'Please select a session type';
    if (bookingType === 'online') {
        if (!localState) newErrors.state = 'State is required';
        if (!localCity) newErrors.city = 'City is required';
    }
    if (!localTermsAccepted) newErrors.termsAccepted = 'You must accept the terms and conditions';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [localFullName, localEmail, localMobile, localAge, localState, localCity, localSessionType, localTermsAccepted, bookingType]);

  const handleBack = () => {
    setCurrentStep(bookingType === 'online' ? 3 : 4);
  };

  const handleContinueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      setClientInfo({
        fullName: localFullName,
        email: localEmail,
        mobile: localMobile,
        age: localAge === '' ? undefined : localAge,
        state: localState,
        city: localCity,
        notes: localNotes,
        termsAccepted: localTermsAccepted,
        sessionType: localSessionType || undefined,
      });
      setCurrentStep(bookingType === 'online' ? 5 : 6);
    }
  };

  // --- react-select options ---
  const stateOptions: Option[] = useMemo(() => {
    return states.map(s => ({ label: s, value: s }));
  }, [states]);

  const cityOptions: Option[] = useMemo(() => {
    return cities.map(c => ({ label: c, value: c }));
  }, [cities]);

  // get selected option objects (react-select expects object or null)
  const selectedStateOption = stateOptions.find(o => o.value === localState) || null;
  const selectedCityOption = cityOptions.find(o => o.value === localCity) || null;

  // small style override to integrate with tailwind-ish look (optional)
  const customStyles = {
    control: (provided: any) => ({
      ...provided,
      minHeight: '44px',
      borderRadius: '0.375rem', // rounded-md
      borderColor: '#d1d5db', // border-gray-300
      boxShadow: 'none',
    }),
    menu: (provided: any) => ({ ...provided, zIndex: 9999 }),
  };

  // --- JSX WITH RESPONSIVE CLASSES ---
  return (
    <form onSubmit={handleContinueSubmit} className="space-y-8 font-sans">
      <div>
        <h2 className="text-2xl font-semibold text-gray-800">Your Information</h2>
        <p className="text-gray-600 mt-2">
          Please provide your contact details for your appointment.
        </p>
      </div>

      {/* Responsive Grid Layout for Form Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-y-5 gap-x-6">

        {/* Full Name */}
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="fullName"
            name="fullName"
            value={localFullName}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-md shadow-sm focus:ring-primary focus:border-primary ${
              errors.fullName ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="John Doe"
          />
          {errors.fullName && (
            <p className="mt-1 text-sm text-red-500">{errors.fullName}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            id="email"
            name="email"
            value={localEmail}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-md shadow-sm focus:ring-primary focus:border-primary ${
              errors.email ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="johndoe@example.com"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-red-500">{errors.email}</p>
          )}
        </div>

        {/* Mobile Number */}
        <div>
          <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 mb-1">
            Mobile Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            id="mobile"
            name="mobile"
            value={localMobile}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-md shadow-sm focus:ring-primary focus:border-primary ${
              errors.mobile ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="1234567890"
            maxLength={10}
          />
          {errors.mobile && (
            <p className="mt-1 text-sm text-red-500">{errors.mobile}</p>
          )}
        </div>

        {/* Age */}
        <div>
          <label htmlFor="age" className="block text-sm font-medium text-gray-700 mb-1">
            Age <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            id="age"
            name="age"
            value={localAge}
            onChange={handleInputChange}
            className={`w-full px-4 py-2 border rounded-md shadow-sm focus:ring-primary focus:border-primary ${
              errors.age ? 'border-red-500' : 'border-gray-300'
            }`}
            placeholder="18"
            min="1"
            max="120"
          />
          {errors.age && (
            <p className="mt-1 text-sm text-red-500">{errors.age}</p>
          )}
        </div>

        {/* Session Type Radio Buttons (Spans 2 columns on medium+ screens) */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Session Type <span className="text-red-500">*</span>
          </label>
          <div className="flex flex-col sm:flex-row sm:space-x-4 space-y-2 sm:space-y-0">
            <div className="flex items-center">
              <input
                type="radio"
                id="individualSession"
                name="sessionType"
                value="individual"
                checked={localSessionType === 'individual'}
                onChange={handleSessionTypeChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
              />
              <label htmlFor="individualSession" className="ml-2 text-sm text-gray-700">
                Individual Session
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                id="coupleSession"
                name="sessionType"
                value="couple"
                checked={localSessionType === 'couple'}
                onChange={handleSessionTypeChange}
                className="h-4 w-4 text-primary focus:ring-primary border-gray-300"
              />
              <label htmlFor="coupleSession" className="ml-2 text-sm text-gray-700">
                Couple Session
              </label>
            </div>
          </div>
          {errors.sessionType && (
            <p className="mt-1 text-sm text-red-500">{errors.sessionType}</p>
          )}
        </div>

        {/* State Dropdown */}
        <div>
          <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
            State {bookingType === 'online' ? <span className="text-red-500">*</span> : ''}
          </label>

          <Select
            id="state"
            instanceId="state-select"
            options={stateOptions}
            value={selectedStateOption}
            onChange={handleStateSelect}
            placeholder="Select a State"
            isClearable
            styles={customStyles}
            // enable searching by default
            classNamePrefix="react-select"
          />

          {errors.state && (
            <p className="mt-1 text-sm text-red-500">{errors.state}</p>
          )}
        </div>

        {/* City Dropdown */}
        <div>
          <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
            City {bookingType === 'online' ? <span className="text-red-500">*</span> : ''}
          </label>

          <Select
            id="city"
            instanceId="city-select"
            options={cityOptions}
            value={selectedCityOption}
            onChange={handleCitySelect}
            placeholder="Select a City"
            isClearable
            isDisabled={!localState}
            styles={customStyles}
            classNamePrefix="react-select"
          />

          {errors.city && (
            <p className="mt-1 text-sm text-red-500">{errors.city}</p>
          )}
        </div>

        {/* Notes (Spans 2 columns on medium+ screens) */}
        <div className="md:col-span-2">
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">
            Notes (Optional)
          </label>
          <textarea
            id="notes"
            name="notes"
            value={localNotes}
            onChange={handleInputChange}
            rows={3}
            className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-primary focus:border-primary"
            placeholder="Any specific concerns or questions..."
          />
        </div>

        {/* Terms and Conditions (Spans 2 columns on medium+ screens) */}
        <div className="md:col-span-2 pt-2">
          <div className="flex items-start">
            <div className="flex items-center h-5">
              <input
                id="termsAccepted"
                name="termsAccepted"
                type="checkbox"
                checked={localTermsAccepted}
                onChange={handleTermsChange}
                className={`h-4 w-4 text-primary focus:ring-primary border-gray-300 rounded ${
                  errors.termsAccepted ? 'border-red-500' : ''
                }`}
              />
            </div>
            <div className="ml-3">
              <label htmlFor="termsAccepted" className="text-sm text-gray-700">
                I agree to the <a href="/terms-and-conditions" className="font-medium text-primary hover:underline" target="_blank" rel="noopener noreferrer">Terms and Conditions</a> and <a href="/privacy-policy" className="font-medium text-primary hover:underline" target="_blank" rel="noopener noreferrer">Privacy Policy</a> <span className="text-red-500">*</span>
              </label>
              {errors.termsAccepted && (
                <p className="mt-1 text-sm text-red-500">{errors.termsAccepted}</p>
              )}
            </div>
          </div>
        </div>

      </div>

      <div className="flex justify-between items-center pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={handleBack}
        >
          Back
        </Button>
        <Button type="submit">
          Continue to Payment
        </Button>
      </div>
    </form>
  );
};

export default ClientInfoForm;