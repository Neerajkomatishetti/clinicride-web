import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';
import './Profile.css';

/**
 * Shared Profile Page
 * Allows users to update basic info and view role details
 */
const Profile = () => {
  const navigate = useNavigate();
  const { user, profile, fetchUser, logout } = useAuthStore();
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    email: user?.email || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleUpdateBasicInfo = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccess('');
    setError('');

    try {
      await apiService.profile.updateMe({
        fullName: formData.fullName,
        mobile: formData.mobile,
      });
      await fetchUser();
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleEditRoleProfile = () => {
    const rolePath = user?.role?.toLowerCase();
    navigate(`/${rolePath}/profile-setup`);
  };

  return (
    <div className="profile-page">
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
            <h1 className="dashboard-title">Account Settings</h1>
            <button className="btn btn-secondary btn-sm" onClick={logout}>Logout</button>
          </div>
        </div>
      </header>

      <div className="container" style={{ padding: '2rem 0' }}>
        <div className="profile-grid">
          {/* Left Column: Basic Info */}
          <div className="profile-section fade-in">
            <h2>Basic Information</h2>
            <form onSubmit={handleUpdateBasicInfo} className="profile-form">
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input
                  name="fullName"
                  type="text"
                  className="form-input"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Mobile Number</label>
                <input
                  name="mobile"
                  type="tel"
                  className="form-input"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="+91..."
                />
              </div>
              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  className="form-input"
                  value={formData.email}
                  disabled
                  readOnly
                />
                <p className="form-hint">Email cannot be changed</p>
              </div>

              {success && <p className="text-success">{success}</p>}
              {error && <p className="text-error">{error}</p>}

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          {/* Right Column: Role Specific */}
          <div className="profile-section fade-in" style={{ animationDelay: '0.1s' }}>
            <h2>{user?.role === 'PATIENT' ? 'Patient Details' : 'Guardian Details'}</h2>
            <div className="details-card">
              <div className="detail-row">
                <span>Account Type:</span>
                <strong>{user?.role}</strong>
              </div>
              {profile ? (
                <>
                  <div className="detail-row">
                    <span>Age:</span>
                    <strong>{profile.age} years</strong>
                  </div>
                  <div className="detail-row">
                    <span>Gender:</span>
                    <strong>{profile.gender}</strong>
                  </div>
                  {user?.role === 'PATIENT' && (
                    <div className="detail-row">
                      <span>Emergency Contact:</span>
                      <strong>{profile.emergencyPhone || 'Not set'}</strong>
                    </div>
                  )}
                  {user?.role === 'GUARDIAN' && (
                    <>
                      <div className="detail-row">
                        <span>Locality:</span>
                        <strong>{profile.locality}</strong>
                      </div>
                      <div className="detail-row">
                        <span>Status:</span>
                        <span className={`badge ${profile.verificationStatus === 'APPROVED' ? 'badge-success' : 'badge-warning'}`}>
                          {profile.verificationStatus}
                        </span>
                      </div>
                    </>
                  )}
                </>
              ) : (
                <div className="alert alert-warning">
                  Profile details not yet completed.
                </div>
              )}
              
              <button 
                className="btn btn-secondary btn-full" 
                style={{ marginTop: '1.5rem' }}
                onClick={handleEditRoleProfile}
              >
                Edit {user?.role?.toLowerCase()} Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
