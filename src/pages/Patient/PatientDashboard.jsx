import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useBookingStore } from '../../store';
import apiService from '../../services/api.service';
import { BOOKING_STATUS } from '../../config/api.config';
import { useWebSocket } from '../../hooks/useWebSocket';
import './PatientDashboard.css';

/**
 * Patient Dashboard Component
 * Main dashboard for patients with booking management
 */
const PatientDashboard = () => {
  const navigate = useNavigate();
  const { user, profile, logout } = useAuthStore();
  const { bookings, setBookings } = useBookingStore();
  const [activeBooking, setActiveBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // Listen for real-time booking updates
  useWebSocket('booking_accepted', (message) => {
    console.log('🎉 Real-time notification: Booking accepted!');
    fetchBookings(); // Refresh list to show assigned guardian
  }, []);

  useWebSocket('booking_status_updated', (message) => {
    console.log('🔔 Real-time notification: Booking status changed to', message.status);
    fetchBookings(); // Refresh list to show updated status
  }, []);

  useEffect(() => {
    fetchBookings();
  }, []);


  const fetchBookings = async () => {
    try {
      const data = await apiService.booking.getMyBookings();
      setBookings(data.bookings);
      
      // Find active booking (latest non-completed)
      const active = data.bookings.find(
        (b) => ![BOOKING_STATUS.COMPLETED, BOOKING_STATUS.CANCELLED].includes(b.status)
      );
      setActiveBooking(active);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      [BOOKING_STATUS.REQUESTED]: { class: 'badge-info', text: 'Finding Guardian' },
      [BOOKING_STATUS.ACCEPTED]: { class: 'badge-success', text: 'Guardian Assigned' },
      [BOOKING_STATUS.IN_PROGRESS]: { class: 'badge-warning', text: 'In Progress' },
      [BOOKING_STATUS.COMPLETED]: { class: 'badge-success', text: 'Completed' },
      [BOOKING_STATUS.CANCELLED]: { class: 'badge-error', text: 'Cancelled' },
    };
    
    const badge = badges[status] || { class: 'badge-info', text: status };
    return <span className={`badge ${badge.class}`}>{badge.text}</span>;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Header */}
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <h1 className="dashboard-title">ClinicRide</h1>
              <p className="user-greeting">Welcome, {user?.fullName || 'Patient'}!</p>
            </div>
            <div className="header-right">
              <button className="btn btn-secondary" onClick={() => navigate('/patient/profile')}>
                👤 Profile
              </button>
              <button className="btn btn-secondary" onClick={logout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="dashboard-content">
        <div className="container">
          {/* Quick Actions */}
          <div className="quick-actions fade-in">
            <button
              className="action-card action-card-primary"
              onClick={() => navigate('/patient/book')}
            >
              <div className="action-icon">🩺</div>
              <div className="action-content">
                <h3>Book Personal Guardian</h3>
                <p>Get assistance for your hospital visit</p>
              </div>
              <div className="action-arrow">→</div>
            </button>
            
            <button
              className="action-card action-card-secondary"
              onClick={() => navigate('/patient/addresses')}
            >
              <div className="action-icon">📍</div>
              <div className="action-content">
                <h3>My Addresses</h3>
                <p>Manage saved pickup locations</p>
              </div>
              <div className="action-arrow">→</div>
            </button>
          </div>

          {/* Active Booking */}
          {activeBooking && (
            <div className="section slide-up">
              <h2 className="section-title">Active Booking</h2>
              <div className="booking-card booking-card-active">
                <div className="booking-header">
                  <div>
                    <h3>{activeBooking.hospital?.name || 'Hospital'}</h3>
                    <p className="booking-time">{formatDate(activeBooking.scheduledAt)}</p>
                  </div>
                  {getStatusBadge(activeBooking.status)}
                </div>

                {activeBooking.guardian && (
                  <div className="guardian-info">
                    <div className="guardian-avatar">
                      {activeBooking.guardian.user.fullName.charAt(0)}
                    </div>
                    <div className="guardian-details">
                      <p className="guardian-name">{activeBooking.guardian.user.fullName}</p>
                      <p className="guardian-contact">{activeBooking.guardian.user.mobile}</p>
                    </div>
                    <a
                      href={`tel:${activeBooking.guardian.user.mobile}`}
                      className="btn btn-primary btn-sm"
                    >
                      📞 Call
                    </a>
                  </div>
                )}

                <div className="booking-actions">
                  <button
                    className="btn btn-secondary btn-full"
                    onClick={() => navigate(`/patient/booking/${activeBooking.id}`)}
                  >
                    View Details
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Booking History */}
          <div className="section slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="section-header">
              <h2 className="section-title">Booking History</h2>
              <span className="count-badge">{bookings.length} total</span>
            </div>

            {bookings.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">📋</div>
                <h3>No bookings yet</h3>
                <p>Book your first guardian to get started</p>
                <button
                  className="btn btn-primary"
                  onClick={() => navigate('/patient/book')}
                >
                  Book Now
                </button>
              </div>
            ) : (
              <div className="booking-list">
                {bookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="booking-card"
                    onClick={() => navigate(`/patient/booking/${booking.id}`)}
                  >
                    <div className="booking-header">
                      <div>
                        <h4>{booking.hospital?.name || 'Hospital'}</h4>
                        <p className="booking-time">{formatDate(booking.scheduledAt)}</p>
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                    
                    {booking.pickupType && (
                      <p className="booking-pickup">
                        {booking.pickupType === 'HOME' ? '🏠 Home Pickup' : '🏥 Hospital Meeting'}
                      </p>
                    )}

                    {booking.guardian && (
                      <p className="booking-guardian">
                        Guardian: {booking.guardian.user?.fullName || 'Assigned'}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Profile Completion */}
          {profile && !profile.emergencyPhone && (
            <div className="section slide-up" style={{ animationDelay: '0.2s' }}>
              <div className="alert alert-warning">
                <svg width="20" height="20" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3a1 1 0 001 1h2a1 1 0 100-2h-1V7z" />
                </svg>
                <div>
                  <strong>Complete your profile</strong>
                  <p>Add an emergency contact for better safety</p>
                </div>
                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => navigate('/patient/profile')}
                >
                  Update →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
