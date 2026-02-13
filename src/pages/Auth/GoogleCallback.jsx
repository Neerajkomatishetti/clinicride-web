import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';

/**
 * Google OAuth Callback Handler
 * Processes the OAuth callback and redirects to dashboard
 */
const GoogleCallback = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAuthStore();
  const [status, setStatus] = useState('processing');
  const [error, setError] = useState('');

  useEffect(() => {
    handleCallback();
  }, []);

  const handleCallback = async () => {
    try {
      // The backend has already set the cookie and might have returned user data
      // We need to fetch the user profile
      const data = await apiService.profile.getMe();
      
      if (data.token) {
        localStorage.setItem('token', data.token);
      }
      
      setUser(data.user, data.profile, data.token);
      setStatus('success');

      // Redirect based on role
      const role = data.user.role.toLowerCase();
      
      if (data.profileComplete) {
        // Profile is complete, go to dashboard
        navigate(`/${role}/dashboard`, { replace: true });
      } else {
        // Need to complete profile
        navigate(`/${role}/profile-setup`, { replace: true });
      }
    } catch (err) {
      console.error('Callback error:', err);
      setError('Authentication failed. Please try again.');
      setStatus('error');
      
      // Redirect to landing after 3 seconds
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 3000);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, hsl(220, 20%, 10%) 0%, hsl(220, 20%, 12%) 100%)'
    }}>
      <div style={{
        textAlign: 'center',
        padding: '3rem',
        background: 'hsl(220, 18%, 14%)',
        borderRadius: '1.5rem',
        border: '1px solid hsl(220, 16%, 25%)',
        maxWidth: '500px'
      }}>
        {status === 'processing' && (
          <>
            <div className="spinner" style={{ margin: '0 auto 1.5rem' }}></div>
            <h2 style={{ color: 'hsl(220, 15%, 95%)', marginBottom: '0.5rem' }}>
              Completing Sign In
            </h2>
            <p style={{ color: 'hsl(220, 12%, 75%)' }}>
              Please wait while we set up your account...
            </p>
          </>
        )}
        
        {status === 'success' && (
          <>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>✅</div>
            <h2 style={{ color: 'hsl(220, 15%, 95%)', marginBottom: '0.5rem' }}>
              Success!
            </h2>
            <p style={{ color: 'hsl(220, 12%, 75%)' }}>
              Redirecting to your dashboard...
            </p>
          </>
        )}
        
        {status === 'error' && (
          <>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
            <h2 style={{ color: 'hsl(0, 72%, 51%)', marginBottom: '0.5rem' }}>
              Authentication Failed
            </h2>
            <p style={{ color: 'hsl(220, 12%, 75%)' }}>
              {error}
            </p>
            <p style={{ color: 'hsl(220, 10%, 55%)', fontSize: '0.875rem', marginTop: '1rem' }}>
              Redirecting to home page...
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default GoogleCallback;
