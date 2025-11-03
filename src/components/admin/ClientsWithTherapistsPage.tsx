// src/components/admin/ClientsWithTherapistsPage.tsx

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom'; // Import useSearchParams
import { fetchClientsWithTherapists, removeAdminAuthToken, getAdminUserDetails } from '../../services/adminApi';
import { ClientBookingDetail } from '../../types';
import { Loader2, XCircle, RefreshCw, LogOut, Home, CalendarDays, ClipboardPlus, BanknoteIcon, CheckCircle, ChevronLeft, ChevronRight, UserCircle } from 'lucide-react';
import Button from '../ui/Button';
import { v4 as uuidv4 } from 'uuid';

interface ClientsWithTherapistsPageProps {
  onLogout: () => void;
}

const ClientsWithTherapistsPage: React.FC<ClientsWithTherapistsPageProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // NEW: Hook to access search params
  const [clients, setClients] = useState<ClientBookingDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [itemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [adminUser, setAdminUser] = useState<any>(null);

  const handleLogout = useCallback(() => {
    removeAdminAuthToken();
    onLogout();
    navigate('/admin/login');
  }, [onLogout, navigate]);
    const searchQuery = searchParams.get('search')?.toLowerCase() || '';
  const loadClientsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const userDetails = getAdminUserDetails();
      if (!userDetails) {
        handleLogout();
        return;
      }
      setAdminUser(userDetails);
      // The data is already an array of objects with the correct structure.
      const data = await fetchClientsWithTherapists(searchQuery);
      setClients(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load client data.');
      if (err.message.includes("Unauthorized")) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  }, [handleLogout]);

  useEffect(() => {
    loadClientsData();
  }, [loadClientsData]);

  // Filter clients based on search query (using new object structure)
  const filteredClients = useMemo(() => {
    const searchQuery = searchParams.get('search')?.toLowerCase() || '';
    if (!searchQuery) {
      return clients;
    }
    return clients.filter(client => {
      const clientName = client.client_full_name?.toLowerCase() || '';
      return clientName.includes(searchQuery);
    });
  }, [clients, searchParams]);

  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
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
      return timeStr;
    }
  };

  const handlePageChange = useCallback((pageNumber: number) => {
    if (pageNumber >= 1 && pageNumber <= totalPages) {
      setCurrentPage(pageNumber);
    }
  }, [filteredClients, itemsPerPage]);

  const totalPages = filteredClients.length > 0 ? Math.ceil(filteredClients.length / itemsPerPage) : 0;
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentClients = filteredClients.slice(indexOfFirstItem, indexOfLastItem);


  const handleRowClick = (clientName: string) => {
    navigate(`/admin/clients?search=${encodeURIComponent(clientName)}`);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen font-sans bg-secondary">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="ml-3 text-gray-600">Loading client data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen font-sans bg-gray-100">
        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Data</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <button onClick={loadClientsData} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center">
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </button>
        <button onClick={handleLogout} className="mt-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-200 transition-colors ml-2">Logout</button>
      </div>
    );
  }

  const isSuperAdmin = adminUser?.is_superadmin;

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white flex flex-col py-6 px-4 font-sans shadow-lg">
        <div className="text-xl font-bold mb-8">Admin Panel</div>
        <p className="text-sm text-gray-400 mb-4">Hello, {adminUser?.username || 'Admin'}!</p>
        <nav className="flex-grow">
          <ul className="space-y-2">
            <li>
              <div
                onClick={() => navigate('/admin/dashboard')}
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <Home className="h-5 w-5 mr-3" /> Dashboard
              </div>
            </li>
            <li>
              <div onClick={() => navigate('/admin/calendar')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                <CalendarDays className="h-5 w-5 mr-3" /> Calendar View
              </div>
            </li>
            <li>
              <div onClick={() => navigate('/admin/patients')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                <UserCircle className="h-5 w-5 mr-3" /> Client List
              </div>
            </li>
            {isSuperAdmin && (
              <>
                <li>
                  <div onClick={() => navigate('/admin/reports')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                    <ClipboardPlus className="h-5 w-5 mr-3" /> Reports
                  </div>
                </li>
                <li>
                  <div onClick={() => navigate('/admin/income')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                    <BanknoteIcon className="h-5 w-5 mr-3" /> Income
                  </div>
                </li>
              </>
            )}
          </ul>
        </nav>
        <div className="mt-auto">
          <Button onClick={handleLogout} variant="outline" className="w-full text-red-400 border-red-400 hover:bg-red-900">
            <LogOut className="h-4 w-4 mr-2" /> Logout
          </Button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-grow p-8 overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Clients & Bookings</h1>
          <button onClick={loadClientsData} className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-200 transition-colors flex items-center">
            <RefreshCw className="h-4 w-4 mr-2" /> Refresh Data
          </button>
        </div>

        {filteredClients.length > 0 ? (
          <>
            <div className="overflow-x-auto bg-white shadow-md rounded-lg">
              <div className="overflow-y-auto max-h-96">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Email</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Phone</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Session Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Notes</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client City</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client State</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Therapist Name</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {currentClients.map((client) => {
                      // Directly access fields from the new object structure
                      // For city/state, if location_address is a string, split or fallback to N/A
                      let city = 'N/A';
                      let state = 'N/A';
                      if (typeof client.data?.location_address === 'string') {
                        // Try to split by comma or just show as city
                        const parts = client.data.location_address.split(',');
                        city = (parts[0] || '').trim() || 'N/A';
                        state = (parts[1] || '').trim() || 'N/A';
                      }
                      return (
                        <tr key={uuidv4()} className="hover:bg-gray-50 cursor-pointer" onClick={() => handleRowClick(client.client_full_name)}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{client.id}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{client.client_full_name || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.client_email || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.client_mobile || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.booking_type || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.client_note || '--'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.city || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.state || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.therapist_details?.name || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDateForDisplay(client.data?.booking_date)}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatTime(String(client.data?.booking_time_slot_start || ''))}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.data?.booking_type || 'N/A'}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              client.payment_status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                              client.payment_status === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                              client.payment_status === 'CANCELLED' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {client.payment_status || 'N/A'}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {client.cancelled ? <XCircle className="h-5 w-5 text-red-500" /> : <CheckCircle className="h-5 w-5 text-green-500" />}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex justify-end items-center mt-4 space-x-2">
                <Button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  variant="outline"
                  size="sm"
                >
                  <ChevronLeft className="h-4 w-4 mr-1" /> Previous
                </Button>
                <span className="text-sm text-gray-700">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  variant="outline"
                  size="sm"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-600 italic mt-8">No client booking data available.</p>
        )}
      </div>
    </div>
  );
};

export default ClientsWithTherapistsPage;