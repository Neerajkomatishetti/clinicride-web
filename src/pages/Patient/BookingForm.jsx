import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useBookingStore } from '../../store';
import apiService from '../../services/api.service';
import { PICKUP_TYPE } from '../../config/api.config';
import './BookingForm.css';

/**
 * Booking Form Component
 * Allows patients to create a new booking request
 */
const BookingForm = () => {
  const navigate = useNavigate();
  const { profile } = useAuthStore();
  const { addBooking } = useBookingStore();
  
  const [hospitals, setHospitals] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingHospitals, setFetchingHospitals] = useState(true);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    hospitalId: '',
    pickupType: PICKUP_TYPE.HOSPITAL,
    scheduledAt: '',
    notes: '',
    pickupAddress: '',
    pickupLat: null,
    pickupLng: null,
  });

  useEffect(() => {
    loadHospitals();
    loadAddresses();
    
    // Set default date to tomorrow at 10 AM
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);
    
    // Format for datetime-local input: YYYY-MM-DDThh:mm
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const hours = String(tomorrow.getHours()).padStart(2, '0');
    const minutes = String(tomorrow.getMinutes()).padStart(2, '0');
    
    setFormData(prev => ({
      ...prev,
      scheduledAt: `${year}-${month}-${day}T${hours}:${minutes}`
    }));
  }, []);

  const loadHospitals = async () => {
    try {
      const data = await apiService.profile.getHospitals();
      setHospitals(data.hospitals);
      if (data.hospitals.length > 0) {
        setFormData(prev => ({ ...prev, hospitalId: data.hospitals[0].id }));
      }
    } catch (err) {
      console.error('Failed to load hospitals:', err);
      setError('Failed to load hospital list. Please refresh.');
    } finally {
      setFetchingHospitals(false);
    }
  };

  const loadAddresses = async () => {
    try {
      const data = await apiService.address.getAll();
      setSavedAddresses(data.addresses || []);
      
      // Auto-select default address if exists
      const defaultAddr = data.addresses.find(a => a.isDefault);
      if (defaultAddr) {
        setSelectedAddressId(defaultAddr.id);
        setFormData(prev => ({
          ...prev,
          pickupLat: defaultAddr.latitude,
          pickupLng: defaultAddr.longitude,
          pickupAddress: defaultAddr.addressLine,
        }));
      }
    } catch (err) {
      console.error('Failed to load addresses:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressSelect = (e) => {
    const addressId = e.target.value;
    setSelectedAddressId(addressId);
    
    if (addressId) {
      const selectedAddress = savedAddresses.find(a => a.id === addressId);
      if (selectedAddress) {
        setFormData(prev => ({
          ...prev,
          pickupLat: selectedAddress.latitude,
          pickupLng: selectedAddress.longitude,
          pickupAddress: selectedAddress.addressLine,
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        pickupLat: null,
        pickupLng: null,
        pickupAddress: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!profile) {
      setError('Please complete your profile first');
      return;
    }

    // Validate home pickup has location
    if (formData.pickupType === PICKUP_TYPE.HOME && (!formData.pickupLat || !formData.pickupLng)) {
      setError('Please select a pickup address from your saved addresses');
      return;
    }

    setLoading(true);

    try {
      // Prepare payload based on pickup type
      const payload = {
        hospitalId: formData.hospitalId,
        pickupType: formData.pickupType,
        scheduledAt: new Date(formData.scheduledAt).toISOString(),
        notes: formData.notes,
      };

      // Only include location fields if pickup type is HOME
      if (formData.pickupType === PICKUP_TYPE.HOME) {
        payload.pickupLat = formData.pickupLat;
        payload.pickupLng = formData.pickupLng;
        payload.pickupAddress = formData.pickupAddress;
      }

      const response = await apiService.booking.create(payload);

      addBooking(response.booking);
      
      // Redirect to dashboard with success message
      navigate('/patient/dashboard', { 
        state: { message: 'Booking request created successfully!' } 
      });
    } catch (err) {
      console.error('Booking creation error:', err);
      setError(err.response?.data?.error || err.response?.data?.details?.fieldErrors || 'Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingHospitals) {
    return (
      <div className="booking-loading">
        <div className="spinner"></div>
        <p>Preparing booking form...</p>
      </div>
    );
  }

  return (
    <div className="booking-form-page">
      <div className="container">
        <div className="booking-container fade-in">
          <div className="booking-header">
            <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
            <h1>Book Personal Guardian</h1>
            <p>Fill in the details for your hospital visit</p>
          </div>

          {error && (
            <div className="alert alert-error slide-up">
              <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="booking-form">
            <div className="form-group">
              <label htmlFor="hospitalId" className="form-label">Select Hospital</label>
              <select
                id="hospitalId"
                name="hospitalId"
                className="form-input"
                value={formData.hospitalId}
                onChange={handleChange}
                required
                disabled={loading}
              >
                {hospitals.map(h => (
                  <option key={h.id} value={h.id}>
                    {h.name} ({h.city})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Pickup Type</label>
              <div className="radio-group">
                <label className={`radio-label ${formData.pickupType === PICKUP_TYPE.HOSPITAL ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="pickupType"
                    value={PICKUP_TYPE.HOSPITAL}
                    checked={formData.pickupType === PICKUP_TYPE.HOSPITAL}
                    onChange={handleChange}
                    className="radio-input"
                  />
                  <div className="radio-content">
                    <span className="radio-icon">🏥</span>
                    <div className="radio-text">
                      <strong>At Hospital</strong>
                      <p>Meet guardian at hospital entry</p>
                    </div>
                  </div>
                </label>
                <label className={`radio-label ${formData.pickupType === PICKUP_TYPE.HOME ? 'active' : ''}`}>
                  <input
                    type="radio"
                    name="pickupType"
                    value={PICKUP_TYPE.HOME}
                    checked={formData.pickupType === PICKUP_TYPE.HOME}
                    onChange={handleChange}
                    className="radio-input"
                  />
                  <div className="radio-content">
                    <span className="radio-icon">🏠</span>
                    <div className="radio-text">
                      <strong>Home Pickup</strong>
                      <p>Guardian picks you up from home</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>


            {formData.pickupType === PICKUP_TYPE.HOME && (
              <div className="form-group">
                <label className="form-label">Select Pickup Address</label>
                
                {savedAddresses.length > 0 ? (
                  <select
                    className="form-input select-address"
                    value={selectedAddressId}
                    onChange={handleAddressSelect}
                    required
                  >
                    <option value="">Choose a saved address...</option>
                    {savedAddresses.map(addr => {
                      const displayText = `${addr.label} - ${addr.addressLine}`;
                      const truncatedText = displayText.length > 20 
                        ? displayText.substring(0, 17) + '...' 
                        : displayText;
                      
                      return (
                        <option key={addr.id} value={addr.id}>
                          {truncatedText}
                        </option>
                      );
                    })}
                  </select>
                ) : (
                  <p className="text-muted" style={{ marginBottom: '1rem' }}>
                    You don't have any saved addresses yet.
                  </p>
                )}

                <button
                  type="button"
                  className="btn btn-secondary btn-full"
                  onClick={() => navigate('/patient/addresses')}
                  style={{ marginTop: '1rem' }}
                >
                  📍 Manage My Addresses
                </button>

                {selectedAddressId && (
                  <div className="address-preview">
                    <strong>Selected:</strong> {formData.pickupAddress}
                  </div>
                )}
              </div>
            )}

            <div className="form-group">
              <label htmlFor="scheduledAt" className="form-label">Scheduled Date & Time</label>
              <input
                id="scheduledAt"
                name="scheduledAt"
                type="datetime-local"
                className="form-input"
                value={formData.scheduledAt}
                onChange={handleChange}
                required
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="notes" className="form-label">Additional Notes (Optional)</label>
              <textarea
                id="notes"
                name="notes"
                className="form-input"
                placeholder="Any special requirements or instructions..."
                value={formData.notes}
                onChange={handleChange}
                disabled={loading}
                rows="3"
              ></textarea>
            </div>

            <div className="booking-summary">
              <h3>Booking Summary</h3>
              <div className="summary-item">
                <span>Hospital:</span>
                <strong>{hospitals.find(h => h.id === formData.hospitalId)?.name || 'Not selected'}</strong>
              </div>
              <div className="summary-item">
                <span>Meeting:</span>
                <strong>{formData.pickupType === PICKUP_TYPE.HOME ? 'Home Pickup' : 'At Hospital'}</strong>
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg btn-full"
              disabled={loading || !formData.hospitalId}
            >
              {loading ? (
                <>
                  <div className="spinner-sm"></div>
                  Confirming...
                </>
              ) : (
                'Request Guardian'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingForm;
