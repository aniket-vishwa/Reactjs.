import React, { useState, useEffect } from 'react';
import { fetchAdminTherapists } from '../../services/adminApi'; // Import new API
import { fetchTimeSlots, fetchBookedSlots, fetchAllLocations,confirmBooking,sendNotification } from '../../services/api'; // General APIs
import { Therapist, TimeSlot, Location } from '../../types'; // Types
import Button from '../ui/Button';
import { Loader2, XCircle, Check } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface ManualBookingModalProps {
  isOpen: boolean;
  onClose: (refreshData?: boolean) => void; // Callback when modal closes, with optional refresh flag
  onBookingSuccess: (message: string) => void;
  onBookingError: (message: string) => void;
}

// Helper to get dates for the next 15 days
const getNextDates = (numDays: number): string[] => {
  const dates: Date[] = [];
  for (let i = 0; i < numDays; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    dates.push(d);
  }
  return dates.map(d => d.toISOString().split('T')[0]); // Format as YYYY-MM-DD
};

// 1. Updated the date formatting function
const formatDateForDisplay = (dateStr: string): string => {
  if (!dateStr) return 'N/A';
  // Add time part to avoid potential timezone shifts
  const date = new Date(dateStr + 'T00:00:00');
  // Use 'en-GB' locale for 'Day Month' order and 'long' for full names
  return date.toLocaleDateString('en-GB', { 
      weekday: 'long', 
      day: 'numeric', 
      month: 'long' 
  }).replace(',', ''); // Remove the comma for a cleaner look
};

// Helper to format time (HH:MM:SS to HH:MM AM/PM)
const formatTime = (timeStr: string): string => {
  if (!timeStr) return 'N/A';
  try {
    const [hour, minute] = timeStr.split(':');
    const hourNum = parseInt(hour, 10);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return `${hour12}:${minute} ${period}`;
  } catch (e) {
    return timeStr;
  }
};

const ManualBookingModal: React.FC<ManualBookingModalProps> = ({ isOpen, onClose, onBookingSuccess, onBookingError }) => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [therapists, setTherapists] = useState<Therapist[]>([]);
  const [selectedTherapistId, setSelectedTherapistId] = useState<string | ''>('');
  const [selectedTherapistEmail, setSelectedTherapistEmail] = useState<string>(''); // Auto-populated
  
  const [bookingDates, setBookingDates] = useState<string[]>([]); // Dates for dropdown
  const [selectedBookingDate, setSelectedBookingDate] = useState('');
  
  const [availableTimeSlots, setAvailableTimeSlots] = useState<TimeSlot[]>([]); // Time slots for selected date
  const [selectedTimeSlotStart, setSelectedTimeSlotStart] = useState('');

  const [clientFullName, setClientFullName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientMobile, setClientMobile] = useState('');
  const [clientNotes, setClientNotes] = useState('');
  const [bookingType, setBookingType] = useState<'ONLINE' | 'OFFLINE'>('ONLINE'); // Default to ONLINE
  const [locations, setLocations] = useState<Location[]>([]);
  const [selectedLocationId, setSelectedLocationId] = useState<number | ''>('');
  const [amount, setAmount] = useState<number | ''>('');

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // --- Data Fetching for Dropdowns ---
  useEffect(() => {
    if (!isOpen) return; // Only fetch when modal is open

    const loadFormData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [fetchedTherapists, fetchedLocations] = await Promise.all([
          fetchAdminTherapists(), // From adminApi.ts
          fetchAllLocations() // From services/api.ts
        ]);
        setTherapists(fetchedTherapists);
        setLocations(fetchedLocations);

        // Initialize booking dates for next 15 days
        const dates = getNextDates(15);
        setBookingDates(dates);
        if (dates.length > 0) {
          setSelectedBookingDate(dates[0]); // Default to first date
        }

      } catch (err: any) {
        setError(err.message || 'Failed to load form data.');
      } finally {
        setLoading(false);
      }
    };
    loadFormData();
  }, [isOpen]);

  // --- Effect to fetch and filter time slots based on selected therapist and date ---
  useEffect(() => {
    const fetchAndFilterSlots = async () => {
      if (!selectedTherapistId || !selectedBookingDate) {
        setAvailableTimeSlots([]);
        setSelectedTimeSlotStart('');
        return;
      }

      setError(null); // Clear previous errors
      try {
        // Fetch therapist's raw availability slots
        const rawAvailabilitySlots = await fetchTimeSlots({ therapistId: String(selectedTherapistId) });

        // Fetch therapist's actually booked slots
        const bookedSlotsResponse = await fetchBookedSlots(String(selectedTherapistId));
        const bookedSlotSet = new Set(
          bookedSlotsResponse.map(bs => `${bs.booking_date}T${bs.booking_time_slot_start}`)
        );

        const now = new Date();
        const todayDateString = now.toISOString().split('T')[0];

        const filteredSlots: TimeSlot[] = [];
        rawAvailabilitySlots.forEach(rawSlot => {
          const slotDateTimeString = `${selectedBookingDate}T${rawSlot.start_time}`;
          const slotMoment = new Date(slotDateTimeString);

          // Filter out past slots for today
          if (selectedBookingDate === todayDateString && slotMoment <= now) {
            return;
          }

          // Filter out slots that are booked by user or admin-blocked
          const isBooked = bookedSlotSet.has(slotDateTimeString);
          const isAdminBlocked = rawSlot.admin_blocked; // Assuming rawSlot has admin_blocked
          
          if (isBooked || isAdminBlocked) {
            return;
          }

          filteredSlots.push({
            ...rawSlot,
            date: selectedBookingDate, // Inject the selected date
            locationId: rawSlot.locationId,
            admin_blocked: rawSlot.admin_blocked
          });
        });

        // Sort by start_time
        filteredSlots.sort((a, b) => a.start_time.localeCompare(b.start_time));
        setAvailableTimeSlots(filteredSlots);
        setSelectedTimeSlotStart(''); // Reset selected time slot
        
      } catch (err: any) {
        setError(err.message || 'Failed to fetch available time slots.');
        setAvailableTimeSlots([]);
      }
    };
    fetchAndFilterSlots();
  }, [selectedTherapistId, selectedBookingDate]);


  // --- Form Handlers ---
  const handleTherapistChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedTherapistId(id);
    const selectedTherapist = therapists.find(t => t.id === id);
    setSelectedTherapistEmail(selectedTherapist?.email[0] || '');
    setFormErrors(prev => ({ ...prev, therapist_id: '' }));
  };

  const handleBookingDateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedBookingDate(e.target.value);
    setFormErrors(prev => ({ ...prev, booking_date: '' }));
  };

  const handleTimeSlotChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedTimeSlotStart(e.target.value);
    setFormErrors(prev => ({ ...prev, booking_time_slot_start: '' }));
  };

  const handleBookingTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const type = e.target.value as 'ONLINE' | 'OFFLINE';
    setBookingType(type);
    if (type === 'ONLINE') {
      setSelectedLocationId(''); // Clear location for online
    }
    setFormErrors(prev => ({ ...prev, booking_type: '' }));
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedLocationId(Number(e.target.value));
    setFormErrors(prev => ({ ...prev, location_id: '' }));
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};
    if (!selectedTherapistId) errors.therapist_id = 'Therapist is required';
    if (!selectedBookingDate) errors.booking_date = 'Booking date is required';
    if (!selectedTimeSlotStart) errors.booking_time_slot_start = 'Time slot is required';
    if (!clientFullName.trim()) errors.client_full_name = 'Client name is required';
    if (!clientEmail.trim() || !/\S+@\S+\.\S+/.test(clientEmail)) errors.client_email = 'Valid client email is required';
    if (!clientMobile.trim() || !/^\d{10}$/.test(clientMobile)) errors.client_mobile = 'Valid 10-digit mobile is required';
    if (!bookingType) errors.booking_type = 'Booking type is required';
    if (bookingType === 'OFFLINE' && !selectedLocationId) errors.location_id = 'Location is required for offline booking';
    if (amount === '' || Number(amount) <= 0) errors.amount = 'Amount is required and must be positive';

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };
  const transactionId = uuidv4(); // Equivalent to str(uuid.uuid4())
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        therapist_id: Number(selectedTherapistId),
        booking_date: selectedBookingDate,
        booking_time_slot_start: selectedTimeSlotStart,
        client_full_name: clientFullName,
        client_email: clientEmail,
        client_mobile: clientMobile,
        client_note: clientNotes, // FIXED: always a string
        booking_type: bookingType,
        location_id: bookingType === 'OFFLINE' ? Number(selectedLocationId) : 0,
        amount: Number(amount),
        therapist_email: selectedTherapistEmail,
        terms_accepted: true,
        // Defaulting these as per admin manual booking logic
        admin_confirmed: true,
        payment_status: bookingType === 'OFFLINE' ? 'PENDING' : 'COMPLETED',
        payment_transaction_id: transactionId
      };

      const response = await confirmBooking(payload);
      if (response.booking_id) {
        const emailData = await sendNotification(Number(response.booking_id));
        if(emailData.message){
          onBookingSuccess(`Manual booking ${response.booking_id} created successfully!`);
          onClose(true); // Close modal and trigger data refresh in dashboard
        }
      } else {
        onBookingError(response.message || 'Failed to create manual booking.');
      }
    } catch (err: any) {
      onBookingError(err.message || 'An error occurred during manual booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null; // Don't render if not open

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex justify-center items-center z-50 font-sans">
      <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Manual Booking</h2>
          <Button variant="ghost" onClick={() => onClose(false)}> {/* Close button without refresh */}
            <XCircle className="h-6 w-6 text-gray-500" />
          </Button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-48">
            <Loader2 className="animate-spin h-10 w-10 text-primary" />
            <p className="ml-3 text-gray-600">Loading form data...</p>
          </div>
        ) : error ? (
          <div className="text-center text-red-600">
            <XCircle className="h-10 w-10 mx-auto mb-2" />
            <p>{error}</p>
            <Button onClick={() => onClose(false)} className="mt-4">Close</Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Therapist Selection */}
            <div>
              <label htmlFor="therapist" className="block text-sm font-medium text-gray-700 mb-1">Therapist <span className="text-red-500">*</span></label>
              <select
                id="therapist"
                value={selectedTherapistId}
                onChange={handleTherapistChange}
                className={`w-full px-4 py-2 border rounded-md ${formErrors.therapist_id ? 'border-red-500' : 'border-gray-300'}`}
                required
              >
                <option value="">Select a Therapist</option>
                {therapists.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.specialization})</option>
                ))}
              </select>
              {formErrors.therapist_id && <p className="mt-1 text-sm text-red-500">{formErrors.therapist_id}</p>}
            </div>

            {selectedTherapistId && (
              <div className="text-sm text-gray-600">
                Therapist Email: <span className="font-medium">{selectedTherapistEmail || 'N/A'}</span>
              </div>
            )}

            {/* Booking Date */}
            <div>
              <label htmlFor="bookingDate" className="block text-sm font-medium text-gray-700 mb-1">Booking Date <span className="text-red-500">*</span></label>
              <select
                id="bookingDate"
                value={selectedBookingDate}
                onChange={handleBookingDateChange}
                className={`w-full px-4 py-2 border rounded-md ${formErrors.booking_date ? 'border-red-500' : 'border-gray-300'}`}
                required
              >
                <option value="">Select a Date</option>
                {/* 2. Use the formatter for the display text */}
                {bookingDates.map(dateStr => (
                  <option key={dateStr} value={dateStr}>{formatDateForDisplay(dateStr)}</option>
                ))}
              </select>
              {formErrors.booking_date && <p className="mt-1 text-sm text-red-500">{formErrors.booking_date}</p>}
            </div>

            {/* Time Slot */}
            <div>
              <label htmlFor="timeSlot" className="block text-sm font-medium text-gray-700 mb-1">Time Slot <span className="text-red-500">*</span></label>
              <select
                id="timeSlot"
                value={selectedTimeSlotStart}
                onChange={handleTimeSlotChange}
                className={`w-full px-4 py-2 border rounded-md ${formErrors.booking_time_slot_start ? 'border-red-500' : 'border-gray-300'}`}
                required
                disabled={!selectedTherapistId || !selectedBookingDate || availableTimeSlots.length === 0}
              >
                <option value="">Select a Time Slot</option>
                {availableTimeSlots.length === 0 && selectedTherapistId && selectedBookingDate && (
                  <option value="" disabled>No available slots for this date.</option>
                )}
                {availableTimeSlots.map(slot => (
                  <option key={slot.id} value={slot.start_time}>
                    {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                  </option>
                ))}
              </select>
              {formErrors.booking_time_slot_start && <p className="mt-1 text-sm text-red-500">{formErrors.booking_time_slot_start}</p>}
            </div>

            {/* Client Info */}
            <div>
              <label htmlFor="clientFullName" className="block text-sm font-medium text-gray-700 mb-1">Client Full Name <span className="text-red-500">*</span></label>
              <input type="text" id="clientFullName" value={clientFullName} onChange={e => setClientFullName(e.target.value)} className={`w-full px-4 py-2 border rounded-md ${formErrors.client_full_name ? 'border-red-500' : 'border-gray-300'}`} required />
              {formErrors.client_full_name && <p className="mt-1 text-sm text-red-500">{formErrors.client_full_name}</p>}
            </div>
            <div>
              <label htmlFor="clientEmail" className="block text-sm font-medium text-gray-700 mb-1">Client Email <span className="text-red-500">*</span></label>
              <input type="email" id="clientEmail" value={clientEmail} onChange={e => setClientEmail(e.target.value)} className={`w-full px-4 py-2 border rounded-md ${formErrors.client_email ? 'border-red-500' : 'border-gray-300'}`} required />
              {formErrors.client_email && <p className="mt-1 text-sm text-red-500">{formErrors.client_email}</p>}
            </div>
            <div>
              <label htmlFor="clientMobile" className="block text-sm font-medium text-gray-700 mb-1">Client Mobile <span className="text-red-500">*</span></label>
              <input type="tel" id="clientMobile" value={clientMobile} onChange={e => setClientMobile(e.target.value)} className={`w-full px-4 py-2 border rounded-md ${formErrors.client_mobile ? 'border-red-500' : 'border-gray-300'}`} required maxLength={10} />
              {formErrors.client_mobile && <p className="mt-1 text-sm text-red-500">{formErrors.client_mobile}</p>}
            </div>
            <div>
              <label htmlFor="clientNotes" className="block text-sm font-medium text-gray-700 mb-1">Client Notes (Optional)</label>
              <textarea id="clientNotes" value={clientNotes} onChange={e => setClientNotes(e.target.value)} rows={3} className="w-full px-4 py-2 border border-gray-300 rounded-md"></textarea>
            </div>

            {/* Booking Type */}
            <div>
              <label htmlFor="bookingType" className="block text-sm font-medium text-gray-700 mb-1">Booking Type <span className="text-red-500">*</span></label>
              <select
                id="bookingType"
                value={bookingType}
                onChange={handleBookingTypeChange}
                className={`w-full px-4 py-2 border rounded-md ${formErrors.booking_type ? 'border-red-500' : 'border-gray-300'}`}
                required
              >
                <option value="ONLINE">Online</option>
                <option value="OFFLINE">Offline</option>
              </select>
              {formErrors.booking_type && <p className="mt-1 text-sm text-red-500">{formErrors.booking_type}</p>}
            </div>

            {/* Location (Conditional for Offline) */}
            {bookingType === 'OFFLINE' && (
              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location <span className="text-red-500">*</span></label>
                <select
                  id="location"
                  value={selectedLocationId}
                  onChange={handleLocationChange}
                  className={`w-full px-4 py-2 border rounded-md ${formErrors.location_id ? 'border-red-500' : 'border-gray-300'}`}
                  required={bookingType === 'OFFLINE'}
                >
                  <option value="">Select a Location</option>
                  {locations.map(loc => (
                    <option key={loc.id} value={loc.id}>{loc.name}</option>
                  ))}
                </select>
                {formErrors.location_id && <p className="mt-1 text-sm text-red-500">{formErrors.location_id}</p>}
              </div>
            )}

            {/* Amount */}
            <div>
              <label htmlFor="amount" className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) <span className="text-red-500">*</span></label>
              <input type="number" id="amount" value={amount} onChange={e => setAmount(e.target.value === '' ? '' : Number(e.target.value))} className={`w-full px-4 py-2 border rounded-md ${formErrors.amount ? 'border-red-500' : 'border-gray-300'}`} required min="0" step="0.01" />
              {formErrors.amount && <p className="mt-1 text-sm text-red-500">{formErrors.amount}</p>}
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <Button type="button" variant="outline" onClick={() => onClose(false)} disabled={submitting}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="animate-spin h-5 w-5 mr-2" /> : <Check className="h-5 w-5 mr-2" />}
                {submitting ? 'Creating...' : 'Create Booking'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ManualBookingModal;