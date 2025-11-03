import React, { useState, useEffect, useCallback } from 'react';
import { useBooking } from '../../context/BookingContext';
// Import both API functions
import { fetchTimeSlots, fetchBookedSlots } from '../../services/api';
import { TimeSlot } from '../../types'; // Import TimeSlot type
import Button from '../ui/Button';
import { ChevronLeft, ChevronRight, Loader2, XCircle, Frown, Calendar, Clock } from 'lucide-react';

const DateTimeSelection: React.FC = () => {
  const {
    bookingType,
    selectedTherapist,
    selectedLocation,
    selectedTimeSlot,
    setSelectedTimeSlot,
    setCurrentStep
  } = useBooking();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedDate, setSelectedDate] = useState<string>(''); // This holds the currently displayed/selected date string
  const [dateSlots, setDateSlots] = useState<TimeSlot[]>([]);
  const [visibleDates, setVisibleDates] = useState<string[]>([]);
  const [allDates, setAllDates] = useState<string[]>([]);

  // Memoized format functions
  const formatDate = useCallback((dateStr: string): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  }, []);
  
  const formatDayOfWeek = useCallback((dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
  }, []);

  const formatDayOfMonth = useCallback((dateStr: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { day: 'numeric' });
  }, []);

  const formatTime = useCallback((timeStr: string): string => {
    if (!timeStr) return 'N/A';
    const [hour, minute] = timeStr.split(':');
    const hourNum = parseInt(hour, 10);
    const period = hourNum >= 12 ? 'PM' : 'AM';
    const hour12 = hourNum % 12 || 12;
    return `${hour12}:${minute} ${period}`;
  }, []);

  const getNextDates = useCallback((numDays: number): string[] => {
  const dates: string[] = [];
  let daysProcessed = 0;
  
  for (let i = 0; daysProcessed < numDays; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    
    // Skip Sundays (0 = Sunday, 1-6 = Monday-Saturday)
    if (date.getDay() !== 0) {
      dates.push(date.toISOString().split('T')[0]);
      daysProcessed++;
    }
  }
  
  return dates;
}, []);

  // Main effect to fetch all necessary data and filter slots (LOGIC UNCHANGED)
  useEffect(() => {
    const fetchAndFilterSlots = async () => {
      if (!selectedTherapist || (bookingType === 'offline' && !selectedLocation)) {
        setLoading(false);
        setError(null);
        setAvailableSlots([]);
        setAllDates([]);
        setVisibleDates([]);
        setSelectedDate('');
        setSelectedTimeSlot(null);
        return;
      }

      setLoading(true);
      setError(null);
      setAvailableSlots([]);
      setDateSlots([]);
      setSelectedTimeSlot(null);

      try {
        const therapistIdString = String(selectedTherapist.id);
        const [fetchedRawSlots, bookedSlots] = await Promise.all([
            fetchTimeSlots({ therapistId: therapistIdString }),
            fetchBookedSlots(therapistIdString)
        ]);

        const bookedSlotSet = new Set(
          bookedSlots.map(bs => `${bs.booking_date}T${bs.booking_time_slot_start}`)
        );

        const now = new Date();
        const todayDateString = now.toISOString().split('T')[0];
        const allProcessedAndFilteredSlots: TimeSlot[] = [];
        const datesToConsider = getNextDates(15);

        datesToConsider.forEach(dateStr => {
            fetchedRawSlots.forEach(rawSlot => {
                const slotDateTimeString = `${dateStr}T${rawSlot.start_time}`;
                const slotMoment = new Date(slotDateTimeString);

                if ((dateStr === todayDateString && slotMoment <= now) || bookedSlotSet.has(slotDateTimeString)) {
                    return;
                }

                allProcessedAndFilteredSlots.push({
                    ...rawSlot,
                    date: dateStr,
                    locationId: rawSlot.locationId
                });
            });
        });
        
        // --- LOGIC FOR SETTING DATES AND SLOTS (UNCHANGED) ---
        const uniqueDates = Array.from(new Set(allProcessedAndFilteredSlots.map(slot => slot.date))).sort();
        setAllDates(uniqueDates);
        
        // Responsive number of visible dates
        const getVisibleCount = () => window.innerWidth < 768 ? 4 : 6;
        const initialVisibleCount = getVisibleCount();

        const handleResize = () => {
            const newVisibleCount = getVisibleCount();
            const currentFirstIndex = allDates.indexOf(visibleDates[0] || uniqueDates[0]);
            setVisibleDates(allDates.slice(currentFirstIndex, currentFirstIndex + newVisibleCount));
        };

        window.addEventListener('resize', handleResize);

        setVisibleDates(uniqueDates.slice(0, initialVisibleCount));
        const firstAvailableDate = uniqueDates.length > 0 ? uniqueDates[0] : '';
        setSelectedDate(firstAvailableDate);

        const filteredForSelectedDate = allProcessedAndFilteredSlots
            .filter(slot => slot.date === firstAvailableDate)
            .sort((a, b) => a.start_time.localeCompare(b.start_time));
        
        setAvailableSlots(allProcessedAndFilteredSlots);
        setDateSlots(filteredForSelectedDate);

        return () => window.removeEventListener('resize', handleResize);

      } catch (err: any) {
        console.error("Failed to fetch or filter time slots:", err);
        setError(err.message || "Failed to load time slots. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchAndFilterSlots();
  }, [selectedTherapist, selectedLocation, bookingType, getNextDates, setSelectedTimeSlot]);

  // Effect to re-filter time slots when selectedDate changes (LOGIC UNCHANGED)
  useEffect(() => {
    if (selectedDate && availableSlots.length > 0) {
      const filteredSlots = availableSlots.filter(slot => slot.date === selectedDate);
      filteredSlots.sort((a, b) => a.start_time.localeCompare(b.start_time));
      setDateSlots(filteredSlots);
      setSelectedTimeSlot(null);
    } else {
      setDateSlots([]);
      setSelectedTimeSlot(null);
    }
  }, [selectedDate, availableSlots, setSelectedTimeSlot]);

  // --- HANDLER FUNCTIONS (LOGIC UNCHANGED) ---
  const handleSelectDate = (date: string) => {
    setSelectedDate(date);
    setSelectedTimeSlot(null);
  };

  const handleSelectTime = (slot: TimeSlot) => {
    setSelectedTimeSlot(slot);
  };

  const handleBack = () => {
    setCurrentStep(bookingType === 'online' ? 2 : 3);
  };

  const handleContinue = () => {
    if (selectedTimeSlot) {
      setCurrentStep(bookingType === 'online' ? 4 : 5);
    }
  };

  const handleScrollDates = (direction: 'left' | 'right') => {
    const currentFirstIndex = allDates.indexOf(visibleDates[0]);
    const visibleCount = visibleDates.length;
    let newFirstIndex = currentFirstIndex;

    if (direction === 'left') {
        newFirstIndex = Math.max(0, currentFirstIndex - 1);
    } else {
        newFirstIndex = Math.min(allDates.length - visibleCount, currentFirstIndex + 1);
    }

    if (newFirstIndex !== currentFirstIndex) {
        setVisibleDates(allDates.slice(newFirstIndex, newFirstIndex + visibleCount));
    }
  };

  // --- RENDER LOGIC WITH LOADING/ERROR/INCOMPLETE STATES ---
  if (!selectedTherapist || (bookingType === 'offline' && !selectedLocation)) {
    return (
      <div className="text-center py-10 font-sans">
        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Selection Incomplete</h2>
        <p className="text-gray-600">Please go back and select a therapist
          {bookingType === 'offline' && " and location "} to view available time slots.</p>
        <Button variant="outline" onClick={handleBack} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 font-sans">
        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
        <p className="text-gray-600 text-lg">Finding available slots...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 font-sans text-center text-red-600">
        <XCircle className="h-10 w-10 mb-4" />
        <p className="text-lg font-medium">Failed to load time slots.</p>
        <p className="text-sm text-gray-500 mt-2 max-w-sm">{error}</p>
        <Button variant="outline" onClick={handleBack} className="mt-6">
          Go Back and Try Again
        </Button>
      </div>
    );
  }

  // --- NEW CALENDLY-STYLE RENDER ---
  return (
    <div className="font-sans bg-white border border-gray-200 rounded-lg shadow-lg max-w-4xl mx-auto my-8 overflow-hidden">
        <div className="md:grid md:grid-cols-12">
            {/* Left Panel: Information */}
            <div className="md:col-span-4 p-6 border-b md:border-b-0 md:border-r border-gray-200">
                <p className="text-sm text-gray-500">{selectedTherapist?.name}</p>
                <h1 className="text-2xl font-bold text-gray-900 my-2">Therapy Session</h1>
                <div className="mt-4 space-y-2 text-gray-600">
                    <p className="flex items-center"><Clock className="h-4 w-4 mr-2" /> 60 minutes</p>
                    {bookingType === 'offline' && selectedLocation && (
                        <p className="flex items-center"><Calendar className="h-4 w-4 mr-2" /> {selectedLocation?.name}</p>
                    )}
                </div>
            </div>

            {/* Right Panel: Date and Time Selection */}
            <div className="md:col-span-8 p-6 flex flex-col">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Select a Date & Time</h2>

                {allDates.length === 0 ? (
                    <div className="text-center py-10 flex-grow flex flex-col justify-center items-center">
                        <Frown className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Available Slots</h3>
                        <p className="text-gray-600 max-w-xs">There are no upcoming appointments available. Please check back later or select a different therapist.</p>
                    </div>
                ) : (
                    <>
                        {/* Date Scroller */}
                        <div className="flex items-center space-x-2 mb-6">
                            <button
                                className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={() => handleScrollDates('left')}
                                disabled={allDates.indexOf(visibleDates[0]) === 0}
                            >
                                <ChevronLeft className="h-5 w-5 text-gray-600" />
                            </button>
                            <div className="flex-1 overflow-hidden">
                                <div className="flex space-x-2 transition-transform duration-300">
                                    {visibleDates.map(date => (
                                        <button
                                            key={date}
                                            onClick={() => handleSelectDate(date)}
                                            className={`flex-none flex flex-col items-center justify-center w-16 h-20 rounded-lg border-2 transition-colors ${
                                                selectedDate === date
                                                ? 'bg-primary text-white border-primary'
                                                : 'bg-white text-gray-700 border-gray-200 hover:border-primary'
                                            }`}
                                        >
                                            <span className="text-xs font-semibold">{formatDayOfWeek(date)}</span>
                                            <span className="text-2xl font-bold mt-1">{formatDayOfMonth(date)}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <button
                                className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                onClick={() => handleScrollDates('right')}
                                disabled={allDates.indexOf(visibleDates[visibleDates.length - 1]) === allDates.length - 1}
                            >
                                <ChevronRight className="h-5 w-5 text-gray-600" />
                            </button>
                        </div>

                        {/* Time Slot List */}
                        {selectedDate && (
                            <div className="flex-grow min-h-[200px]">
                                <h3 className="text-base font-semibold text-gray-700 mb-3 text-center">{formatDate(selectedDate)}</h3>
                                <div className="max-h-[300px] overflow-y-auto pr-2 grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {dateSlots.length > 0 ? (
                                    dateSlots.map(slot => (
                                        slot.is_available &&
                                        <button
                                            key={slot.id}
                                            onClick={() => handleSelectTime(slot)}
                                            className={`w-full p-3 rounded-lg text-center font-semibold border-2 transition-all duration-200 ease-in-out transform hover:scale-105 ${
                                                selectedTimeSlot?.id === slot.id
                                                ? 'bg-primary text-white border-primary shadow-md'
                                                : 'bg-white text-primary border-primary hover:bg-primary-light'
                                            }`}
                                        >
                                            {formatTime(slot.start_time)}
                                        </button>
                                    ))
                                ) : (
                                    <p className="text-gray-500 italic col-span-full text-center py-4">No available time slots for this date.</p>
                                )}
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
        {/* Footer with action buttons */}
        <div className="p-4 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
            <Button variant="outline" onClick={handleBack}>
                Back
            </Button>
            <Button onClick={handleContinue} disabled={!selectedTimeSlot}>
                Continue
            </Button>
        </div>
    </div>
  );
};

export default DateTimeSelection;