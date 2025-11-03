// src/AdminApp.tsx
import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import ReportsPage from './components/admin/ReportsPage';
import IncomePage from './components/admin/IncomePage';
import CalendarViewPage from './components/admin/CalendarViewPage';
import ClientsWithTherapistsPage from './components/admin/ClientsWithTherapistsPage';
import SearchClientsPage from './components/admin/SearchClientsPage';

import { getAdminAuthToken, getAdminUserDetails, removeAdminAuthData } from './services/adminApi';
import { Loader2 } from 'lucide-react'; // Import Loader2 icon

const AdminApp: React.FC = () => {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true); // NEW: State to track auth loading
  const navigate = useNavigate();

  // Check login status on mount
  useEffect(() => {
    const checkAuthStatus = () => {
      const token = getAdminAuthToken();
      const userDetails = getAdminUserDetails();
      
      if (token && userDetails && userDetails.is_active) { // Ensure user is active
        setIsAdminLoggedIn(true);
      } else {
        setIsAdminLoggedIn(false);
        // If token exists but user details are invalid or inactive, clear them
        if (token && (!userDetails || !userDetails.is_active)) {
          removeAdminAuthData();
        }
      }
      setLoadingAuth(false); // Auth status is now determined
    };

    checkAuthStatus();
  }, []); // Runs once on mount

  const handleLoginSuccess = () => {
    setIsAdminLoggedIn(true);
    navigate('/admin/dashboard');
  };

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    removeAdminAuthData();
    navigate('/admin/login');
  };

  // NEW: Render a loading spinner while authentication status is being determined
  if (loadingAuth) {
    return (
      <div className="flex justify-center items-center min-h-screen font-sans bg-secondary">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
        <p className="ml-3 text-gray-600">Checking admin access...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-secondary">
      <main className="">
        <Routes>
          <Route
            path="login"
            element={isAdminLoggedIn ? <Navigate to="/admin/dashboard" replace /> : <AdminLogin onLoginSuccess={handleLoginSuccess} />}
          />
          <Route
            path="dashboard"
            element={isAdminLoggedIn ? <AdminDashboard onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
          />
          <Route
            path="reports"
            element={isAdminLoggedIn ? <ReportsPage onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />} 
          />
          <Route
            path="income"
            element={isAdminLoggedIn ? <IncomePage onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
          />
          <Route
            path="calendar"
            element={isAdminLoggedIn ? <CalendarViewPage onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
          />
          <Route
            path="clients"
            element={isAdminLoggedIn ? <ClientsWithTherapistsPage onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
          />
          <Route
            path="patients"
            element={isAdminLoggedIn ? <SearchClientsPage onLogout={handleLogout} /> : <Navigate to="/admin/login" replace />}
          />
          <Route
            path="/"
            element={<Navigate to="login" replace />}
          />
        </Routes>
      </main>
    </div>
  );
};

export default AdminApp;