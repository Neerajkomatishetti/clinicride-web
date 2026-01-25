import { useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

import { watchLocation, clearLocationWatch, formatDistance, calculateDistance } from '../utils/geolocation';
import './GuardianLocationSharing.css';

/**
 * GuardianLocationSharing Component
 * Allows guardians to share their live location with patients
 * 
 * @param {Object} props
 * @param {string} props.bookingId - Booking ID
 * @param {Object} props.patientLocation - Patient's pickup location {lat, lng}
 */
const GuardianLocationSharing = ({ bookingId, patientLocation }) => {
  const [isSharing, setIsSharing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [error, setError] = useState('');
  const [watchId, setWatchId] = useState(null);
  const [updateCount, setUpdateCount] = useState(0);



  const { sendLocation } = useWebSocket();

  useEffect(() => {
    // Calculate distance when location updates
    if (currentLocation && patientLocation) {
      const dist = calculateDistance(
        currentLocation.lat,
        currentLocation.lng,
        patientLocation.lat,
        patientLocation.lng
      );
      setDistance(dist);
    }
  }, [currentLocation, patientLocation]);

  useEffect(() => {
    // Automatically try to start sharing on mount
    startSharing();
    
    return () => {
      stopSharing();
    };
  }, []);

  const startSharing = () => {
    console.log('📍 Guardian: Starting location sharing...');
    setError('');
    
    // Check if geolocation is supported
    if (!('geolocation' in navigator)) {
      setError('Geolocation is not supported by your browser');
      console.error('❌ Geolocation not supported');
      return;
    }

    // Start watching location
    const id = watchLocation((location) => {
      setCurrentLocation(location);
      setUpdateCount(prev => prev + 1);
      
      // Send location update via WebSocket hook
      sendLocation({
        lat: location.lat,
        lng: location.lng,
        speed: location.speed,
        heading: location.heading,
      });
    });


    if (id) {
      setWatchId(id);
      setIsSharing(true);
      console.log('✅ Location sharing started, watch ID:', id);
    } else {
      setError('Failed to start location sharing');
      console.error('❌ Failed to start location sharing');
    }
  };

  const stopSharing = () => {
    if (watchId) {
      clearLocationWatch(watchId);
      setWatchId(null);
    }
    setIsSharing(false);
  };

  return (
    <div className="location-sharing">
      <div className="location-sharing-header">
        <h3>
          {isSharing ? (
            <>
              <span className="live-indicator">🔴</span> Live Location Sharing
            </>
          ) : (
            'Location Sharing'
          )}
        </h3>
        <button
          className={`btn ${isSharing ? 'btn-error' : 'btn-primary'} btn-sm`}
          onClick={isSharing ? stopSharing : startSharing}
        >
          {isSharing ? 'Stop Sharing' : 'Start Sharing Location'}
        </button>
      </div>

      {error && (
        <div className="alert alert-error">
          <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" />
          </svg>
          {error}
        </div>
      )}

      {isSharing && (
        <div className="sharing-stats">
          <div className="stat-card">
            <div className="stat-icon">📍</div>
            <div className="stat-content">
              <span className="stat-label">Location Updates</span>
              <span className="stat-value">{updateCount}</span>
            </div>
          </div>

          {distance !== null && (
            <div className="stat-card">
              <div className="stat-icon">📏</div>
              <div className="stat-content">
                <span className="stat-label">Distance to Patient</span>
                <span className="stat-value">{formatDistance(distance)}</span>
              </div>
            </div>
          )}

          {currentLocation && (
            <div className="location-details">
              <div className="location-row">
                <span>Latitude:</span>
                <code>{currentLocation.lat.toFixed(6)}</code>
              </div>
              <div className="location-row">
                <span>Longitude:</span>
                <code>{currentLocation.lng.toFixed(6)}</code>
              </div>
              {currentLocation.accuracy && (
                <div className="location-row">
                  <span>Accuracy:</span>
                  <code>±{Math.round(currentLocation.accuracy)}m</code>
                </div>
              )}
              {currentLocation.speed !== null && currentLocation.speed > 0 && (
                <div className="location-row">
                  <span>Speed:</span>
                  <code>{Math.round(currentLocation.speed * 3.6)} km/h</code>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!isSharing && (
        <div className="sharing-info">
          <div className="info-icon">📱</div>
          <p>Share your live location with the patient so they can track your arrival in real-time.</p>
          <ul>
            <li>Patient will see your location on the map</li>
            <li>Distance and ETA will be calculated automatically</li>
            <li>You can stop sharing anytime</li>
          </ul>
        </div>
      )}
    </div>
  );
};

export default GuardianLocationSharing;
