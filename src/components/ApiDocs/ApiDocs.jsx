import { useState } from 'react';
import './ApiDocs.css';

/**
 * API Documentation Viewer Component
 * Interactive documentation for developers
 */
const ApiDocs = () => {
  const [activeSection, setActiveSection] = useState('auth');
  const [searchTerm, setSearchTerm] = useState('');

  const sections = {
    auth: {
      title: 'Authentication',
      icon: '🔐',
      endpoints: [
        {
          method: 'POST',
          path: '/auth/send-otp',
          description: 'Send OTP to phone number',
          request: {
            phoneNumber: '+911234567890',
          },
          response: {
            message: 'OTP sent successfully',
            status: 'pending',
            to: '+911234567890',
          },
        },
        {
          method: 'POST',
          path: '/auth/verify-otp',
          description: 'Verify OTP and login/register',
          request: {
            phoneNumber: '+911234567890',
            code: '123456',
            role: 'PATIENT',
            fullName: 'John Doe',
          },
          response: {
            message: 'Login successful',
            userId: 'uuid',
            isNewUser: false,
            token: 'jwt-token',
          },
        },
      ],
    },
    profile: {
      title: 'Profile',
      icon: '👤',
      endpoints: [
        {
          method: 'GET',
          path: '/profile/me',
          description: 'Get current user profile',
          response: {
            user: { id: 'uuid', fullName: 'John Doe', role: 'PATIENT' },
            profile: { age: 30, gender: 'MALE' },
            profileComplete: true,
          },
        },
        {
          method: 'POST',
          path: '/profile/patient',
          description: 'Create/update patient profile',
          request: {
            age: 30,
            gender: 'MALE',
            emergencyPhone: '+919876543210',
          },
        },
      ],
    },
    booking: {
      title: 'Booking',
      icon: '📅',
      endpoints: [
        {
          method: 'POST',
          path: '/booking',
          description: 'Create new booking (Patient only)',
          request: {
            hospitalId: 'hospital-uuid',
            pickupType: 'HOME',
            pickupLat: 17.385044,
            pickupLng: 78.486671,
            scheduledAt: '2026-01-25T10:00:00.000Z',
          },
          response: {
            message: 'Booking created successfully',
            booking: { id: 'booking-uuid', status: 'REQUESTED' },
            eligibleGuardiansCount: 5,
          },
        },
        {
          method: 'GET',
          path: '/booking/my',
          description: 'Get current user bookings',
          response: {
            bookings: [{ id: 'uuid', status: 'ACCEPTED' }],
          },
        },
      ],
    },
  };

  const getMethodColor = (method) => {
    const colors = {
      GET: '#10b981',
      POST: '#3b82f6',
      PUT: '#f59e0b',
      PATCH: '#8b5cf6',
      DELETE: '#ef4444',
    };
    return colors[method] || '#6b7280';
  };

  return (
    <div className="api-docs-page">
      <div className="api-docs-container">
        {/* Sidebar */}
        <aside className="api-sidebar">
          <div className="api-sidebar-header">
            <h2>📚 API Docs</h2>
            <input
              type="text"
              className="search-input"
              placeholder="Search endpoints..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <nav className="api-nav">
            {Object.entries(sections).map(([key, section]) => (
              <button
                key={key}
                className={`nav-item ${activeSection === key ? 'active' : ''}`}
                onClick={() => setActiveSection(key)}
              >
                <span className="nav-icon">{section.icon}</span>
                <span>{section.title}</span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="api-content">
          <div className="api-content-header">
            <h1>{sections[activeSection].title}</h1>
            <span className="endpoint-count">
              {sections[activeSection].endpoints.length} endpoints
            </span>
          </div>

          <div className="endpoints-list">
            {sections[activeSection].endpoints.map((endpoint, index) => (
              <div key={index} className="endpoint-card fade-in">
                <div className="endpoint-header">
                  <div className="endpoint-method-path">
                    <span
                      className="method-badge"
                      style={{ backgroundColor: getMethodColor(endpoint.method) }}
                    >
                      {endpoint.method}
                    </span>
                    <code className="endpoint-path">{endpoint.path}</code>
                  </div>
                </div>

                <p className="endpoint-description">{endpoint.description}</p>

                {endpoint.request && (
                  <div className="code-block">
                    <div className="code-block-header">
                      <span>Request Body</span>
                      <button
                        className="copy-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(endpoint.request, null, 2));
                        }}
                      >
                        📋 Copy
                      </button>
                    </div>
                    <pre>
                      <code>{JSON.stringify(endpoint.request, null, 2)}</code>
                    </pre>
                  </div>
                )}

                {endpoint.response && (
                  <div className="code-block">
                    <div className="code-block-header">
                      <span>Response</span>
                      <button
                        className="copy-btn"
                        onClick={() => {
                          navigator.clipboard.writeText(JSON.stringify(endpoint.response, null, 2));
                        }}
                      >
                        📋 Copy
                      </button>
                    </div>
                    <pre>
                      <code>{JSON.stringify(endpoint.response, null, 2)}</code>
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>
        </main>
      </div>
    </div>
  );
};

export default ApiDocs;
