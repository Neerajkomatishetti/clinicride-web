import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';
import { GENDER } from '../../config/api.config';
import '../Patient/ProfileSetup.css'; // Reuse CSS

/**
 * Guardian Profile Setup Component
 * Allows users to register as guardians with their preferences
 */
const GuardianProfileSetup = () => {
  const navigate = useNavigate();
  const { profile, fetchUser } = useAuthStore();
  
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingHospitals, setFetchingHospitals] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    age: profile?.age || '',
    gender: profile?.gender || GENDER.MALE,
    locality: profile?.locality || '',
    preferredHospitalIds: profile?.preferredHospitalIds || [],
  });

  useEffect(() => {
    loadHospitals();
  }, []);

  const loadHospitals = async () => {
    try {
      const data = await apiService.profile.getHospitals();
      setHospitals(data.hospitals);
    } catch (err) {
      setError('Failed to load hospitals. Please refresh.');
    } finally {
      setFetchingHospitals(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleHospital = (id) => {
    setFormData(prev => {
      const current = prev.preferredHospitalIds;
      if (current.includes(id)) {
        return { ...prev, preferredHospitalIds: current.filter(i => i !== id) };
      }
      return { ...prev, preferredHospitalIds: [...current, id] };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.preferredHospitalIds.length === 0) {
      setError('Please select at least one hospital you can visit');
      return;
    }

    setLoading(true);

    try {
      const ageNum = parseInt(formData.age);
      if (isNaN(ageNum) || ageNum < 18 || ageNum > 80) {
        setError('Guardians must be between 18 and 80 years old');
        setLoading(false);
        return;
      }

      await apiService.profile.createGuardianProfile({
        ...formData,
        age: ageNum,
      });

      await fetchUser();
      navigate('/guardian/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingHospitals) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading configuration...</p>
      </div>
    );
  }

  return (
    <div className="profile-setup-page">
      <div className="container">
        <div className="profile-setup-card fade-in">
          <div className="setup-header">
            <div className="setup-icon">🤝</div>
            <h1>Guardian Registration</h1>
            <p>Enroll as a guardian and start helping patients in your area.</p>
          </div>

          {error && (
            <div className="alert alert-error slide-up">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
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
                  placeholder="25"
                  value={formData.age}
                  onChange={handleChange}
                  required
                  min="18"
                  max="80"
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
              <label htmlFor="locality" className="form-label">Residential Locality</label>
              <input
                id="locality"
                name="locality"
                type="text"
                className="form-input"
                placeholder="e.g. Indiranagar, Bangalore"
                value={formData.locality}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Preferred Hospitals (Select all that apply)</label>
              <div className="hospital-grid">
                {hospitals.map(h => (
                  <div 
                    key={h.id} 
                    className={`hospital-checkbox ${formData.preferredHospitalIds.includes(h.id) ? 'selected' : ''}`}
                    onClick={() => toggleHospital(h.id)}
                  >
                    <input 
                      type="checkbox" 
                      checked={formData.preferredHospitalIds.includes(h.id)}
                      readOnly
                    />
                    <div className="hospital-name">
                      <strong>{h.name}</strong>
                      <p>{h.city}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="form-hint">You will only receive requests from these hospitals</p>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={loading}
              >
                {loading ? 'Submitting...' : 'Register as Guardian'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default GuardianProfileSetup;
