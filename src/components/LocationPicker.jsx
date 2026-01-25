import { useState, useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LocationPicker.css';

// Fix for default marker icons in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

/**
 * Map Click Handler Component
 * Handles map click events to set marker position
 */
function MapClickHandler({ onLocationSelect }) {
  useMapEvents({
    click(e) {
      onLocationSelect(e.latlng);
    },
  });
  return null;
}

/**
 * LocationPicker Component
 * Interactive map for selecting pickup location
 * 
 * @param {Object} props
 * @param {Function} props.onLocationSelect - Callback when location is selected
 * @param {Object} props.initialLocation - Initial location {lat, lng}
 */
const LocationPicker = ({ onLocationSelect, initialLocation }) => {
  const [position, setPosition] = useState(initialLocation || null);
  const [address, setAddress] = useState('');
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);
  const mapRef = useRef(null);

  // Default center (India)
  const defaultCenter = { lat: 20.5937, lng: 78.9629 };
  const center = position || initialLocation || defaultCenter;

  useEffect(() => {
    if (position) {
      reverseGeocode(position.lat, position.lng);
    }
  }, [position]);

  /**
   * Get user's current location
   */
  const getCurrentLocation = () => {
    setUseCurrentLocation(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const newPos = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setPosition(newPos);
          setUseCurrentLocation(false);
          
          // Notify parent component
          onLocationSelect({
            lat: newPos.lat,
            lng: newPos.lng,
            address: address || 'Current Location',
          });

          // Pan map to new location
          if (mapRef.current) {
            mapRef.current.setView([newPos.lat, newPos.lng], 15);
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your current location. Please select manually on the map.');
          setUseCurrentLocation(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setUseCurrentLocation(false);
    }
  };

  /**
   * Reverse geocode coordinates to address using Nominatim (OpenStreetMap)
   */
  const reverseGeocode = async (lat, lng) => {
    setIsLoadingAddress(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();
      if (data.display_name) {
        setAddress(data.display_name);
        onLocationSelect({
          lat,
          lng,
          address: data.display_name,
        });
      }
    } catch (error) {
      console.error('Error reverse geocoding:', error);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  /**
   * Handle map click to set new position
   */
  const handleMapClick = (latlng) => {
    setPosition(latlng);
  };

  /**
   * Handle manual address input change
   */
  const handleAddressChange = (e) => {
    const newAddress = e.target.value;
    setAddress(newAddress);
    if (position) {
      onLocationSelect({
        lat: position.lat,
        lng: position.lng,
        address: newAddress,
      });
    }
  };

  return (
    <div className="location-picker">
      <div className="location-picker-header">
        <h3>Select Pickup Location</h3>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={getCurrentLocation}
          disabled={useCurrentLocation}
        >
          {useCurrentLocation ? 'Getting Location...' : '📍 Use Current Location'}
        </button>
      </div>

      <div className="map-container">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={position ? 15 : 5}
          style={{ height: '400px', width: '100%', borderRadius: '12px' }}
          ref={mapRef}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {position && <Marker position={[position.lat, position.lng]} />}
          <MapClickHandler onLocationSelect={handleMapClick} />
        </MapContainer>
      </div>

      {position && (
        <div className="location-details slide-down">
          <div className="location-coords">
            <span className="coord-label">Coordinates:</span>
            <span className="coord-value">
              {position.lat.toFixed(6)}, {position.lng.toFixed(6)}
            </span>
          </div>

          <div className="form-group">
            <label className="form-label">Pickup Address</label>
            <textarea
              className="form-input"
              value={address}
              onChange={handleAddressChange}
              placeholder="Click on the map or enter your address..."
              rows="3"
              disabled={isLoadingAddress}
            />
            {isLoadingAddress && (
              <p className="form-hint">
                <span className="spinner-sm"></span> Fetching address...
              </p>
            )}
            <p className="form-hint">
              Click anywhere on the map to change your pickup location
            </p>
          </div>
        </div>
      )}

      {!position && (
        <div className="location-placeholder">
          <p>Click on the map to select your pickup location</p>
          <p className="text-tertiary">Or use the button above to get your current location</p>
        </div>
      )}
    </div>
  );
};

export default LocationPicker;
