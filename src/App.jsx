import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store';
import { useEffect } from 'react';
import wsManager from './services/ws-manager';


// Pages
import LandingPage from './pages/LandingPage/LandingPage';
import AuthPage from './pages/Auth/AuthPage';
import GoogleCallback from './pages/Auth/GoogleCallback';
// Patient Pages
import PatientDashboard from './pages/Patient/PatientDashboard';
import PatientProfileSetup from './pages/Patient/ProfileSetup';
import BookingForm from './pages/Patient/BookingForm';
import BookingDetails from './pages/Patient/BookingDetails';
import AddressesPage from './pages/Patient/AddressesPage';
// Guardian Pages
import GuardianDashboard from './pages/Guardian/GuardianDashboard';
import GuardianProfileSetup from './pages/Guardian/ProfileSetup';
// Shared Pages
import Profile from './pages/Shared/Profile';

// Initialize React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

/**
 * Protected Route Component
 * Redirects to auth if not authenticated
 */
const ProtectedRoute = ({ children, requiredRole }) => {
  const { isAuthenticated, user } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to={`/${requiredRole.toLowerCase()}/auth`} replace />;
  }

  if (user?.role !== requiredRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * Main App Component
 */
function App() {
  const { isAuthenticated, token } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated && token) {
      wsManager.init(token);
    } else {
      wsManager.disconnect();
    }
  }, [isAuthenticated, token]);

  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Landing Page */}
          <Route path="/" element={<LandingPage />} />

          {/* Google OAuth Callback */}
          <Route path="/auth/google/callback" element={<GoogleCallback />} />

          {/* Patient Routes */}
          <Route path="/patient/auth" element={<AuthPage />} />
          <Route
            path="/patient/dashboard"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/profile-setup"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <PatientProfileSetup />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/book"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <BookingForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/booking/:id"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <BookingDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guardian/booking/:id"
            element={
              <ProtectedRoute requiredRole="GUARDIAN">
                <BookingDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/profile"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/patient/addresses"
            element={
              <ProtectedRoute requiredRole="PATIENT">
                <AddressesPage />
              </ProtectedRoute>
            }
          />

          {/* Guardian Routes */}
          <Route path="/guardian/auth" element={<AuthPage />} />
          <Route
            path="/guardian/dashboard"
            element={
              <ProtectedRoute requiredRole="GUARDIAN">
                <GuardianDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/guardian/profile-setup"
            element={
              <ProtectedRoute requiredRole="GUARDIAN">
                <GuardianProfileSetup />
              </ProtectedRoute>
            }
          />

          <Route
            path="/guardian/profile"
            element={
              <ProtectedRoute requiredRole="GUARDIAN">
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route path="/doctor/auth" element={<AuthPage />} />
          <Route
            path="/doctor/contact"
            element={
              <div className="container" style={{ padding: '2rem', minHeight: '100vh' }}>
                <h1>Doctor / Hospital Partnership</h1>
                <p>Contact form for doctor/hospital onboarding will go here.</p>
                {/* Doctor contact form component will go here */}
              </div>
            }
          />
          <Route
            path="/doctor/dashboard"
            element={
              <ProtectedRoute requiredRole="DOCTOR">
                <div className="container" style={{ padding: '2rem' }}>
                  <h1>Doctor Dashboard</h1>
                  <p>Doctor dashboard will go here (Phase 2).</p>
                </div>
              </ProtectedRoute>
            }
          />

          {/* 404 Not Found */}
          <Route
            path="*"
            element={
              <div className="container" style={{ padding: '2rem', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <h1>404 - Page Not Found</h1>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" className="btn btn-primary" style={{ marginTop: '1rem', display: 'inline-block' }}>
                  Go Home
                </a>
              </div>
            }
          />
        </Routes>
      </Router>
    </QueryClientProvider>
  );
}

export default App;
