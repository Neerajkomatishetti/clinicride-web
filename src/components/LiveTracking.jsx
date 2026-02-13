import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useWebSocket } from '../hooks/useWebSocket';
import { calculateDistance, formatDistance, formatETA, calculateETA } from '../utils/geolocation';
import 'leaflet/dist/leaflet.css';
import './LiveTracking.css';

// Custom icons
const patientIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#14b8a6" width="36" height="36">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `),
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

const guardianIcon = new L.Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#3b82f6" width="36" height="36">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  `),
  iconSize: [36, 36],
  iconAnchor: [18, 36],
  popupAnchor: [0, -36],
});

function MapViewController({ patientLocation, guardianLocation }) {
  const map = useMap();
  useEffect(() => {
    if (patientLocation && guardianLocation) {
      const bounds = L.latLngBounds([[patientLocation.lat, patientLocation.lng], [guardianLocation.lat, guardianLocation.lng]]);
      map.fitBounds(bounds, { padding: [50, 50], animate: true });
    } else if (patientLocation) {
      map.setView([patientLocation.lat, patientLocation.lng], 15, { animate: true });
    }
  }, [patientLocation, guardianLocation, map]);
  return null;
}

const LiveTracking = ({ bookingId, patientLocation, guardianInfo }) => {
  const [guardianLocation, setGuardianLocation] = useState(null);
  const [distance, setDistance] = useState(null);
  const [eta, setEta] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  // useWebSocket hook
  const { isConnected } = useWebSocket('location_updated', (message) => {
    if (message.role === 'GUARDIAN') {
      const newLoc = message.location;
      setGuardianLocation(newLoc);
      setLastUpdate(new Date());

      if (patientLocation) {
        const dist = calculateDistance(patientLocation.lat, patientLocation.lng, newLoc.lat, newLoc.lng);
        setDistance(dist);
        setEta(calculateETA(dist));
      }
    }
  }, [patientLocation]);

  const defaultCenter = patientLocation || { lat: 20.5937, lng: 78.9629 };

  return (
    <div className="live-tracking">
      <div className="tracking-header">
        <div className="tracking-status">
          <div className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}></div>
          <span>{isConnected ? 'Real-time Connection Active' : 'Establishing Real-time Connection...'}</span>
        </div>
        {lastUpdate && (
          <span className="last-update">
            Position updated {Math.floor((Date.now() - lastUpdate.getTime()) / 1000)}s ago
          </span>
        )}
      </div>

      <div className="tracking-stats" style={{ visibility: distance ? 'visible' : 'hidden', height: distance ? 'auto' : '0', padding: distance ? 'var(--spacing-lg)' : '0' }}>
        <div className="stat-item">
          <span className="stat-label">Guardian Distance</span>
          <span className="stat-value">{formatDistance(distance)}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">Estimated Arrival</span>
          <span className="stat-value">{formatETA(eta)}</span>
        </div>
      </div>

      <div className="tracking-map">
        <MapContainer
          center={[defaultCenter.lat, defaultCenter.lng]}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          {patientLocation && (
            <Marker position={[patientLocation.lat, patientLocation.lng]} icon={patientIcon}>
              <Popup>Your Location</Popup>
            </Marker>
          )}

          {guardianLocation && (
            <>
              <Marker position={[guardianLocation.lat, guardianLocation.lng]} icon={guardianIcon}>
                <Popup>{guardianInfo?.name || 'Guardian'}</Popup>
              </Marker>
              <Polyline 
                positions={[[patientLocation.lat, patientLocation.lng], [guardianLocation.lat, guardianLocation.lng]]} 
                color="#3b82f6" 
                dashArray="10, 10" 
              />
            </>
          )}

          <MapViewController patientLocation={patientLocation} guardianLocation={guardianLocation} />
        </MapContainer>

        {!guardianLocation && (
          <div className="waiting-guardian">
            <div className="pulse-icon">📍</div>
            <h3>Waiting for Guardian</h3>
            <p>We're connected! Waiting for the guardian to enable their location sharing.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LiveTracking;
