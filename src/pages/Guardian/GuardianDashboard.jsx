import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore, useBookingStore } from '../../store';
import apiService from '../../services/api.service';
import { BOOKING_STATUS } from '../../config/api.config';
import { useWebSocket } from '../../hooks/useWebSocket';
import GuardianLocationSharing from '../../components/GuardianLocationSharing';
import './GuardianDashboard.css';


/**
 * Guardian Dashboard Component
 * Main interface for guardians to manage requests and sessions
 */
const GuardianDashboard = () => {
  const navigate = useNavigate();
  const { user, profile, logout } = useAuthStore();
  const { 
    bookings, 
    pendingRequests, 
    setBookings, 
    setPendingRequests,
    removePendingRequest,
    updateBooking 
  } = useBookingStore();
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  // useWebSocket hook for real-time updates
  const { joinBooking } = useWebSocket('booking_status_updated', (message) => {
    console.log('🔔 Active booking status updated:', message.status);
    updateBooking(message.booking.id, message.booking);
  }, [updateBooking]);

  useWebSocket('new_booking_request', (message) => {
    console.log('📬 New booking request available!');
    fetchData(); 
  }, []);

  useEffect(() => {
    const currentActive = bookings.find(
      b => [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS].includes(b.status)
    );
    if (currentActive) {
      joinBooking(currentActive.id);
    }
  }, [bookings, joinBooking]);


  const fetchData = async () => {
    try {
      const [bookingsData, pendingData] = await Promise.all([
        apiService.booking.getMyBookings(),
        apiService.booking.getPending(),
      ]);
      
      setBookings(bookingsData.bookings);
      setPendingRequests(pendingData.bookings);
    } catch (err) {
      console.error('Failed to fetch guardian data:', err);
      // Don't show error if it's just 403 (might not be verified yet)
      if (err.response?.status !== 403) {
        setError('Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRespond = async (bookingId, action) => {
    try {
      if (action === 'ACCEPT') {
        const response = await apiService.booking.respond({ bookingId, action });
        // Add to my bookings and remove from pending
        setBookings([response.booking, ...bookings]);
      }
      
      removePendingRequest(bookingId);
    } catch (err) {
      alert(err.response?.data?.error || `Failed to ${action.toLowerCase()} booking`);
    }
  };

  const handleStatusChange = async (bookingId, newStatus) => {
    try {
      const response = await apiService.booking.updateStatus(bookingId, newStatus);
      updateBooking(bookingId, { status: response.booking.status });
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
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
        <p>Loading guardian dashboard...</p>
      </div>
    );
  }

  // If guardian is not verified
  if (profile?.verificationStatus === 'PENDING') {
    return (
      <div className="dashboard-page overflow-hidden">
        <header className="dashboard-header">
          <div className="container">
            <div className="header-content">
              <h1 className="dashboard-title">ClinicRide</h1>
              <button className="btn btn-secondary" onClick={logout}>Logout</button>
            </div>
          </div>
        </header>
        <div className="container" style={{ padding: '4rem 0' }}>
          <div className="verification-pending-card fade-in">
            <div className="pending-icon">⏳</div>
            <h2>Account Under Review</h2>
            <p>Your guardian account is currently being verified by our team. You'll receive a notification once you're approved to accept bookings.</p>
            <div className="pending-status">
              <span>Status:</span>
              <span className="badge badge-warning">Verification Pending</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeBooking = bookings.find(
    b => [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.IN_PROGRESS].includes(b.status)
  );

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="container">
          <div className="header-content">
            <div className="header-left">
              <h1 className="dashboard-title">ClinicRide Guardian</h1>
              <p className="user-greeting">Ready to help, {user?.fullName}?</p>
            </div>
            <div className="header-right">
              <button className="btn btn-secondary" onClick={() => navigate('/guardian/profile')}>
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
          {/* Active Work */}
          {activeBooking && (
            <div className="section slide-up">
              <h2 className="section-title">Current Session</h2>
              <div className="work-card active-work">
                <div className="work-header">
                  <div className="patient-snippet">
                    <div className="patient-avatar">
                      {activeBooking.patient.user.fullName.charAt(0)}
                    </div>
                    <div>
                      <h3 className="clickable" onClick={() => navigate(`/guardian/booking/${activeBooking.id}`)}>
                        {activeBooking.patient.user.fullName} <span>(View Details →)</span>
                      </h3>
                      <p>{activeBooking.hospital.name}</p>
                    </div>
                  </div>
                  <span className={`badge ${activeBooking.status === 'IN_PROGRESS' ? 'badge-warning' : 'badge-success'}`}>
                    {activeBooking.status === 'IN_PROGRESS' ? 'In Progress' : 'Assigned'}
                  </span>
                </div>

                <div className="work-details">
                  <div className="detail-item">
                    <span>Pickup:</span>
                    <strong>{activeBooking.pickupType === 'HOME' ? 'Home' : 'Hospital'}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Time:</span>
                    <strong>{formatDate(activeBooking.scheduledAt)}</strong>
                  </div>
                </div>

                {activeBooking.pickupType === 'HOME' && (
                  <div className="dashboard-location-sharing">
                    <GuardianLocationSharing 
                      bookingId={activeBooking.id}
                      patientLocation={{
                        lat: activeBooking.pickupLat,
                        lng: activeBooking.pickupLng
                      }}
                    />
                  </div>
                )}

                <div className="work-actions">
                  <a href={`tel:${activeBooking.patient.user.mobile}`} className="btn btn-secondary">
                    📞 Call Patient
                  </a>
                  {activeBooking.status === BOOKING_STATUS.ACCEPTED && (
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleStatusChange(activeBooking.id, BOOKING_STATUS.IN_PROGRESS)}
                    >
                      Start Session
                    </button>
                  )}
                  {activeBooking.status === BOOKING_STATUS.IN_PROGRESS && (
                    <button 
                      className="btn btn-success"
                      onClick={() => handleStatusChange(activeBooking.id, BOOKING_STATUS.COMPLETED)}
                    >
                      Complete Session
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pending Requests */}
          <div className="section slide-up" style={{ animationDelay: '0.1s' }}>
            <div className="section-header">
              <h2 className="section-title">New Requests</h2>
              <span className="count-badge">{pendingRequests.length} available</span>
            </div>

            {pendingRequests.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🔔</div>
                <h3>All quiet for now</h3>
                <p>New requests in your area will appear here.</p>
              </div>
            ) : (
              <div className="request-list">
                {pendingRequests.map(request => (
                  <div key={request.id} className="request-card">
                    <div className="request-info">
                      <div className="request-main">
                        <h4>{request.hospital.name}</h4>
                        <p className="request-location">{request.hospital.city}, {request.hospital.address}</p>
                        <div className="request-meta">
                          <span className="meta-tag">👤 {request.patient.name}</span>
                          <span className="meta-tag">📅 {formatDate(request.scheduledAt)}</span>
                          <span className="meta-tag">{request.pickupType === 'HOME' ? '🏠 Home Pickup' : '🏥 Hospital Meeting'}</span>
                        </div>
                      </div>
                      <div className="request-payout">
                        <span className="earnings">Estimated</span>
                        <span className="amount">₹500 - 1000</span>
                      </div>
                    </div>
                    {request.notes && (
                      <div className="request-notes">
                        <p><strong>Notes:</strong> {request.notes}</p>
                      </div>
                    )}
                    <div className="request-actions">
                      <button 
                        className="btn btn-outline-error btn-sm"
                        onClick={() => handleRespond(request.id, 'REJECT')}
                      >
                        Decline
                      </button>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => handleRespond(request.id, 'ACCEPT')}
                      >
                        Accept Request
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Activity History */}
          <div className="section slide-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="section-title">Recent Activity</h2>
            <div className="activity-list">
              {bookings.filter(b => b.status === 'COMPLETED').slice(0, 5).map(booking => (
                <div key={booking.id} className="activity-item">
                  <div className="activity-icon">✅</div>
                  <div className="activity-content">
                    <p>Completed session for <strong>{booking.patient.user.fullName}</strong></p>
                    <span>{formatDate(booking.createdAt)}</span>
                  </div>
                </div>
              ))}
              {bookings.length === 0 && <p className="text-tertiary">No recent activity</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuardianDashboard;
