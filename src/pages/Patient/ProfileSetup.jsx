import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';
import { GENDER } from '../../config/api.config';
import './ProfileSetup.css';

/**
 * Patient Profile Setup Component
 * Allows users to complete their patient registration
 */
const PatientProfileSetup = () => {
  const navigate = useNavigate();
  const { user, profile, fetchUser } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    age: profile?.age || '',
    gender: profile?.gender || GENDER.MALE,
    emergencyPhone: profile?.emergencyPhone || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate age
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 1 || ageNum > 150) {
        setError('Please enter a valid age between 1 and 150');
        setLoading(false);
        return;
      }

      await apiService.profile.createPatientProfile({
        ...formData,
        age: ageNum,
      });

      // Refresh user data in store
      await fetchUser();
      
      // Redirect to dashboard
      navigate('/patient/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-setup-page">
      <div className="container">
        <div className="profile-setup-card fade-in">
          <div className="setup-header">
            <div className="setup-icon">🏥</div>
            <h1>Complete Your Profile</h1>
            <p>Tell us a bit more about yourself to help guardians provide better care.</p>
          </div>

          {error && (
            <div className="alert alert-error slide-up">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="setup-form">
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="age" className="form-label">Age</label>
                <input
                  id="age"
                  name="age"
                  type="number"
                  className="form-input"
                  placeholder="e.g. 25"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="1"
                  max="150"
                  disabled={loading}
                />
              </div>

              <div className="form-group">
                <label htmlFor="gender" className="form-label">Gender</label>
                <select
                  id="gender"
                  name="gender"
                  className="form-input"
                  value={formData.gender}
                  onChange={handleChange}
                  required
                  disabled={loading}
                >
                  <option value={GENDER.MALE}>Male</option>
                  <option value={GENDER.FEMALE}>Female</option>
                  <option value={GENDER.OTHER}>Other</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="emergencyPhone" className="form-label">Emergency Contact Number</label>
              <input
                id="emergencyPhone"
                name="emergencyPhone"
                type="tel"
                className="form-input"
                placeholder="+911234567890"
                value={formData.emergencyPhone}
                onChange={handleChange}
                disabled={loading}
              />
              <p className="form-hint">Highly recommended for safety during visits</p>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="spinner-sm"></div>
                    Saving...
                  </>
                ) : (
                  'Complete Setup'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PatientProfileSetup;
