// App.tsx
import React from 'react';
import { Routes, Route, useNavigate, BrowserRouter } from 'react-router-dom';
import { BookingProvider } from './context/BookingContext';
import BookingFlow from './pages/BookingFlow';
import Header from './components/Header';
import Footer from './components/Footer';
import Confirmation from './components/booking/Confirmation';
import AdminApp from './AdminApp';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage'; 
import TermsAndConditionsPage from './pages/TermsAndConditionsPage';

function App() {
  const navigate = useNavigate();

  return (
      <Routes>
        {/* Route for the Admin Application */}
        <Route path="/admin/*" element={<AdminApp />} />

        {/* Routes for the Main Booking Application */}
        <Route
          path="*"
          element={
            <BookingProvider>
              {/* Mobile-responsive container with proper spacing */}
              <div className="min-h-screen flex flex-col bg-secondary">
                <Header />
                {/* Responsive main content area */}
                <main className="flex-grow w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8 py-4 sm:py-6 md:py-8">
                  <Routes>
                    <Route path="/" element={<BookingFlow />} />
                    <Route path="/book" element={<BookingFlow />} />
                    <Route path="/payment-status" element={<Confirmation />} />
                    <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
                    <Route path="/terms-and-conditions" element={<TermsAndConditionsPage />} />
                  </Routes>
                </main>
                <Footer />
              </div>
            </BookingProvider>
          }
        />
      </Routes>
  );
}

const AppWrapper = () => (
  <BrowserRouter>
    <App />
  </BrowserRouter> 
);

export default AppWrapper;