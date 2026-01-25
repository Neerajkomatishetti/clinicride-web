import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store';
import apiService from '../../services/api.service';
import { BOOKING_STATUS } from '../../config/api.config';
import { useWebSocket } from '../../hooks/useWebSocket';
import LiveTracking from '../../components/LiveTracking';
import GuardianLocationSharing from '../../components/GuardianLocationSharing';
import './BookingDetails.css';


/**
 * Booking Details Component
 * Shows full information about a specific booking
 */
const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // useWebSocket hook for real-time status updates
  const { joinBooking } = useWebSocket('booking_status_updated', (message) => {
    console.log('🔔 Booking status updated via WS:', message.status);
    setBooking(message.booking);
  }, []);

  // Also listen for acceptance specifically
  useWebSocket('booking_accepted', (message) => {
    if (message.booking.id === id) {
      console.log('🎉 Your booking was accepted!');
      setBooking(message.booking);
    }
  }, [id]);

  useEffect(() => {
    fetchBooking();
    joinBooking(id);
  }, [id, joinBooking]);


  const fetchBooking = async () => {
    try {
      const data = await apiService.booking.getById(id);
      setBooking(data.booking);
    } catch (err) {
      setError('Failed to load booking details.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await apiService.booking.updateStatus(id, BOOKING_STATUS.CANCELLED);
      fetchBooking();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to cancel booking');
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'full',
      timeStyle: 'short',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading booking details...</p>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
        <div className="alert alert-error">{error || 'Booking not found'}</div>
        <button className="btn btn-primary" onClick={() => navigate(-1)} style={{ marginTop: '1rem' }}>
          Go Back
        </button>
      </div>
    );
  }

  const isPatient = user?.role === 'PATIENT';

  return (
    <div className="booking-details-page">
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <button className="back-button" onClick={() => navigate(-1)}>← Back</button>
            <h1 className="dashboard-title">Booking #...{id.slice(-6)}</h1>
            <div className="header-badge">
              <span className={`badge badge-large`}>
                {booking.status}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container" style={{ padding: '2rem 0' }}>
        <div className="details-layout">
          {/* Main Info */}
          <div className="details-main fade-in">
            <section className="details-section">
              <h2>Visit Information</h2>
              <div className="info-card">
                <div className="info-row">
                  <span className="label">Hospital</span>
                  <strong className="value">{booking.hospital.name}</strong>
                </div>
                <div className="info-row">
                  <span className="label">Address</span>
                  <span className="value">{booking.hospital.address}, {booking.hospital.city}</span>
                </div>
                <div className="info-row">
                  <span className="label">Scheduled For</span>
                  <strong className="value">{formatDate(booking.scheduledAt)}</strong>
                </div>
                <div className="info-row">
                  <span className="label">Meeting Point</span>
                  <strong className="value">
                    {booking.pickupType === 'HOME' ? 'Home Pickup' : 'At Hospital Entry'}
                  </strong>
                </div>
                {booking.pickupAddress && (
                  <div className="info-row">
                    <span className="label">Pickup Address</span>
                    <span className="value">{booking.pickupAddress}</span>
                  </div>
                )}
              </div>
            </section>

            {booking.notes && (
              <section className="details-section">
                <h2>Notes</h2>
                <div className="notes-box">{booking.notes}</div>
              </section>
            )}
          </div>

          {/* Sidebar Info */}
          <div className="details-sidebar fade-in" style={{ animationDelay: '0.1s' }}>
            <section className="details-section">
              <h2>{isPatient ? 'Your Guardian' : 'Patient Information'}</h2>
              <div className="contact-card">
                {isPatient ? (
                  booking.guardian ? (
                    <div className="contact-info">
                      <div className="contact-avatar">
                        {booking.guardian.user.fullName.charAt(0)}
                      </div>
                      <div className="contact-details">
                        <h3>{booking.guardian.user.fullName}</h3>
                        <p>{booking.guardian.user.mobile}</p>
                        <a href={`tel:${booking.guardian.user.mobile}`} className="btn btn-secondary btn-sm btn-full">
                          📞 Call Guardian
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="searching-state">
                      <div className="pulse-icon">🔍</div>
                      <p>Finding the perfect guardian for your visit...</p>
                      <span className="text-tertiary">We'll notify you once someone accepts.</span>
                    </div>
                  )
                ) : (
                  <div className="contact-info">
                    <div className="contact-avatar">
                      {booking.patient.user.fullName.charAt(0)}
                    </div>
                    <div className="contact-details">
                      <h3>{booking.patient.user.fullName}</h3>
                      <p>{booking.patient.user.mobile}</p>
                      <p className="text-tertiary">Age: {booking.patient.age} | Gender: {booking.patient.gender}</p>
                      <div className="contact-actions">
                         <a href={`tel:${booking.patient.user.mobile}`} className="btn btn-secondary btn-sm">
                          📞 Call Patient
                        </a>
                        {booking.patient.emergencyPhone && (
                           <a href={`tel:${booking.patient.emergencyPhone}`} className="btn btn-outline-error btn-sm">
                            🆘 Emergency
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Actions */}
            <section className="details-section">
              <h2>Actions</h2>
              <div className="actions-card">
                 {isPatient && booking.status === BOOKING_STATUS.REQUESTED && (
                   <button className="btn btn-outline-error btn-full" onClick={handleCancel}>
                     Cancel Booking
                   </button>
                 )}
                 
                 <div className="status-timeline">
                    <div className={`timeline-item ${['REQUESTED', 'ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(booking.status) ? 'active' : ''}`}>
                      <span className="dot"></span>
                      <span>Requested</span>
                    </div>
                    <div className={`timeline-item ${['ACCEPTED', 'IN_PROGRESS', 'COMPLETED'].includes(booking.status) ? 'active' : ''}`}>
                      <span className="dot"></span>
                      <span>Guardian Assigned</span>
                    </div>
                    <div className={`timeline-item ${['IN_PROGRESS', 'COMPLETED'].includes(booking.status) ? 'active' : ''}`}>
                      <span className="dot"></span>
                      <span>In Progress</span>
                    </div>
                    <div className={`timeline-item ${booking.status === 'COMPLETED' ? 'active' : ''}`}>
                      <span className="dot"></span>
                      <span>Completed</span>
                    </div>
                 </div>
              </div>
            </section>
          </div>
        </div>

        {/* Live Tracking Section - Only show for HOME pickup with guardian assigned */}
        {booking.pickupType === 'HOME' && booking.pickupLat && booking.pickupLng && (
          <>
            {isPatient && booking.guardian && ['ACCEPTED', 'IN_PROGRESS'].includes(booking.status) && (
              <div className="tracking-section fade-in" style={{ animationDelay: '0.2s', marginTop: '2rem' }}>
                <h2 style={{ marginBottom: '1rem', paddingLeft: '0.5rem', borderLeft: '4px solid var(--primary-500)', color: 'var(--text-primary)' }}>
                  Live Guardian Tracking
                </h2>
                <LiveTracking
                  bookingId={id}
                  patientLocation={{
                    lat: booking.pickupLat,
                    lng: booking.pickupLng,
                  }}
                  guardianInfo={{
                    name: booking.guardian.user.fullName,
                    mobile: booking.guardian.user.mobile,
                  }}
                />
              </div>
            )}

            {!isPatient && ['ACCEPTED', 'IN_PROGRESS'].includes(booking.status) && (
              <div className="tracking-section fade-in" style={{ animationDelay: '0.2s', marginTop: '2rem' }}>
                <h2 style={{ marginBottom: '1rem', paddingLeft: '0.5rem', borderLeft: '4px solid var(--primary-500)', color: 'var(--text-primary)' }}>
                  Location Sharing
                </h2>
                <GuardianLocationSharing
                  bookingId={id}
                  patientLocation={{
                    lat: booking.pickupLat,
                    lng: booking.pickupLng,
                  }}
                />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default BookingDetails;
