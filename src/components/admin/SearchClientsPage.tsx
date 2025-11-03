import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAdminUserDetails, removeAdminAuthToken, searchClients } from '../../services/adminApi';
import { AdminUserDetails, PatientDetail } from '../../types';
import { Loader2, XCircle, RefreshCw, LogOut, ClipboardPlus, BanknoteIcon, Home, CalendarDays, UserCircle } from 'lucide-react';
import Button from '../ui/Button';
import { v4 as uuidv4 } from 'uuid';

interface SearchClientsPageProps {
  onLogout: () => void;
}

const SearchClientsPage: React.FC<SearchClientsPageProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [adminUser, setAdminUser] = useState<AdminUserDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PatientDetail[]>([]);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage] = useState(10);

  const totalPages = Math.ceil(searchResults.length / rowsPerPage);
  const paginatedResults = searchResults.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  const handleLogout = useCallback(() => {
    removeAdminAuthToken();
    onLogout();
    navigate('/admin/login');
  }, [onLogout, navigate]);

  const handleSearch = useCallback(async () => {
    setIsSearching(true);
    setError(null);
    setCurrentPage(1); // Reset page when new search
    try {
      const data = await searchClients(searchQuery);
      setSearchResults(data);
    } catch (err: any) {
      setError(err.message || 'Failed to search for clients.');
    } finally {
      setIsSearching(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    const userDetails = getAdminUserDetails();
    if (!userDetails) {
      handleLogout();
    } else {
      setAdminUser(userDetails);
      setLoading(false);
      handleSearch();
    }
  }, [handleLogout, handleSearch]);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages) return;
    setCurrentPage(page);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64 font-sans bg-secondary">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="ml-3 text-gray-600">Loading user data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen font-sans bg-secondary">
        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Error</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()} className="mt-4">
          <RefreshCw className="h-4 w-4 mr-2" /> Retry
        </Button>
      </div>
    );
  }

  const adminUserDetails = getAdminUserDetails();
  const isSuperAdmin = adminUserDetails?.is_superadmin;

  return (
    <div className="flex min-h-screen bg-secondary">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white flex flex-col py-6 px-4 font-sans shadow-lg">
        <div className="text-xl font-bold mb-8">Admin Panel</div>
        <p className="text-sm text-gray-400 mb-4">Hello, {adminUser?.username || 'Admin'}!</p>
        <nav className="flex-grow">
          <ul className="space-y-2">
            <li onClick={() => navigate('/admin/dashboard')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
              <Home className="h-5 w-5 mr-3" /> Dashboard
            </li>
            <li onClick={() => navigate('/admin/calendar')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
              <CalendarDays className="h-5 w-5 mr-3" /> Calendar View
            </li>
            <li onClick={() => navigate('/admin/patients')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
              <UserCircle className="h-5 w-5 mr-3" /> Client List
            </li>
            {isSuperAdmin && (
              <>
                <li onClick={() => navigate('/admin/Reports')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                  <ClipboardPlus className="h-5 w-5 mr-3" /> Reports
                </li>
                <li onClick={() => navigate('/admin/Income')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                  <BanknoteIcon className="h-5 w-5 mr-3" /> Income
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

      {/* Main content */}
      <div className="flex-grow overflow-auto h-screen p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Search Clients</h1>
        <div className="flex items-center space-x-2 mb-6">
          <input
            type="text"
            className="w-full px-4 py-2 border rounded-md shadow-sm"
            placeholder="Search by name"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => { if (e.key === 'Enter') handleSearch(); }}
          />
          <Button onClick={handleSearch} disabled={isSearching}>
            {isSearching ? 'Searching...' : 'Search'}
          </Button>
        </div>

        {searchResults.length > 0 ? (
          <>
            <div className="overflow-x-auto bg-white shadow-md rounded-lg">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Sr No.</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Patient Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mobile</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">State</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">City</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedResults.map((client, index) => (
                    <tr
                      key={uuidv4()}
                      className="hover:bg-gray-50 cursor-pointer"
                      onClick={() => navigate(`/admin/clients?search=${client.name}`)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{(currentPage - 1) * rowsPerPage + index + 1}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-500">{client.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.email}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.phone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.state}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{client.city}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center items-center p-3 border-t border-gray-200 space-x-4 mt-4">
              <Button size="sm" onClick={() => handlePageChange(currentPage - 1)} disabled={currentPage === 1}>Prev</Button>
              <span className="text-sm font-medium text-gray-700">
                Page {currentPage} of {totalPages || 1}
              </span>
              <Button size="sm" onClick={() => handlePageChange(currentPage + 1)} disabled={currentPage === totalPages || totalPages === 0}>Next</Button>
            </div>
          </>
        ) : (
          <p className="text-center text-gray-500 mt-8">No clients found. Try searching by name, email, or mobile number.</p>
        )}
      </div>
    </div>
  );
};

export default SearchClientsPage;