import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api.service';
import LocationPicker from '../../components/LocationPicker';
import './AddressesPage.css';

/**
 * Patient Addresses Management Page
 * View, add, edit, and delete saved addresses
 */
const AddressesPage = () => {
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    label: '',
    addressLine: '',
    latitude: null,
    longitude: null,
    isDefault: false,
  });

  useEffect(() => {
    loadAddresses();
  }, []);

  const loadAddresses = async () => {
    try {
      setLoading(true);
      const data = await apiService.address.getAll();
      setAddresses(data.addresses || []);
    } catch (err) {
      console.error('Failed to load addresses:', err);
      setError('Failed to load addresses');
    } finally {
      setLoading(false);
    }
  };

  const handleLocationSelect = (location) => {
    setFormData(prev => ({
      ...prev,
      latitude: location.lat,
      longitude: location.lng,
      addressLine: location.address || prev.addressLine,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.latitude || !formData.longitude) {
      setError('Please select a location on the map');
      return;
    }

    try {
      if (editingId) {
        await apiService.address.update(editingId, formData);
      } else {
        await apiService.address.create(formData);
      }
      
      // Reset form and reload
      setFormData({
        label: '',
        addressLine: '',
        latitude: null,
        longitude: null,
        isDefault: false,
      });
      setShowForm(false);
      setEditingId(null);
      loadAddresses();
    } catch (err) {
      console.error('Failed to save address:', err);
      setError(err.response?.data?.error || 'Failed to save address');
    }
  };

  const handleEdit = (address) => {
    setFormData({
      label: address.label,
      addressLine: address.addressLine,
      latitude: address.latitude,
      longitude: address.longitude,
      isDefault: address.isDefault,
    });
    setEditingId(address.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this address?')) {
      return;
    }

    try {
      await apiService.address.delete(id);
      loadAddresses();
    } catch (err) {
      console.error('Failed to delete address:', err);
      setError('Failed to delete address');
    }
  };

  const handleSetDefault = async (id) => {
    try {
      await apiService.address.update(id, { isDefault: true });
      loadAddresses();
    } catch (err) {
      console.error('Failed to set default:', err);
      setError('Failed to set default address');
    }
  };

  if (loading) {
    return (
      <div className="addresses-loading">
        <div className="spinner"></div>
        <p>Loading addresses...</p>
      </div>
    );
  }

  return (
    <div className="addresses-page">
      <div className="container">
        <div className="addresses-header">
          <button className="back-button" onClick={() => navigate(-1)}>
            ← Back
          </button>
          <h1>My Addresses</h1>
          <p>Manage your saved pickup locations</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {!showForm && (
          <>
            <button
              className="btn btn-primary"
              onClick={() => {
                setShowForm(true);
                setEditingId(null);
                setFormData({
                  label: '',
                  addressLine: '',
                  latitude: null,
                  longitude: null,
                  isDefault: false,
                });
              }}
            >
              + Add New Address
            </button>

            <div className="addresses-list">
              {addresses.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📍</div>
                  <h3>No saved addresses</h3>
                  <p>Add your first address to make booking faster!</p>
                </div>
              ) : (
                addresses.map(address => (
                  <div key={address.id} className={`address-card ${address.isDefault ? 'default' : ''}`}>
                    <div className="address-header">
                      <h3>{address.label}</h3>
                      {address.isDefault && <span className="badge badge-primary">Default</span>}
                    </div>
                    <p className="address-line">{address.addressLine}</p>
                    <p className="address-coords">
                      📍 {address.latitude.toFixed(6)}, {address.longitude.toFixed(6)}
                    </p>
                    <div className="address-actions">
                      {!address.isDefault && (
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleSetDefault(address.id)}
                        >
                          Set as Default
                        </button>
                      )}
                      <button
                        className="btn btn-sm btn-outline"
                        onClick={() => handleEdit(address)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-sm btn-outline-error"
                        onClick={() => handleDelete(address.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {showForm && (
          <div className="address-form-container">
            <h2>{editingId ? 'Edit Address' : 'Add New Address'}</h2>
            <form onSubmit={handleSubmit} className="address-form">
              <div className="form-group">
                <label htmlFor="label" className="form-label">Address Label *</label>
                <input
                  id="label"
                  type="text"
                  className="form-input"
                  placeholder="e.g., Home, Work, Parent's House"
                  value={formData.label}
                  onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="addressLine" className="form-label">Address *</label>
                <input
                  id="addressLine"
                  type="text"
                  className="form-input"
                  placeholder="Full address"
                  value={formData.addressLine}
                  onChange={(e) => setFormData(prev => ({ ...prev, addressLine: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Location on Map *</label>
                <LocationPicker
                  onLocationSelect={handleLocationSelect}
                  initialLocation={
                    formData.latitude && formData.longitude
                      ? { lat: formData.latitude, lng: formData.longitude }
                      : null
                  }
                />
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isDefault}
                    onChange={(e) => setFormData(prev => ({ ...prev, isDefault: e.target.checked }))}
                  />
                  Set as default address
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    setShowForm(false);
                    setEditingId(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingId ? 'Update Address' : 'Save Address'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddressesPage;
