// components/admin/IncomePage.tsx
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchAdminIncome, removeAdminAuthToken } from '../../services/adminApi';
import { IncomeResponse } from '../../types';
import { Loader2, XCircle, LogOut, Home, BanknoteIcon, ClipboardPlus, ChevronLeft, ChevronRight, CalendarDays, UserCircle } from 'lucide-react'; // Added ChevronLeft, ChevronRight
import Button from '../ui/Button';

interface IncomePageProps {
  onLogout: () => void;
}

const IncomePage: React.FC<IncomePageProps> = ({ onLogout }) => {
  const navigate = useNavigate();
  const [incomeData, setIncomeData] = useState<IncomeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10); // Default items per page

  const handleLogout = () => {
      removeAdminAuthToken();
      onLogout();
      navigate('/admin/login');
  };

  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return 'N/A';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };


  useEffect(() => {
    const loadIncomeData = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchAdminIncome();
        // Sort payments by booking date in descending order (most recent first)
        const sortedPayments = data.payments.sort((a, b) => {
            const dateA = new Date(a.booking_date).getTime();
            const dateB = new Date(b.booking_date).getTime();
            return dateB - dateA;
        });
        setIncomeData({ ...data, payments: sortedPayments });
      } catch (err: any) {
        setError(err.message || 'Failed to load income data.');
      } finally {
        setLoading(false);
      }
    };

    loadIncomeData();
  }, []);

  // Calculate total pages
  const totalPages = incomeData ? Math.ceil(incomeData.payments.length / itemsPerPage) : 0;

  // Get current items for the table
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentPayments = incomeData ? incomeData.payments.slice(indexOfFirstItem, indexOfLastItem) : [];

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1); // Reset to first page when items per page changes
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen font-sans bg-secondary">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="ml-3 text-gray-600">Loading income data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen font-sans bg-secondary">
        <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-800 mb-2">Error Loading Income</h2>
        <p className="text-red-600 mb-4">{error}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-secondary">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white flex flex-col py-6 px-4 font-sans shadow-lg">
        <div className="text-xl font-bold mb-8">Admin Panel</div>
        <nav className="flex-grow">
          <ul className="space-y-2">
            <li>
              <div
                onClick={() => navigate('/admin/dashboard')}
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <Home className="h-5 w-5 mr-3" /> Dashboard
              </div>
              <div onClick={() => navigate('/admin/calendar')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                  <CalendarDays className="h-5 w-5 mr-3" /> Calendar View
              </div>
            </li>
            <li>
              <div onClick={() => navigate('/admin/patients')} className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer">
                  <UserCircle className="h-5 w-5 mr-3" /> Client List
              </div>
              </li>
            <li>
              <div
                onClick={() => navigate('/admin/Reports')}
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <ClipboardPlus className="h-5 w-5 mr-3" /> Reports
              </div>
            </li>
            <li>
              <div
                onClick={() => navigate('/admin/Income')}
                className="flex items-center px-3 py-2 rounded-md bg-gray-700 transition-colors cursor-pointer"
              >
                <BanknoteIcon className="h-5 w-5 mr-3" /> Income
              </div>
            </li>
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

      {/* Main Content Area */}
      <div className="flex-grow overflow-auto h-screen p-4 sm:p-6 lg:p-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Income Report</h1>

        {incomeData && incomeData.payments.length > 0 ? (
          <>
            <div className="bg-primary-light p-6 rounded-lg shadow-md mb-8">
              <h2 className="text-xl font-semibold text-primary-dark mb-2">Total Collected:</h2>
              <p className="text-4xl font-bold text-primary">₹{incomeData.total_amount.toFixed(2)}</p>
            </div>

            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold text-gray-700">All Transactions</h2>
                <div className="flex items-center">
                    <label htmlFor="items-per-page" className="mr-2 text-sm text-gray-600">Show:</label>
                    <select
                        id="items-per-page"
                        value={itemsPerPage}
                        onChange={handleItemsPerPageChange}
                        className="border-gray-300 rounded-md text-sm"
                    >
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                    </select>
                </div>
            </div>

            <div className="overflow-x-auto bg-white shadow-md rounded-lg mb-4">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Txn ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Phone</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {currentPayments.map((payment, index) => (
                    <tr key={payment.payment_transaction_id || index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{payment.payment_transaction_id}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{payment.client_name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{payment.client_phone}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{formatDateForDisplay(payment.booking_date)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-green-700">₹{payment.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
          <div className="text-center py-10 font-sans">
            <p className="text-gray-600 italic">No income data available.</p>
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Total Income: ₹0.00</h2>
          </div>
        )}
      </div>
    </div>
  );
};

export default IncomePage;