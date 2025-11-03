// src/components/admin/CalendarViewPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { fetchAdminBookings, getAdminUserDetails, removeAdminAuthToken } from '../../services/adminApi';
import { AdminBookedSlot, AdminUserDetails } from '../../types';
import { Loader2, XCircle, RefreshCw, LogOut, Home, CalendarDays, BanknoteIcon, ClipboardPlus, UserCircle, Menu, X, Clock, User, Stethoscope, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import Button from '../ui/Button';
import { useNavigate } from 'react-router-dom';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';

interface CalendarBookingEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource?: AdminBookedSlot;
  isCancelled?: boolean;
  paymentStatus?: string;
  bookingType?: string;
}

interface CalendarViewPageProps {
    onLogout: () => void;
}

// ShowMore Modal Component
const ShowMoreModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  events: CalendarBookingEvent[];
  date: Date;
}> = ({ isOpen, onClose, events, date }) => {
  if (!isOpen) return null;

  const getStatusColor = (status: string | undefined, isCancelled: boolean | undefined) => {
    if (isCancelled) return 'bg-red-100 text-red-800';
    if (status === 'COMPLETED') return 'bg-green-100 text-green-800';
    if (status === 'PENDING' || status === 'INITIATED') return 'bg-yellow-100 text-yellow-800';
    return 'bg-blue-100 text-blue-800';
  };

  const getStatusText = (status: string | undefined, isCancelled: boolean | undefined) => {
    if (isCancelled) return 'Cancelled';
    if (status === 'COMPLETED') return 'Completed';
    if (status === 'PENDING') return 'Pending';
    if (status === 'INITIATED') return 'Initiated';
    return 'Scheduled';
  };

  const getLocationName = (location_id: number | undefined) => {
    const addresses = [
      { short_name: "", full_name: "" },
      { short_name: "Reflect Within West", full_name: "Shop no. 10, Safalya CHS, Satya Nagar Rd, near SBI Bank, Mahavir Nagar, Kandivali West" },
      { short_name: "Reflect Within East", full_name: "Bungalow No. 7, Vaishnav Villa CHS, nr. Mahindra Flyover, off Western Express Highway, Kandivali, Nabard Nagar, Thakur Complex, Kandivali East" }
    ];

    return location_id !== undefined ? addresses[location_id] : addresses[0];
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-semibold text-gray-800">
            Events on {moment(date).format('dddd, MMMM D, YYYY')}
          </h3>
          <Button variant="ghost" onClick={onClose} className="p-2">
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        <div className="overflow-y-auto max-h-[calc(90vh-140px)]">
          {events.length === 0 ? (
            <div className="p-8 text-center">
              <CalendarDays className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No events scheduled for this day</p>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {events.map((event, index) => (
                <div key={event.id || index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="font-semibold text-gray-900 text-lg">{event.title}</h4>
                    <span className={`px-3 py-1 text-sm rounded-full font-medium ${getStatusColor(event.paymentStatus, event.isCancelled)}`}>
                      {getStatusText(event.paymentStatus, event.isCancelled)}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{moment(event.start).format('h:mm A')} - {moment(event.end).format('h:mm A')}</span>
                      </div>
                      
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                        <span>{event.resource?.booking_type === 'ONLINE' ? 'Online' : 'In-Person'}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="truncate">{event.resource?.client_full_name || 'N/A'}</span>
                      </div>
                      
                      <div className="flex items-center">
                        <Stethoscope className="h-4 w-4 mr-2 text-gray-400" />
                        <span className="truncate">Dr. {event.resource?.therapist_name || 'N/A'}</span>
                      </div>
                    </div>

                    {event.resource?.booking_type === 'ONLINE'  && (
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="truncate">Google Meet code: {event.resource?.google_meet_link?.split("https://meet.google.com/")[1] || 'N/A'}</span>
                        </div>
                      </div>
                    )}
                    {event.resource?.booking_type === 'OFFLINE'  && (
                      <div className="space-y-2">
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="">Location : {getLocationName(event.resource?.location_id || 0).full_name}</span>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  {event.resource?.client_note && (
                    <div className="mt-3 p-2 bg-gray-50 rounded">
                      <p className="text-sm text-gray-600">
                        <strong>Notes:</strong> {event.resource.client_note}
                      </p>
                    </div>
                  )}
                  
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t">
          <Button onClick={onClose} className="w-full" size="lg">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

// Custom Month View Date Cell Component
const CustomMonthDateCell: React.FC<{
  date: Date;
  events: CalendarBookingEvent[];
  onDateClick: (date: Date, events: CalendarBookingEvent[]) => void;
}> = ({ date, events, onDateClick }) => {
  const dayEvents = events.filter(event => 
    moment(event.start).isSame(date, 'day')
  );

  const displayEvents = dayEvents.slice(0, 2); // Show max 2 events initially
  const moreCount = dayEvents.length - 2;

  return (
    <div 
      className="h-full w-full p-1 cursor-pointer hover:bg-gray-50 transition-colors"
      onClick={() => onDateClick(date, dayEvents)}
    >
      <div className="text-right mb-1">
        <span className={`inline-flex items-center justify-center h-6 w-6 text-sm ${
          moment(date).isSame(moment(), 'day') 
            ? 'bg-blue-500 text-white rounded-full' 
            : 'text-gray-700'
        }`}>
          {date.getDate()}
        </span>
      </div>
      
      <div className="space-y-1">
        {displayEvents.map((event, index) => (
          <div key={index} className="text-xs p-1 rounded bg-blue-50 border border-blue-100">
            <div className="font-medium truncate">{event.title.split(' with ')[0]}</div>
            <div className="text-gray-600 truncate">
              {moment(event.start).format('h:mm A')} • {event.resource?.booking_type === 'ONLINE' ? 'Online' : 'In-Person'}
            </div>
          </div>
        ))}
        
        {moreCount > 0 && (
          <div className="text-xs text-blue-600 font-medium p-1 bg-blue-50 rounded border border-blue-100 text-center">
            +{moreCount} more
          </div>
        )}
      </div>
    </div>
  );
};

const CalendarViewPage: React.FC<CalendarViewPageProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState<AdminUserDetails | null>(null);
  const [events, setEvents] = useState<CalendarBookingEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // ShowMore modal state
  const [showMoreModal, setShowMoreModal] = useState({
    isOpen: false,
    events: [] as CalendarBookingEvent[],
    date: new Date()
  });

  const handleLogout = useCallback(() => {
    removeAdminAuthToken();
    onLogout();
    navigate('/admin/login');
  }, [onLogout, navigate]);

  // Handle date cell click for month view
  const handleDateClick = useCallback((date: Date, dayEvents: CalendarBookingEvent[]) => {
    if (dayEvents.length > 0) {
      setShowMoreModal({
        isOpen: true,
        events: dayEvents,
        date
      });
    }
  }, []);

  const loadBookingEvents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userDetails = getAdminUserDetails();
      if (!userDetails) {
          throw new Error("Unauthorized access or inactive user.");
      }
      setAdminUser(userDetails);

      const fetchedBookings = await fetchAdminBookings();
      const relevantBookings = fetchedBookings.filter(booking => 
        !booking.cancelled && booking.payment_status !== 'FAILED' && booking.payment_status !== 'BLOCKED'
      );

      const transformedEvents: CalendarBookingEvent[] = relevantBookings.map(booking => {
        const bookingDateStr = booking.booking_date || '';
        const bookingTimeStartStr = booking.booking_time_slot_start || '';
        const bookingTimeEndStr = booking.booking_time_slot_start || ''; // Assuming 1-hour slot for end time if not provided

        const startDateTime = new Date(`${bookingDateStr}T${bookingTimeStartStr}`);
        const endDateTime = new Date(`${bookingDateStr}T${bookingTimeEndStr}`);
        endDateTime.setHours(endDateTime.getHours() + 1);

        const eventTitle = `${booking.client_full_name || 'Client'} with Dr. ${booking.therapist_name || 'Therapist'}`;

        return {
          id: booking.id?.toString(),
          title: eventTitle,
          start: startDateTime,
          end: endDateTime,
          allDay: false,
          resource: booking,
          isCancelled: booking.cancelled,
          paymentStatus: booking.payment_status,
          bookingType: booking.booking_type,
        };
      });
      setEvents(transformedEvents);
    } catch (err: any) {
      setError(err.message || 'Failed to load booking events.');
      if (err.message.includes("Unauthorized")) {
          handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    loadBookingEvents();
  }, [loadBookingEvents]);

  const goToPrevMonth = useCallback(() => {
    setCurrentDate(prev => moment(prev).subtract(1, 'month').toDate());
  }, []);

  const goToNextMonth = useCallback(() => {
    setCurrentDate(prev => moment(prev).add(1, 'month').toDate());
  }, []);

  const goToToday = useCallback(() => {
    setCurrentDate(new Date());
  }, []);

  // const handleNavigate = useCallback((newDate: Date) => {
  //   setCurrentDate(newDate);
  // }, []);

  

  // Custom month view
  const CustomMonthView = ({ date }: { date: Date }) => {
    const monthStart = moment(date).startOf('month');
    const monthEnd = moment(date).endOf('month');
    const startDate = moment(monthStart).startOf('week');
    const endDate = moment(monthEnd).endOf('week');
    
    const rows = [];
    let days = [];
    let day = startDate;
    
    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day.toDate();
        // const dayEvents = events.filter(event => 
        //   moment(event.start).isSame(day, 'day')
        // );
        
        days.push(
          <div key={day.toString()} className="min-h-[100px] border border-gray-200">
            <CustomMonthDateCell 
              date={currentDay}
              events={events}
              onDateClick={handleDateClick}
            />
          </div>
        );
        day = day.clone().add(1, 'day');
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }
    
    return (
      <div className="h-full">
        <div className="grid grid-cols-7 bg-gray-50 border-b border-gray-200">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="p-3 text-center font-semibold text-gray-600">
              {day}
            </div>
          ))}
        </div>
        <div className="h-[calc(100%-50px)] overflow-y-auto">
          {rows}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen font-sans bg-secondary p-4">
        <div className="flex items-center justify-center">
          <Loader2 className="animate-spin h-8 w-8 sm:h-10 sm:w-10 text-primary" />
          <p className="ml-3 text-sm sm:text-base text-gray-600">Loading booking calendar...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen font-sans bg-secondary p-4">
        <XCircle className="h-8 w-8 sm:h-12 sm:w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2 text-center">Error Loading Calendar</h2>
        <p className="text-red-600 mb-4 text-center text-sm sm:text-base">{error}</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <Button onClick={() => loadBookingEvents()} className="mt-4">
            <RefreshCw className="h-4 w-4 mr-2" /> Retry
          </Button>
          <Button onClick={handleLogout} variant="outline" className="mt-2 sm:mt-4 sm:ml-2">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </div>
    );
  }

  const adminUserDetails = getAdminUserDetails();
  const isSuperAdmin = adminUser?.is_superadmin;

  return (
    <div className="flex min-h-screen bg-secondary">
      {/* ShowMore Modal */}
      <ShowMoreModal
        isOpen={showMoreModal.isOpen}
        onClose={() => setShowMoreModal(prev => ({ ...prev, isOpen: false }))}
        events={showMoreModal.events}
        date={showMoreModal.date}
      />

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Responsive */}
      <div className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-gray-800 text-white flex flex-col py-6 px-4 font-sans shadow-lg
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="text-xl font-bold mb-8">Admin Panel</div>
        <p className="text-sm text-gray-400 mb-4">Hello, {adminUserDetails?.username || 'Admin'}!</p>
        <nav className="flex-grow">
          <ul className="space-y-2">
            <li>
              <div
                onClick={() => {
                  navigate('/admin/dashboard');
                  setSidebarOpen(false);
                }}
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <Home className="h-5 w-5 mr-3" /> Dashboard
              </div>
            </li>
            <li>
              <div 
                onClick={() => {
                  navigate('/admin/calendar');
                  setSidebarOpen(false);
                }} 
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <CalendarDays className="h-5 w-5 mr-3" /> Calendar View
              </div>
            </li>
            <li>
              <div 
                onClick={() => {
                  navigate('/admin/patients');
                  setSidebarOpen(false);
                }} 
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <UserCircle className="h-5 w-5 mr-3" /> Client List
              </div>
            </li>
            {isSuperAdmin && (
              <>
                <li>
                  <div 
                    onClick={() => {
                      navigate('/admin/Reports');
                      setSidebarOpen(false);
                    }} 
                    className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <ClipboardPlus className="h-5 w-5 mr-3" /> Reports
                  </div>
                </li>
                <li>
                  <div 
                    onClick={() => {
                      navigate('/admin/Income');
                      setSidebarOpen(false);
                    }} 
                    className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
                  >
                    <BanknoteIcon className="h-5 w-5 mr-3" /> Income
                  </div>
                </li>
              </>
            )}
          </ul>
        </nav>
        <div className="fixed bottom-4 left-4 z-50 w-48">
            <Button
              onClick={handleLogout}
              variant="outline"
              className="w-full text-red-400 border-red-400 hover:bg-red-900"
            >
              <LogOut className="h-4 w-4 mr-2" /> Logout
            </Button>
        </div>
      </div>

      {/* Main Content Area - Responsive */}
      <div className="flex-grow overflow-auto h-screen p-4 sm:p-6 lg:p-8">
        {/* Mobile Header */}
        <div className="flex items-center justify-between mb-4 sm:mb-6 lg:mb-8">
          <div className="flex items-center">
            <Button 
              variant="outline" 
              className="lg:hidden mr-3 p-2"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">Booking Calendar</h1>
          </div>
          
          <div className="lg:hidden text-sm text-gray-600">
            Hello, {adminUserDetails?.username || 'Admin'}!
          </div>
        </div>

        <p className="text-gray-600 mb-4 text-sm sm:text-base">View all confirmed and pending bookings.</p>

        {/* Calendar Container - Responsive */}
        <div className="h-[700px] bg-white p-2 sm:p-3 md:p-4 rounded-lg shadow-md">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="flex items-center text-gray-800 font-semibold">
              <CalendarDays className="h-5 w-5 mr-2 text-gray-500" />
              {moment(currentDate).format('MMMM YYYY')}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={goToPrevMonth} className="p-2">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button variant="outline" onClick={goToToday}>
                Today
              </Button>
              <Button variant="outline" onClick={goToNextMonth} className="p-2">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <CustomMonthView date={currentDate} />
        </div>
      </div>
    </div>
  );
};

export default CalendarViewPage;