// components/admin/AdminDashboard.tsx
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
    fetchAdminBookings, 
    cancelAdminBooking, 
    removeAdminAuthToken, 
    getAdminUserDetails,
    fetchAdminTherapists,
    createNewShareablePaymentLink,
    updateBookingPaymentLink
} from '../../services/adminApi';
import { fetchBookedSlots, fetchTimeSlots } from '../../services/api';
import { blockAdminAvailabilitySlot } from '../../services/adminApi';
import { Therapist, AdminBookedSlot, TimeSlot } from '../../types';
import { useNavigate } from 'react-router-dom';
import { 
    Loader2, XCircle, Trash2, LogOut, UserX, UserCheck, 
    ChevronLeft, ChevronRight, Home, Plus, BanknoteIcon, ClipboardPlus, 
    CalendarDays, Link, UserCircle, Menu
} from 'lucide-react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import ManualBookingModal from './ManualBookingModal';

interface AdminDashboardProps {
    onLogout: () => void;
}

const getNextDates = (numDays: number): string[] => {
    const dates: Date[] = [];
    for (let i = 0; i < numDays; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        dates.push(d);
    }
    return dates.map(d => d.toISOString().split('T')[0]);
};

const formatTime = (timeStr: string): string => {
    if (!timeStr) return 'N/A';
    try {
        const [hour, minute] = timeStr.split(':');
        const hourNum = parseInt(hour, 10);
        const period = hourNum >= 12 ? 'PM' : 'AM';
        const hour12 = hourNum % 12 || 12;
        return `${hour12}:${minute} ${period}`;
    } catch (e) {
        console.error("Error formatting time:", timeStr, e);
        return timeStr;
    }
};

const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
    const [allTherapists, setAllTherapists] = useState<Therapist[]>([]);
    const [bookings, setBookings] = useState<AdminBookedSlot[]>([]);
    const [selectedTherapistForDetails, setSelectedTherapistForDetails] = useState<Therapist | null>(null);
    const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
    const [therapistBookedSlots, setTherapistBookedSlots] = useState<AdminBookedSlot[]>([]);
    const [therapistBaseSlots, setTherapistBaseSlots] = useState<TimeSlot[]>([]);
    const [loading, setLoading] = useState(true);
    const [slotLoading, setSlotLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cancelMessage, setCancelMessage] = useState<string | null>(null);
    const [blockMessage, setBlockMessage] = useState<string | null>(null);
    const [refundMessage, setRefundMessage] = useState<string | null>(null);
    const [manualBookingMessage, setManualBookingMessage] = useState<string | null>(null);
    const [paymentLinkMessage, setPaymentLinkMessage] = useState<string | null>(null);
    const [generatingLinkId, setGeneratingLinkId] = useState<string | null>(null);
    const [selectedDate, setSelectedDate] = useState<string>('');
    const [allDatesInPeriod, setAllDatesInPeriod] = useState<string[]>([]);
    const [visibleDatesRange, setVisibleDatesRange] = useState<string[]>([]);
    const [dateSlots, setDateSlots] = useState<TimeSlot[]>([]);
    const [therapistEntries, setTherapistEntries] = useState(10);
    const [therapistBookedSlotsEntries, setTherapistBookedSlotsEntries] = useState(10);
    const [allBookingsEntries, setAllBookingsEntries] = useState(10);
    const [isManualBookingModalOpen, setIsManualBookingModalOpen] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();
    const hasFetchedInitialData = useRef(false);
    const [currentPage, setCurrentPage] = useState(1); // Pagination state
    const [currentPagesession, setCurrentPagesession] = useState(1); // Pagination state
    const totalPages = Math.ceil(bookings.length / allBookingsEntries);
    const totalPagesessions = Math.ceil(therapistBookedSlots.length / therapistBookedSlotsEntries);

    const canCancelBooking = (booking: AdminBookedSlot) => {
        return !booking.cancelled && 
               booking.payment_status !== 'CANCELLED' && 
               booking.payment_status !== 'BLOCKED' &&
               new Date() <= new Date(booking.booking_date);
    };

    const loadInitialData = useCallback(async () => {
        if (hasFetchedInitialData.current) return;
        hasFetchedInitialData.current = true;

        setLoading(true);
        setError(null);
        setCancelMessage(null);
        setRefundMessage(null);
        setManualBookingMessage(null);
        setPaymentLinkMessage(null);

        try {
            const userDetails = getAdminUserDetails();
            if (!userDetails) {
                throw new Error("Unauthorized access or inactive user.");
            }

            const [fetchedTherapists, fetchedBookingsData] = await Promise.all([
                fetchAdminTherapists(),
                fetchAdminBookings()
            ]);
            setAllTherapists(fetchedTherapists);

            const sortedBookings = [...fetchedBookingsData].sort((a, b) => {
                const dateA = a.booking_date || '';
                const dateB = b.booking_date || '';
                return dateB.localeCompare(dateA);
            });
            setBookings(sortedBookings);
        } catch (err: any) {
            setError(err.message || 'Failed to load admin data.');
            if (err.message.includes("Unauthorized")) {
                onLogout();
                navigate('/admin/login');
            }
        } finally {
            setLoading(false);
        }
    }, [onLogout, navigate]);

    useEffect(() => {
        loadInitialData();
    }, [loadInitialData]);

    const fetchAndFilterTherapistSlots = useCallback(async () => {
        if (!selectedTherapistForDetails) {
            setSlotLoading(false);
            setError(null);
            setAvailableSlots([]);
            setTherapistBookedSlots([]);
            setTherapistBaseSlots([]);
            setAllDatesInPeriod([]);
            setVisibleDatesRange([]);
            setSelectedDate('');
            return;
        }

        setSlotLoading(true);
        setError(null);

        try {
            const therapistId = String(selectedTherapistForDetails.id);
            const rawAvailabilitySlots = await fetchTimeSlots({ therapistId: therapistId });
            const bookedSlotsResponse = await fetchBookedSlots(therapistId);
            const bookedSlotSet = new Set(
                bookedSlotsResponse.map(bs => `${bs.booking_date}T${bs.booking_time_slot_start}`)
            );

            const now = new Date();
            const todayDateString = now.toISOString().split('T')[0];
            const datesToConsider = getNextDates(15);

            const finalAvailableSlots: TimeSlot[] = [];
            datesToConsider.forEach(dateStr => {
                rawAvailabilitySlots.forEach(rawSlot => {
                    const slotDateTimeString = `${dateStr}T${rawSlot.start_time}`;
                    const slotMoment = new Date(slotDateTimeString);

                    if (dateStr === todayDateString && slotMoment <= now) {
                        return;
                    }

                    const isBookedByUser = bookedSlotSet.has(slotDateTimeString) &&
                    bookings.some(b => 
                        String(b.therapist_id) === therapistId &&
                        b.booking_date === dateStr &&
                        b.booking_time_slot_start === rawSlot.start_time &&
                        !b.cancelled && b.payment_status !== 'FAILED' && b.booking_type === 'ADMIN_BLOCK'
                    );
                    const isAdminBlocked = rawSlot.admin_blocked;
                    
                    if (isBookedByUser || isAdminBlocked) {
                        return;
                    }

                    finalAvailableSlots.push({
                        ...rawSlot,
                        date: dateStr,
                        locationId: rawSlot.locationId,
                        admin_blocked: rawSlot.admin_blocked
                    });
                });
            });
            
            const uniqueDates = Array.from(new Set(finalAvailableSlots.map(slot => slot.date))).sort();
            setAllDatesInPeriod(uniqueDates);
            
            const initialVisibleCount = window.innerWidth < 768 ? 3 : 5;
            setVisibleDatesRange(uniqueDates.slice(0, initialVisibleCount));
            
            const firstAvailableDate = uniqueDates.length > 0 ? uniqueDates[0] : '';
            setSelectedDate(firstAvailableDate);

            setAvailableSlots(finalAvailableSlots);
            setDateSlots(finalAvailableSlots.filter(slot => slot.date === firstAvailableDate).sort((a, b) => a.start_time.localeCompare(b.start_time)));
            setTherapistBaseSlots(rawAvailabilitySlots);
            console.log(dateSlots)
            const filteredBookingsForSelectedTherapist = bookings.filter(
                booking => String(booking.therapist_id) === therapistId
            ).sort((a, b) => {
                const dateA = a.booking_date || '';
                const dateB = b.booking_date || '';
                return dateB.localeCompare(dateA) || (a.booking_time_slot_start || '').localeCompare(b.booking_time_slot_start || '');
            });
            setTherapistBookedSlots(filteredBookingsForSelectedTherapist);

        } catch (err: any) {
            setError(err.message || 'Failed to load therapist availability and bookings.');
            setAvailableSlots([]);
            setAllDatesInPeriod([]);
            setVisibleDatesRange([]);
            setSelectedDate('');
            setDateSlots([]);
            setTherapistBookedSlots([]);
            setTherapistBaseSlots([]);
        } finally {
            setSlotLoading(false);
        }
    }, [selectedTherapistForDetails, bookings]);

    useEffect(() => {
        fetchAndFilterTherapistSlots();
    }, [fetchAndFilterTherapistSlots]);

    const handleSelectDate = (date: string) => {
        setSelectedDate(date);
    };

    const handleScrollDates = (direction: 'left' | 'right') => {
        const currentFirstIndex = allDatesInPeriod.indexOf(visibleDatesRange[0]);
        const visibleCount = visibleDatesRange.length;
    
        if (direction === 'left' && currentFirstIndex > 0) {
            const newFirstIndex = Math.max(0, currentFirstIndex - 1);
            setVisibleDatesRange(allDatesInPeriod.slice(newFirstIndex, newFirstIndex + visibleCount));
        } else if (direction === 'right' && currentFirstIndex + visibleCount < allDatesInPeriod.length) {
            const newFirstIndex = currentFirstIndex + 1;
            setVisibleDatesRange(allDatesInPeriod.slice(newFirstIndex, newFirstIndex + visibleCount));
        }
    };

    const handleCancelBooking = async (bookingId: string) => {
        if (window.confirm(`Are you sure you want to cancel booking ${bookingId}? This cannot be undone.`)) {
            try {
                setLoading(true);
                setCancelMessage(null);
                await cancelAdminBooking(bookingId);
                setCancelMessage(`Booking ${bookingId} cancelled successfully.`);
                
                hasFetchedInitialData.current = false;
                await loadInitialData();
                setSelectedTherapistForDetails(selectedTherapistForDetails); 
            } catch (err: any) {
                setCancelMessage(`Failed to cancel booking ${bookingId}: ${err.message || 'Unknown error'}`);
                setError(err.message || 'Cancellation failed.');
            } finally {
                setLoading(false);
            }
        }
    };

    const handleBlockSlot = async (therapist_id: number, start_time: string, date: string, blockStatus: boolean) => {
        if (!selectedTherapistForDetails) return;

        const action = blockStatus ? 'block' : 'unblock';
        if (window.confirm(`Are you sure you want to ${action} this time slot?`)) {
            try {
                setSlotLoading(true);
                setBlockMessage(null);
                
                await blockAdminAvailabilitySlot(
                    Number(therapist_id),
                    start_time,
                    date
                );

                setBlockMessage(`Slot ${formatTime(start_time)} on ${formatDateForDisplay(date)} ${action}ed successfully.`);
                await fetchAndFilterTherapistSlots();

                hasFetchedInitialData.current = false;
                await loadInitialData();

            } catch (err: any) {
                setBlockMessage(`Failed to ${action} slot ${formatTime(start_time)} on ${formatDateForDisplay(date)}: ${err.message || 'Unknown error'}`);
                setError(err.message || `${action} failed.`);
            } finally {
                setSlotLoading(false);
            }
        }
    };

    const handleGeneratePaymentLink = async (booking: AdminBookedSlot) => {
        if (!booking.amount || !booking.id || !booking.payment_transaction_id) {
            setPaymentLinkMessage(`Error: Booking ${booking.id} is missing required details (price, ID, or transaction ID) to generate a link.`);
            window.scrollTo(0, 0);
            return;
        }

        setGeneratingLinkId(booking.id.toString());
        setPaymentLinkMessage(null);
        try {
            const params = {
                amount: booking.amount,
                currency:"INR",
                description: "Payment to Reflect Within",
                booking_id: booking.id,
                customer_name: booking.client_full_name,
                customer_email: booking.client_email,
                customer_phone: booking.client_mobile,
            };

            const response = await createNewShareablePaymentLink(params);
            
            if (response && response.short_url) {
                navigator.clipboard.writeText(response.short_url);
                await updateBookingPaymentLink(booking.id, { payment_link_url: response.short_url, razorpay_payment_link_id: response.payment_link_id});
                setPaymentLinkMessage(`Success! Payment link for Booking ID ${booking.id} has been copied to your clipboard.`);
            } else {
                throw new Error("API response did not include a payment link.");
            }

        } catch (err: any) {
            setPaymentLinkMessage(`Failed to generate link for booking ${booking.id}: ${err.message || 'Unknown error'}`);
        } finally {
            setGeneratingLinkId(null);
            window.scrollTo(0, 0);
        }
    };

    const handleLogout = () => {
        removeAdminAuthToken();
        onLogout();
        navigate('/admin/login');
    };

    const handleTherapistSelect = (therapist: Therapist) => {
        setSelectedTherapistForDetails(therapist);
        setAvailableSlots([]);
        setTherapistBookedSlots([]);
        setTherapistBaseSlots([]);
        setAllDatesInPeriod([]);
        setVisibleDatesRange([]);
        setSelectedDate('');
        
        setSlotLoading(true);
        setError(null);
    };

    const handleOpenManualBookingModal = () => {
        setIsManualBookingModalOpen(true);
    };

    const handleCopyingLink = (booking: AdminBookedSlot) => {
        navigator.clipboard.writeText((booking.payment_link_url)? booking.payment_link_url : '');
    }

    const handleCloseManualBookingModal = (refreshData = false) => {
        setIsManualBookingModalOpen(false);
        if (refreshData) {
            loadInitialData();
            setSelectedTherapistForDetails(null);
        }
    };

    const handleManualBookingSuccess = (message: string) => {
        setManualBookingMessage(message);
        setError(null);
    };

    const handleManualBookingError = (message: string) => {
        setManualBookingMessage(null);
        setError(message);
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen font-sans p-4">
                <Loader2 className="animate-spin h-8 w-8 sm:h-10 sm:w-10 text-primary mb-4" />
                <p className="text-gray-600 text-sm sm:text-base">Loading admin data...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-8 px-4 font-sans">
                <XCircle className="h-8 w-8 sm:h-12 sm:w-12 text-red-500 mx-auto mb-4" />
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-2">Error Loading Data</h2>
                <p className="text-red-600 mb-4 text-sm sm:text-base">{error}</p>
                <div className="flex flex-col sm:flex-row gap-2 justify-center">
                    <Button onClick={loadInitialData} size="sm">Retry</Button>
                    <Button onClick={handleLogout} variant="outline" size="sm">Logout</Button>
                </div>
            </div>
        );
    }
    
    const handlePageChange = (newPage: number) => {
        if (newPage < 1 || newPage > totalPages) return;
        setCurrentPage(newPage);
    };

    const paginatedBookings = bookings
        .slice()
        .sort((a, b) => b.id - a.id)
        .slice((currentPage - 1) * allBookingsEntries, currentPage * allBookingsEntries);


    const handlePageChangesession = (newPage: number) => {
        if (newPage < 1 || newPage > totalPagesessions) return;
        setCurrentPagesession(newPage);
    };

    const paginatedBookingesessions = therapistBookedSlots
        .slice()
        .sort((a, b) => b.id - a.id)
        .slice((currentPagesession - 1) * therapistBookedSlotsEntries, currentPagesession * therapistBookedSlotsEntries);

    const adminUserDetails = getAdminUserDetails();
    const isSuperAdmin = adminUserDetails?.is_superadmin;

    return (
        <div className="flex min-h-screen bg-secondary">
            {/* Mobile Sidebar Overlay */}
            {sidebarOpen && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar - Responsive */}
            <div
              className={`
                fixed lg:static inset-y-0 left-0 z-50
                w-64 bg-gray-800 text-white flex flex-col py-6 px-4 font-sans shadow-lg
                transform transition-transform duration-300 ease-in-out
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
              `}
            >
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
                
            </div>
            <div className="fixed bottom-4 left-4 z-50 w-48">
                <Button
                  onClick={handleLogout}
                  variant="outline"
                  className="w-full text-red-400 border-red-400 hover:bg-red-900"
                >
                  <LogOut className="h-4 w-4 mr-2" /> Logout
                </Button>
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
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-800">Admin Dashboard</h1>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        {!isSuperAdmin && (
                            <div className="lg:hidden text-sm text-gray-600">
                                Hello, {adminUserDetails?.username || 'Admin'}!
                            </div>
                        )}
                        <Button onClick={handleOpenManualBookingModal} variant="primary" size="sm" className="text-xs sm:text-sm">
                            <Plus className="h-4 w-4 mr-1" /> Manual Booking
                        </Button>
                    </div>
                </div>

                {/* Messages */}
                {paymentLinkMessage && (
                    <div className={`p-3 rounded-md mb-4 text-sm ${paymentLinkMessage.includes('Failed') || paymentLinkMessage.includes('Error') ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                        {paymentLinkMessage}
                    </div>
                )}
                {cancelMessage && (
                    <div className={`p-3 rounded-md mb-4 text-sm ${cancelMessage.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {cancelMessage}
                    </div>
                )}
                {blockMessage && (
                    <div className={`p-3 rounded-md mb-4 text-sm ${blockMessage.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {blockMessage}
                    </div>
                )}
                {refundMessage && (
                    <div className={`p-3 rounded-md mb-4 text-sm ${refundMessage.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {refundMessage}
                    </div>
                )}
                {manualBookingMessage && (
                    <div className={`p-3 rounded-md mb-4 text-sm ${manualBookingMessage.includes('successfully') ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {manualBookingMessage}
                    </div>
                )}

                <ManualBookingModal
                    isOpen={isManualBookingModalOpen}
                    onClose={handleCloseManualBookingModal}
                    onBookingSuccess={handleManualBookingSuccess}
                    onBookingError={handleManualBookingError}
                />

                {/* Therapists Selection Table - Responsive */}
                <div className="mb-8 sm:mb-12">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700">Select a Therapist</h2>
                        <div className="flex items-center gap-2">
                            <label htmlFor="therapist-entries" className="text-xs sm:text-sm text-gray-600">Show:</label>
                            <select
                                id="therapist-entries"
                                value={therapistEntries}
                                onChange={(e) => setTherapistEntries(Number(e.target.value))}
                                className="border-gray-300 rounded-md text-xs sm:text-sm p-1"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto bg-white shadow-sm rounded-lg">
                        <div className="min-w-full">
                            {/* Mobile Cards View */}
                            <div className="lg:hidden space-y-3 p-2">
                                {allTherapists.slice(0, therapistEntries).map((therapist) => (
                                    <Card 
                                        key={therapist.id}
                                        onClick={() => handleTherapistSelect(therapist)}
                                        className={`p-3 cursor-pointer transition-colors ${
                                            selectedTherapistForDetails?.id === therapist.id ? 'border-2 border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                                        }`}
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h3 className="font-medium text-gray-900 text-sm">{therapist.name}</h3>
                                                <p className="text-xs text-gray-600">{therapist.type === 1 ? 'Online' : 'Offline'}</p>
                                            </div>
                                            <div className="text-xs font-medium text-blue-600">
                                                {selectedTherapistForDetails?.id === therapist.id ? 'Selected' : 'View →'}
                                            </div>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                            
                            {/* Desktop Table View */}
                            <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {allTherapists.slice(0, therapistEntries).map((therapist) => (
                                        <tr key={therapist.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleTherapistSelect(therapist)}>
                                            <td className="px-4 py-3 text-sm font-medium text-gray-900">{therapist.id}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{therapist.name}</td>
                                            <td className="px-4 py-3 text-sm text-gray-900">{therapist.type === 1 ? 'Online' : 'Offline'}</td>
                                            <td className="px-4 py-3 text-sm text-primary font-bold">
                                                {selectedTherapistForDetails?.id === therapist.id ? 'Selected' : 'View Details'}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Selected Therapist Details & Slots Section */}
                {selectedTherapistForDetails && (
                    <div className="mb-8 sm:mb-12 p-4 sm:p-6 bg-gray-50 rounded-lg shadow-sm">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4 sm:mb-6">
                            <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800">Therapist Details & Availability</h2>
                            <Button variant="outline" size="sm" onClick={() => setSelectedTherapistForDetails(null)}>
                                Close Details
                            </Button>
                        </div>

                        {/* Therapist Card Display - Responsive */}
                        <Card className="flex flex-col sm:flex-row items-start p-3 sm:p-4 bg-white shadow-sm rounded-lg mb-4 sm:mb-6">
                            <div className="w-full sm:w-32 h-32 sm:h-32 flex-shrink-0 rounded-lg overflow-hidden mb-3 sm:mb-0 sm:mr-4">
                                <img
                                    src={`https://reflectwithinapi.datavoice.co.in/get_specific_image/${selectedTherapistForDetails.image_url}`}
                                    alt={selectedTherapistForDetails.name}
                                    className="w-full h-full object-cover object-center"
                                />
                            </div>
                            <div className="flex-grow min-w-0">
                                <h3 className="text-lg sm:text-xl font-medium text-gray-800 mb-1">{selectedTherapistForDetails.name}</h3>
                                <p className="text-sm text-primary mb-2">{selectedTherapistForDetails.title}</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2 text-xs sm:text-sm">
                                    <p className="text-gray-600"><span className="font-medium">Specialization:</span> {selectedTherapistForDetails.specialization}</p>
                                    {selectedTherapistForDetails.email && (
                                        <p className="text-gray-600">Email: {selectedTherapistForDetails.email}</p>
                                    )}
                                    {selectedTherapistForDetails.price && (
                                        <p className="text-gray-600">Price: ₹{selectedTherapistForDetails.price}</p>
                                    )}
                                    <p className="text-gray-600">Type: {selectedTherapistForDetails.type === 1 ? 'Online' : 'Offline'}</p>
                                </div>
                            </div>
                        </Card>
                        
                        {/* Available Slots - Responsive */}
                        <div className="space-y-4">
                            <h3 className="text-lg sm:text-xl font-semibold text-gray-700 mb-3">Manage Availability</h3>
                            {slotLoading ? (
                                <div className="flex justify-center items-center h-24 sm:h-32">
                                    <Loader2 className="animate-spin h-6 w-6 sm:h-8 sm:w-8 text-primary" />
                                    <p className="ml-2 text-sm sm:text-base text-gray-600">Loading slots...</p>
                                </div>
                            ) : allDatesInPeriod.length === 0 ? (
                                <p className="text-gray-600 italic text-sm sm:text-base">No available slots for the next 15 days.</p>
                            ) : (
                                <div className="space-y-4 sm:space-y-6">
                                    {/* Date Selection - Responsive */}
                                    <div className="mb-4 sm:mb-6">
                                        <h4 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">Available Dates</h4>
                                        <div className="flex items-center">
                                            <button
                                                className="p-1 rounded-full hover:bg-gray-100"
                                                onClick={() => handleScrollDates('left')}
                                                disabled={allDatesInPeriod.indexOf(visibleDatesRange[0]) === 0 || visibleDatesRange.length === 0}
                                            >
                                                <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
                                            </button>

                                            <div className="flex-1 overflow-x-auto py-1 sm:py-2">
                                                <div className="flex space-x-1 sm:space-x-2">
                                                    {visibleDatesRange.map(date => (
                                                        <button
                                                            key={date}
                                                            onClick={() => handleSelectDate(date)}
                                                            className={`flex-none px-2 sm:px-4 py-1 sm:py-2 rounded-lg text-center min-w-[80px] sm:min-w-[100px] text-xs sm:text-sm transition-colors ${
                                                                selectedDate === date
                                                                    ? 'bg-primary text-white border-primary'
                                                                    : 'bg-secondary-dark text-gray-700 hover:bg-secondary-darker'
                                                            }`}
                                                        >
                                                            {formatDateForDisplay(date)}
                                                        </button>
                                                    ))}
                                                </div>
                                            </div>

                                            <button
                                                className="p-1 rounded-full hover:bg-gray-100"
                                                onClick={() => handleScrollDates('right')}
                                                disabled={allDatesInPeriod.indexOf(visibleDatesRange[visibleDatesRange.length - 1]) === allDatesInPeriod.length - 1 || visibleDatesRange.length === 0}
                                            >
                                                <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Time Slot Grid - Responsive */}
                                    {selectedDate && (
                                        <div>
                                            <h4 className="text-base sm:text-lg font-medium text-gray-700 mb-2 sm:mb-3">
                                                Slots for {formatDateForDisplay(selectedDate)}
                                            </h4>
                                            {availableSlots.length > 0 ? (
                                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 sm:gap-3">
                                                    {availableSlots.map(slot => {
                                                        const isBookedByUser = therapistBookedSlots.some(
                                                            b => String(b.booking_date) === slot.date &&
                                                                 b.booking_time_slot_start === slot.start_time &&
                                                                 !b.cancelled && b.payment_status !== 'FAILED' && b.booking_type !== 'ADMIN_BLOCK'
                                                        );
                                                        const baseSlot = therapistBaseSlots.find(bs => bs.id === slot.id);
                                                        const isAdminBlocked = baseSlot?.admin_blocked;
                                                        if (slot.date === selectedDate && slot.is_available) {
                                                            return (
                                                                <div
                                                                    key={`${slot.id}-${slot.date}-${slot.start_time}`}
                                                                    className={`p-2 sm:p-3 rounded-lg text-center border text-xs sm:text-sm shadow-sm
                                                                        ${isBookedByUser ? 'bg-red-100 border-red-500 text-red-700 cursor-not-allowed' :
                                                                            isAdminBlocked ? 'bg-orange-100 border-orange-500 text-orange-700' :
                                                                            'bg-white text-gray-700 border-gray-200 hover:border-primary-light cursor-pointer'
                                                                        }`}
                                                                >
                                                                    <p className="font-medium">{formatTime(slot.start_time)}</p>
                                                                    {isBookedByUser ? (
                                                                        <span className="text-xs font-semibold text-red-700">Booked</span>
                                                                    ) : isAdminBlocked ? (
                                                                        <Button
                                                                            onClick={() => handleBlockSlot(Number(slot.therapist_id), slot.start_time, slot.date, false)}
                                                                            variant="ghost"
                                                                            size="xs"
                                                                            className="mt-1 w-full text-orange-700 hover:text-orange-900 text-xs"
                                                                        >
                                                                            <UserCheck className="h-3 w-3 mr-1" /> Unblock
                                                                        </Button>
                                                                    ) : (
                                                                        <Button
                                                                            onClick={() => handleBlockSlot(Number(slot.therapist_id), slot.start_time, slot.date, true)}
                                                                            variant="ghost_danger"
                                                                            size="xs"
                                                                            className="mt-1 w-full text-red-500 hover:text-red-700 text-xs"
                                                                        >
                                                                            <UserX className="h-3 w-3 mr-1" /> Block
                                                                        </Button>
                                                                    )}
                                                                </div>
                                                            );
                                                        }
                                                        return null;
                                                    })}
                                                </div>
                                            ) : (
                                                <p className="text-gray-500 italic text-sm sm:text-base">No available time slots for this date.</p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Booked Sessions Table - Responsive */}
                        <div className="mt-6 sm:mt-8">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                                <h3 className="text-lg sm:text-xl font-semibold text-gray-700">Booked Sessions</h3>
                                <div className="flex items-center gap-2">
                                    <label htmlFor="therapist-booked-slots-entries" className="text-xs sm:text-sm text-gray-600">Show:</label>
                                    <select
                                        id="therapist-booked-slots-entries"
                                        value={therapistBookedSlotsEntries}
                                        onChange={(e) => {
                                            setTherapistBookedSlotsEntries(Number(e.target.value))
                                            setCurrentPagesession(1); // reset to first page
                                        }}
                                        className="border-gray-300 rounded-md text-xs sm:text-sm p-1"
                                    >
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                        <option value={50}>50</option>
                                    </select>
                                </div>
                            </div>
                            
                            {therapistBookedSlots.length > 0 ? (
                                <div className="overflow-x-auto bg-white shadow-sm rounded-lg">
                                    <div className="lg:hidden space-y-3 p-2">
                                        {paginatedBookingesessions.map((booking) => (
                                            <Card key={booking.id} className="p-3">
                                                <div className="space-y-2">
                                                    <div className="flex justify-between items-start">
                                                        <span className="font-medium text-sm">{booking.client_full_name || 'N/A'}</span>
                                                        <span className={`px-2 py-1 text-xs rounded-full ${
                                                            booking.payment_status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                            booking.payment_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                            booking.payment_status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 
                                                            booking.payment_status === 'BLOCKED' ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {booking.payment_status}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-600">
                                                        <p>{formatDateForDisplay(booking.booking_date)} • {formatTime(booking.booking_time_slot_start?.substring(0,5) || '')}</p>
                                                        <p>{booking.booking_type}</p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {canCancelBooking(booking) && (
                                                            <Button
                                                                onClick={() => handleCancelBooking(booking.id.toString())}
                                                                variant="danger"
                                                                size="xs"
                                                                className="text-xs"
                                                                disabled={slotLoading}
                                                            >
                                                                <Trash2 className="h-3 w-3 mr-1" /> Cancel
                                                            </Button>
                                                        )}
                                                        {booking.payment_status === 'BLOCKED' && (
                                                            <Button
                                                                onClick={() => handleCancelBooking(booking.id.toString())}
                                                                variant="danger"
                                                                size="xs"
                                                                className="text-xs bg-orange-500 hover:bg-orange-600"
                                                                disabled={loading}
                                                            >
                                                                <UserCheck className="h-3 w-3 mr-1" /> Unblock
                                                            </Button>
                                                        )}
                                                    </div>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                    
                                    <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                                        <thead className="bg-gray-50">
                                            <tr>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="bg-white divide-y divide-gray-200">
                                            {paginatedBookingesessions.map((booking) => (
                                                <tr key={booking.id} className="h-14"> {/* Fixed row height */}
                                                    <td className="px-4 py-3 text-sm text-gray-900">{booking.id}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{booking.client_full_name || 'N/A'}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{formatDateForDisplay(booking.booking_date) || 'N/A'}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[120px] truncate">{booking.booking_time_slot_start ? formatTime(booking.booking_time_slot_start.substring(0,5)) : 'N/A'}</td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[120px] truncate">{booking.booking_type || 'N/A'}</td>
                                                    <td className="px-4 py-3 text-sm max-w-[120px] truncate">
                                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                            booking.payment_status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                            booking.payment_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                            booking.payment_status === 'CANCELLED' ? 'bg-red-100 text-red-800' : 
                                                            booking.payment_status === 'BLOCKED' ? 'bg-orange-100 text-orange-800' :
                                                            'bg-gray-100 text-gray-800'
                                                        }`}>
                                                            {booking.payment_status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-gray-900 max-w-[200px] truncate">
                                                        <div className="flex gap-2">
                                                            {canCancelBooking(booking) && (
                                                                <Button
                                                                    onClick={() => handleCancelBooking(booking.id.toString())}
                                                                    variant="danger"
                                                                    size="sm"
                                                                    className="bg-red-500 hover:bg-red-600 text-white text-xs"
                                                                    disabled={slotLoading}
                                                                >
                                                                    <Trash2 className="h-3 w-3 mr-1" /> Cancel
                                                                </Button>
                                                            )}
                                                            {booking.payment_status === 'BLOCKED' && (
                                                                <Button
                                                                    onClick={() => handleCancelBooking(booking.id.toString())}
                                                                    variant="danger"
                                                                    size="sm"
                                                                    className="bg-orange-500 hover:bg-orange-600 text-white text-xs"
                                                                    disabled={loading}
                                                                >
                                                                    <UserCheck className="h-3 w-3 mr-1" /> Unblock
                                                                </Button>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                    {/* Pagination Controls */}
                                        <div className="flex justify-center items-center p-3 border-t border-gray-200 space-x-4">
                                            <Button 
                                                size="sm"
                                                onClick={() => handlePageChangesession(currentPagesession - 1)}
                                                disabled={currentPagesession === 1}
                                            >
                                                Prev
                                            </Button>

                                            <span className="text-sm font-medium text-gray-700">
                                                Page {currentPagesession} of {totalPagesessions || 1}
                                            </span>

                                            <Button 
                                                size="sm"
                                                onClick={() => handlePageChangesession(currentPagesession + 1)}
                                                disabled={currentPagesession === totalPagesessions || totalPagesessions === 0}
                                            >
                                                Next
                                            </Button>
                                        </div>
                                </div>
                            ) : (
                                <p className="text-gray-600 italic text-sm sm:text-base">No booked sessions found for this therapist.</p>
                            )}
                        </div>
                    </div>
                )}

                {/* All Booked Slots Table - Responsive */}
                <div className="mt-8 sm:mt-12">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
                        <h2 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-700">All Booked Slots</h2>
                        <div className="flex items-center gap-2">
                            <label htmlFor="all-bookings-entries" className="text-xs sm:text-sm text-gray-600">Show:</label>
                            <select
                                id="all-bookings-entries"
                                value={allBookingsEntries}
                                onChange={(e) => {
                                    setAllBookingsEntries(Number(e.target.value));
                                    setCurrentPage(1); // reset to first page
                                }}
                                className="border-gray-300 rounded-md text-xs sm:text-sm p-1"
                            >
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="overflow-x-auto bg-white shadow-sm rounded-lg">
                        <div className="lg:hidden space-y-3 p-2">
                            {paginatedBookings.map((booking) => (
                                <Card key={booking.id} className="p-3">
                                    <div className="space-y-2">
                                        <div className="flex justify-between items-start">
                                            <div>
                                                <p className="font-medium text-sm">ID: {booking.id}</p>
                                                <p className="text-xs text-gray-600">{booking.client_full_name || 'N/A'}</p>
                                            </div>
                                            <span className={`px-2 py-1 text-xs rounded-full ${
                                                booking.payment_status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                booking.payment_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                booking.payment_status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                booking.payment_status === 'BLOCKED' ? 'bg-orange-100 text-orange-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {booking.payment_status}
                                            </span>
                                        </div>
                                        <div className="text-xs text-gray-600 space-y-1">
                                            <p>{booking.therapist_name || 'N/A'}</p>
                                            <p>{formatDateForDisplay(booking.booking_date)} • {formatTime(booking.booking_time_slot_start?.substring(0,5) || '')}</p>
                                            <p>{booking.booking_type}</p>
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {canCancelBooking(booking) && (
                                                <Button
                                                    onClick={() => handleCancelBooking(booking.id.toString())}
                                                    variant="danger"
                                                    size="xs"
                                                    className="text-xs"
                                                    disabled={loading}
                                                >
                                                    <Trash2 className="h-3 w-3 mr-1" /> Cancel
                                                </Button>
                                            )}
                                            {booking.payment_status === 'BLOCKED' && (
                                                <Button
                                                    onClick={() => handleCancelBooking(booking.id.toString())}
                                                    variant="danger"
                                                    size="xs"
                                                    className="text-xs bg-orange-500 hover:bg-orange-600"
                                                    disabled={loading}
                                                >
                                                    <UserCheck className="h-3 w-3 mr-1" /> Unblock
                                                </Button>
                                            )}
                                            {booking.payment_status === 'PENDING' && !booking.payment_link_url && (
                                                <Button
                                                    onClick={() => handleGeneratePaymentLink(booking)}
                                                    variant="outline"
                                                    size="xs"
                                                    className="text-xs border-blue-500 text-blue-500"
                                                    disabled={generatingLinkId === booking.id.toString()}
                                                >
                                                    {generatingLinkId === booking.id.toString() ? (
                                                        <Loader2 className="h-3 w-3 animate-spin" />
                                                    ) : (
                                                        <><Link className="h-3 w-3 mr-1" /> Link</>
                                                    )}
                                                </Button>
                                            )}
                                            {booking.payment_status === 'PENDING' && booking.payment_link_url && (
                                                <Button
                                                    onClick={() => handleCopyingLink(booking)}
                                                    variant="secondary"
                                                    size="xs"
                                                    className="text-xs border-blue-500 text-blue-500"
                                                >
                                                    <Link className="h-3 w-3 mr-1" /> Copy
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>
                        
                        <table className="hidden lg:table min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Client</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Therapist</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                                    <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedBookings.map((booking) => (
                                    <tr key={booking.id} className="h-14"> {/* Fixed row height */}
                                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{booking.id}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{booking.client_full_name || 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{booking.therapist_name || 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{formatDateForDisplay(booking.booking_date) || 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{booking.booking_time_slot_start ? formatTime(booking.booking_time_slot_start.substring(0,5)) : 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[150px] truncate">{booking.booking_type || 'N/A'}</td>
                                        <td className="px-4 py-3 text-sm max-w-[150px] truncate">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                booking.payment_status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                                                booking.payment_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                                                booking.payment_status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                                                booking.payment_status === 'BLOCKED' ? 'bg-orange-100 text-orange-800' :
                                                'bg-gray-100 text-gray-800'
                                            }`}>
                                                {booking.payment_status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-900 max-w-[200px] truncate">
                                            <div className="flex items-center space-x-2">
                                                {canCancelBooking(booking) && (
                                                    <Button
                                                        onClick={() => handleCancelBooking(booking.id.toString())}
                                                        variant="danger"
                                                        size="sm"
                                                        className="bg-red-500 hover:bg-red-600 text-white text-xs"
                                                        disabled={loading}
                                                    >
                                                        <Trash2 className="h-3 w-3 mr-1" /> Cancel
                                                    </Button>
                                                )}
                                                {booking.payment_status === 'BLOCKED' && (
                                                    <Button
                                                        onClick={() => handleCancelBooking(booking.id.toString())}
                                                        variant="danger"
                                                        size="sm"
                                                        className="bg-orange-500 hover:bg-orange-600 text-white text-xs"
                                                        disabled={loading}
                                                    >
                                                        <UserCheck className="h-3 w-3 mr-1" /> Unblock
                                                    </Button>
                                                )}
                                                {booking.payment_status === 'PENDING' && !booking.payment_link_url && (
                                                    <Button
                                                        onClick={() => handleGeneratePaymentLink(booking)}
                                                        variant="outline"
                                                        size="sm"
                                                        className="border-blue-500 text-blue-500 hover:bg-blue-50 text-xs"
                                                        disabled={generatingLinkId === booking.id.toString()}
                                                    >
                                                        {generatingLinkId === booking.id.toString() ? (
                                                            <Loader2 className="h-3 w-3 animate-spin" />
                                                        ) : (
                                                            <><Link className="h-3 w-3 mr-1" /> Generate Link</>
                                                        )}
                                                    </Button>
                                                )}
                                                {booking.payment_status === 'PENDING' && booking.payment_link_url && (
                                                    <Button
                                                        onClick={() => handleCopyingLink(booking)}
                                                        variant="secondary"
                                                        size="sm"
                                                        className="border-blue-500 text-blue-500 hover:bg-blue-50 text-xs"
                                                    >
                                                        <Link className="h-3 w-3 mr-1" /> Copy Link
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {/* Pagination Controls */}
                        <div className="flex justify-center items-center p-3 border-t border-gray-200 space-x-4">
                            <Button 
                                size="sm"
                                onClick={() => handlePageChange(currentPage - 1)}
                                disabled={currentPage === 1}
                            >
                                Prev
                            </Button>

                            <span className="text-sm font-medium text-gray-700">
                                Page {currentPage} of {totalPages || 1}
                            </span>

                            <Button 
                                size="sm"
                                onClick={() => handlePageChange(currentPage + 1)}
                                disabled={currentPage === totalPages || totalPages === 0}
                            >
                                Next
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;