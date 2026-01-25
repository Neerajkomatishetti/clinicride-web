import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './LandingPage.css';

/**
 * Landing Page Component
 * First screen - Role selection: Patient, Guardian, or Doctor
 */
const LandingPage = () => {
  const navigate = useNavigate();
  const [hoveredCard, setHoveredCard] = useState(null);

  const roles = [
    {
      id: 'patient',
      title: 'I am a Patient',
      subtitle: 'Book a personal guardian or medical service',
      icon: '🏥',
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%)',
      path: '/patient/auth',
    },
    {
      id: 'guardian',
      title: 'I want to work as a Personal Guardian',
      subtitle: 'Register to provide assistance services',
      icon: '🤝',
      gradient: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
      path: '/guardian/auth',
    },
    {
      id: 'doctor',
      title: 'I am a Doctor / Hospital',
      subtitle: 'Partner with ClinicRide to receive patient appointments',
      icon: '⚕️',
      gradient: 'linear-gradient(135deg, #8b5cf6 0%, #a78bfa 100%)',
      path: '/doctor/contact',
    },
  ];

  return (
    <div className="landing-page">
      {/* Hero Section */}
      <div className="hero-section">
        <div className="container">
          <div className="hero-content fade-in">
            <div className="logo-container">
              <div className="logo-icon">🏥</div>
              <h1 className="logo-text">ClinicRide</h1>
            </div>
            <p className="tagline">
              Your trusted companion for hospital assistance and medical care
            </p>
            <div className="feature-pills">
              <span className="pill">✓ Safe & Verified</span>
              <span className="pill">✓ Cashless</span>
              <span className="pill">✓ Trackable</span>
            </div>
          </div>
        </div>
      </div>

      {/* Role Selection Section */}
      <div className="role-selection-section">
        <div className="container container-md">
          <h2 className="section-title text-center slide-up">
            Who are you?
          </h2>
          <p className="section-subtitle text-center slide-up">
            Choose your role to get started with ClinicRide
          </p>

          <div className="role-cards">
            {roles.map((role, index) => (
              <div
                key={role.id}
                className={`role-card slide-up ${
                  hoveredCard === role.id ? 'hovered' : ''
                }`}
                style={{
                  animationDelay: `${index * 0.1}s`,
                }}
                onClick={() => navigate(role.path)}
                onMouseEnter={() => setHoveredCard(role.id)}
                onMouseLeave={() => setHoveredCard(null)}
              >
                <div className="role-card-inner">
                  <div
                    className="role-card-gradient"
                    style={{ background: role.gradient }}
                  />
                  <div className="role-card-content">
                    <div className="role-icon">{role.icon}</div>
                    <h3 className="role-title">{role.title}</h3>
                    <p className="role-subtitle">{role.subtitle}</p>
                    <div className="role-arrow">
                      <svg
                        width="24"
                        height="24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container">
          <p>© 2026 ClinicRide. Safe, Cashless, Trackable Healthcare Assistance.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
