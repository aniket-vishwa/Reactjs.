// components/admin/ReportsPage.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate
import { removeAdminAuthToken, fetchInventoryReport, fetchEODReport, fetchTherapistMonthlyReport } from '../../services/adminApi';
import { InventoryReportResponse, EODReportResponse, TherapistMonthlyReportResponse } from '../../types'; // Import types
import { Loader2, Download, RefreshCw, XCircle, LogOut, Home, BanknoteIcon, ClipboardPlus, CalendarDays, UserCircle } from 'lucide-react'; // Import icons for sidebar
import Button from '../ui/Button';
import * as XLSX from 'xlsx'; // Import xlsx library

interface ReportsPageProps {
  onLogout: () => void; // Add onLogout prop
}

const ReportsPage: React.FC<ReportsPageProps> = ({ onLogout }) => { // Destructure onLogout
  const navigate = useNavigate(); // Initialize useNavigate
  const [reportType, setReportType] = useState<'inventory' | 'eod' | 'therapist_monthly'>('inventory');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Report-specific data states
  const [inventoryReport, setInventoryReport] = useState<InventoryReportResponse | null>(null);
  const [eodReport, setEodReport] = useState<EODReportResponse | null>(null);
  const [therapistMonthlyReport, setTherapistMonthlyReport] = useState<TherapistMonthlyReportResponse | null>(null);

  // Parameters for EOD/Monthly reports
  const [eodDate, setEodDate] = useState(new Date().toISOString().split('T')[0]); // Today's date
  const [monthlyYear, setMonthlyYear] = useState(new Date().getFullYear());
  const [monthlyMonth, setMonthlyMonth] = useState(new Date().getMonth() + 1); // 1-12
  const formatDateForDisplay = (dateStr: string): string => {
    if (!dateStr) return 'N/A';
        const date = new Date(dateStr + 'T00:00:00');
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  };

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (reportType === 'inventory') {
        const data = await fetchInventoryReport();
        setInventoryReport(data);
      } else if (reportType === 'eod') {
        const data = await fetchEODReport(eodDate);
        setEodReport(data);
      } else if (reportType === 'therapist_monthly') {
        const data = await fetchTherapistMonthlyReport(monthlyYear, monthlyMonth);
        setTherapistMonthlyReport(data);
      }
    } catch (err: any) {
      setError(err.message || `Failed to load ${reportType} report.`);
    } finally {
      setLoading(false);
    }
  }, [reportType, eodDate, monthlyYear, monthlyMonth]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleDownloadExcel = () => {
    let dataToExport: any[] = [];
    let fileName = 'report.xlsx';
    let sheetName = 'Report';

    if (reportType === 'inventory' && inventoryReport) {
      dataToExport = inventoryReport.payments.map(p => ({
        Amount: p.amount,
        'Payment ID': p.payment_transaction_id,
        'Client Name': p.client_name,
        'Client Phone': p.client_phone,
        'Booking Date': p.booking_date,
      }));
      fileName = `Inventory_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
      sheetName = 'Inventory';
    } else if (reportType === 'eod' && eodReport) {
      dataToExport = eodReport.details.map(d => ({
        'Booking ID': d.booking_id,
        'Client Name': d.client_name,
        'Therapist ID': d.therapist_id,
        'Service ID': d.service_id,
        'Payment Status': d.payment_status,
        Cancelled: d.cancelled ? 'Yes' : 'No',
        Amount: d.amount,
      }));
      // Add summary row
      dataToExport.push({}); // Empty row for separation
      dataToExport.push({
        'Booking ID': 'Summary',
        'Client Name': `Total Bookings: ${eodReport.total_bookings_today}`,
        'Therapist ID': `Completed: ${eodReport.completed_bookings_today}`,
        'Service ID': `Cancelled: ${eodReport.cancelled_bookings_today}`,
        'Payment Status': `Total Income: ₹${eodReport.total_income_today.toFixed(2)}`,
      });

      fileName = `EOD_Report_${eodReport.report_date}.xlsx`;
      sheetName = 'End_of_Day';
    } else if (reportType === 'therapist_monthly' && therapistMonthlyReport) {
      dataToExport = therapistMonthlyReport.therapist_performance.map(p => ({
        'Therapist ID': p.therapist_id,
        'Therapist Name': p.therapist_name,
        'Total Sessions': p.total_sessions,
        'Completed Sessions': p.completed_sessions,
        'Missed/Cancelled Sessions': p.missed_or_cancelled_sessions,
        'Total Income': p.total_income,
      }));
      fileName = `Therapist_Monthly_Report_${therapistMonthlyReport.year}-${therapistMonthlyReport.month}.xlsx`;
      sheetName = 'Therapist_Monthly';
    } else {
      alert('No data to export.');
      return;
    }

    if (dataToExport.length > 0) {
      const ws = XLSX.utils.json_to_sheet(dataToExport);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
      XLSX.writeFile(wb, fileName);
    } else {
      alert('No data to export.');
    }
  };

  const handleLogout = () => {
      removeAdminAuthToken();
      onLogout();
      navigate('/admin/login');
  };

  if (loading && !inventoryReport && !eodReport && !therapistMonthlyReport) { // Initial loading state for full page
    return (
      <div className="flex justify-center items-center min-h-screen font-sans bg-secondary">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="ml-3 text-gray-600">Loading reports data...</p>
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
                className="flex items-center px-3 py-2 rounded-md bg-gray-700 transition-colors cursor-pointer"
                /* Highlight active page */ // <-- MOVE THE COMMENT HERE
              >
                <ClipboardPlus className="h-5 w-5 mr-3" /> Reports
              </div>
            </li>
            <li>
              <div
                onClick={() => navigate('/admin/Income')}
                className="flex items-center px-3 py-2 rounded-md hover:bg-gray-700 transition-colors cursor-pointer"
              >
                <BanknoteIcon className="h-5 w-5 mr-3" /> Income
              </div>
            </li>
            {/* Add other admin menu items here if any */}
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
        <h1 className="text-3xl font-bold text-gray-800 mb-6">Reports</h1>

        {/* Report Type Selection */}
        <div className="flex flex-wrap gap-4 mb-6"> {/* Use flex-wrap for better responsiveness */}
          <Button
            onClick={() => setReportType('inventory')}
            variant={reportType === 'inventory' ? 'primary' : 'outline'}
          >
            Inventory (PhonePe Income)
          </Button>
          <Button
            onClick={() => setReportType('eod')}
            variant={reportType === 'eod' ? 'primary' : 'outline'}
          >
            End of Day Report
          </Button>
          <Button
            onClick={() => setReportType('therapist_monthly')}
            variant={reportType === 'therapist_monthly' ? 'primary' : 'outline'}
          >
            Therapist Monthly Report
          </Button>
        </div>

        {/* Report Parameters (Conditional) */}
        {reportType === 'eod' && (
          <div className="mb-4 flex items-center space-x-2">
            <label htmlFor="eodDate" className="text-gray-700">Date:</label>
            <input
              type="date"
              id="eodDate"
              value={eodDate}
              onChange={(e) => setEodDate(e.target.value)}
              className="border-gray-300 rounded-md px-3 py-1 text-sm"
            />
          </div>
        )}
        {reportType === 'therapist_monthly' && (
          <div className="mb-4 flex items-center space-x-2">
            <label htmlFor="monthlyYear" className="text-gray-700">Year:</label>
            <input
              type="number"
              id="monthlyYear"
              value={monthlyYear}
              onChange={(e) => setMonthlyYear(Number(e.target.value))}
              className="border-gray-300 rounded-md px-3 py-1 text-sm w-24"
              min="2020" max={new Date().getFullYear() + 5}
            />
            <label htmlFor="monthlyMonth" className="text-gray-700">Month:</label>
            <select
              id="monthlyMonth"
              value={monthlyMonth}
              onChange={(e) => setMonthlyMonth(Number(e.target.value))}
              className="border-gray-300 rounded-md px-3 py-1 text-sm w-32"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(monthNum => (
                <option key={monthNum} value={monthNum}>{new Date(0, monthNum - 1).toLocaleString('en-US', { month: 'long' })}</option>
              ))}
            </select>
          </div>
        )}

        {/* Report Display & Download */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          {loading && (inventoryReport || eodReport || therapistMonthlyReport) ? ( // Loading state when re-fetching
            <div className="flex justify-center items-center h-48">
              <Loader2 className="animate-spin h-10 w-10 text-primary" />
              <p className="ml-3 text-gray-600">Loading report...</p>
            </div>
          ) : error ? (
            <div className="text-center text-red-600">
              <XCircle className="h-10 w-10 mx-auto mb-2" />
              <p>{error}</p>
              <Button onClick={loadReport} className="mt-4">
                <RefreshCw className="h-4 w-4 mr-2" /> Retry
              </Button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">
                  {reportType === 'inventory' && 'Inventory Report (PhonePe Income)'}
                  {reportType === 'eod' && `End of Day Report for ${formatDateForDisplay(eodDate)}`}
                  {reportType === 'therapist_monthly' && `Therapist Monthly Report for ${new Date(monthlyYear, monthlyMonth - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}`}
                </h2>
                <Button onClick={handleDownloadExcel} className="bg-green-600 hover:bg-green-700 text-white">
                  <Download className="h-4 w-4 mr-2" /> Download Excel
                </Button>
              </div>

              {/* Report Data Display */}
              {reportType === 'inventory' && inventoryReport && (
                <div>
                  <p className="text-lg font-bold mb-4">Total Amount: ₹{inventoryReport.total_amount.toFixed(2)}</p>
                  {inventoryReport.payments.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Phone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking Date</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {inventoryReport.payments.map((p, index) => (
                            <tr key={p.payment_transaction_id || index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-right">₹{p.amount.toFixed(2)}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.payment_transaction_id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.client_name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.client_phone}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{formatDateForDisplay(p.booking_date)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-gray-600">No payments found for this report.</p>}
                </div>
              )}

              {reportType === 'eod' && eodReport && (
                <div>
                  <p className="text-lg font-bold mb-2">Summary for {formatDateForDisplay(eodReport.report_date)}:</p>
                  <ul className="mb-4 space-y-1">
                    <li>Total Bookings: <span className="font-medium">{eodReport.total_bookings_today}</span></li>
                    <li>Completed Bookings: <span className="font-medium">{eodReport.completed_bookings_today}</span></li>
                    <li>Cancelled Bookings: <span className="font-medium">{eodReport.cancelled_bookings_today}</span></li>
                    <li>Total Income: <span className="font-medium text-green-700">₹{eodReport.total_income_today.toFixed(2)}</span></li>
                  </ul>
                  {eodReport.details.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Booking ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Client Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Therapist Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payment Status</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cancelled</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {eodReport.details.map((d, index) => (
                            <tr key={d.booking_id || index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{d.booking_id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{d.client_name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{d.therapist_name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{d.payment_status}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{d.cancelled ? 'Yes' : 'No'}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-right">₹{d.amount.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-gray-600">No bookings found for this day.</p>}
                </div>
              )}

              {reportType === 'therapist_monthly' && therapistMonthlyReport && (
                <div>
                  <p className="text-lg font-bold mb-2">Performance for {new Date(therapistMonthlyReport.year, therapistMonthlyReport.month - 1).toLocaleString('en-US', { month: 'long', year: 'numeric' })}:</p>
                  {therapistMonthlyReport.therapist_performance.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Therapist ID</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Therapist Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Sessions</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Completed Sessions</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Missed/Cancelled</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Income</th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {therapistMonthlyReport.therapist_performance.map((p, index) => (
                            <tr key={p.therapist_id || index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{p.therapist_id}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.therapist_name}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.total_sessions}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.completed_sessions}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm">{p.missed_or_cancelled_sessions}</td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-right">₹{p.total_income.toFixed(2)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : <p className="text-gray-600">No performance data found for this period.</p>}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;