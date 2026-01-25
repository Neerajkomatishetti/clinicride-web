import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';
import { USER_ROLES } from '../../config/api.config';
import './AuthPage.css';

/**
 * Authentication Page Component
 * Handles OTP-based authentication for all user roles
 */
const AuthPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { setUser } = useAuthStore();

  // Determine role from route
  const role = location.pathname.includes('patient')
    ? USER_ROLES.PATIENT
    : location.pathname.includes('guardian')
    ? USER_ROLES.GUARDIAN
    : USER_ROLES.DOCTOR;

  const [step, setStep] = useState('phone'); // 'phone' or 'otp'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [fullName, setFullName] = useState('');
  const [isNewUser, setIsNewUser] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getRoleDisplay = () => {
    switch (role) {
      case USER_ROLES.PATIENT:
        return { title: 'Patient Login', icon: '🏥', color: '#0ea5e9' };
      case USER_ROLES.GUARDIAN:
        return { title: 'Guardian Login', icon: '🤝', color: '#10b981' };
      case USER_ROLES.DOCTOR:
        return { title: 'Doctor Login', icon: '⚕️', color: '#8b5cf6' };
      default:
        return { title: 'Login', icon: '🏥', color: '#0ea5e9' };
    }
  };

  const roleInfo = getRoleDisplay();

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate phone number format
      if (!phoneNumber.startsWith('+')) {
        setError('Phone number must be in E.164 format (e.g., +911234567890)');
        setLoading(false);
        return;
      }

      await apiService.auth.sendOTP(phoneNumber);
      setStep('otp');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        phoneNumber,
        code: otp,
      };

      // Add role and fullName if new user registration
      if (isNewUser && fullName) {
        payload.role = role;
        payload.fullName = fullName;
      }

      const response = await apiService.auth.verifyOTP(payload);

      if (response.isNewUser) {
        // New user - needs to complete profile
        setUser(response.user, null);
        navigate(`/${role.toLowerCase()}/profile-setup`);
      } else {
        // Existing user - fetch profile and redirect to dashboard
        setUser(response.user || { id: response.userId }, null);
        const profileData = await apiService.profile.getMe();
        setUser(profileData.user, profileData.profile);
        navigate(`/${role.toLowerCase()}/dashboard`);
      }
    } catch (err) {
      const errorData = err.response?.data;
      
      // Check if this is a new user error
      if (errorData?.isNewUser) {
        setIsNewUser(true);
        setError('Please enter your full name to complete registration');
      } else {
        setError(errorData?.error || errorData?.message || 'Invalid OTP. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = apiService.auth.googleLogin(role);
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card fade-in">
          {/* Header */}
          <div className="auth-header">
            <div className="auth-icon" style={{ color: roleInfo.color }}>
              {roleInfo.icon}
            </div>
            <h2 className="auth-title">{roleInfo.title}</h2>
            <p className="auth-subtitle">
              {step === 'phone'
                ? 'Enter your phone number to continue'
                : 'Enter the OTP sent to your phone'}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="alert alert-error slide-up">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
              </svg>
              {error}
            </div>
          )}

          {/* Phone Number Step */}
          {step === 'phone' && (
            <form onSubmit={handleSendOTP} className="auth-form">
              <div className="form-group">
                <label htmlFor="phone" className="form-label">
                  Phone Number
                </label>
                <input
                  id="phone"
                  type="tel"
                  className="form-input"
                  placeholder="+911234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  required
                  disabled={loading}
                />
                <p className="form-hint">Enter number in E.164 format with country code</p>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading || !phoneNumber}
              >
                {loading ? (
                  <>
                    <div className="spinner-sm"></div>
                    Sending...
                  </>
                ) : (
                  'Send OTP'
                )}
              </button>

              <div className="auth-divider">
                <span>or</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={handleGoogleLogin}
                disabled={loading}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zm4.5 14.5h-9v-9h9v9z"/>
                </svg>
                Continue with Google
              </button>
            </form>
          )}

          {/* OTP Verification Step */}
          {step === 'otp' && (
            <form onSubmit={handleVerifyOTP} className="auth-form">
              {isNewUser && (
                <div className="form-group">
                  <label htmlFor="fullName" className="form-label">
                    Full Name
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    className="form-input"
                    placeholder="Enter your full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={loading}
                  />
                </div>
              )}

              <div className="form-group">
                <label htmlFor="otp" className="form-label">
                  OTP Code
                </label>
                <input
                  id="otp"
                  type="text"
                  className="form-input otp-input"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  maxLength="6"
                  required
                  disabled={loading}
                  autoFocus
                />
                <p className="form-hint">OTP sent to {phoneNumber}</p>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading || otp.length !== 6 || (isNewUser && !fullName)}
              >
                {loading ? (
                  <>
                    <div className="spinner-sm"></div>
                    Verifying...
                  </>
                ) : (
                  'Verify & Continue'
                )}
              </button>

              <button
                type="button"
                className="btn btn-secondary btn-full"
                onClick={() => {
                  setStep('phone');
                  setOtp('');
                  setError('');
                  setIsNewUser(false);
                }}
                disabled={loading}
              >
                Change Phone Number
              </button>
            </form>
          )}

          {/* Back to Home */}
          <div className="auth-footer">
            <button
              className="link-button"
              onClick={() => navigate('/')}
            >
              ← Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
