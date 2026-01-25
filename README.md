# ClinicRide Web Application

A modern, premium React.js frontend application for the ClinicRide healthcare platform. This application enables patients to book personal guardians for hospital assistance, guardians to accept and manage bookings, and doctors/hospitals to partner with the platform.

## 🏥 Overview

ClinicRide is a HealthTech platform similar to Swiggy/Zomato, but for healthcare assistance. The platform connects patients who need help navigating hospitals with verified personal guardians who provide assistance services.

## ✨ Features

### Phase 1 (Current)
- **Patient Features**
  - OTP & Google OAuth authentication
  - Book personal guardians (Swiggy-style flow)
  - Choose pickup type (Hospital meeting or Home pickup)
  - Real-time booking tracking
  - View active bookings and history
  - Rate and review guardians

- **Guardian Features**
  - Registration and verification system
  - View pending booking requests
  - Accept/reject bookings
  - Manage active sessions
  - Track earnings

- **Doctor/Hospital Features**
  - Partnership inquiry form
  - Phase 2 preparation

### Upcoming Phases
- **Phase 2**: Doctor appointments, hospital subscriptions
- **Phase 3**: Ride automation, AI symptom detection

## 🛠️ Tech Stack

- **Frontend Framework**: React 18 + Vite
- **Routing**: React Router DOM v6
- **State Management**: Zustand (with persistence)
- **Data Fetching**: TanStack React Query (formerly React Query)
- **HTTP Client**: Axios
- **Styling**: Vanilla CSS with modern design system
- **Fonts**: Inter (body), Outfit (headings)

## 📁 Project Structure

```
ClinicRide-Web/
├── src/
│   ├── config/
│   │   └── api.config.js          # API endpoints & constants
│   ├── services/
│   │   └── api.service.js         # API service layer with documentation
│   ├── store/
│   │   └── index.js               # Zustand stores (auth, booking)
│   ├── pages/
│   │   ├── LandingPage/           # Role selection page
│   │   ├── Auth/                  # OTP authentication
│   │   ├── Patient/               # Patient dashboard & flows
│   │   ├── Guardian/              # Guardian dashboard (to be implemented)
│   │   └── Doctor/                # Doctor features (Phase 2)
│   ├── components/                # Reusable components
│   ├── App.jsx                    # Main app with routing
│   ├── main.jsx                   # Entry point
│   └── index.css                  # Global styles & design system
├── public/
├── .env                           # Environment variables
├── .env.example                   # Environment template
├── package.json
├── vite.config.js
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Backend API running on `http://localhost:3000` (or configure in `.env`)

### Installation

1. **Clone the repository** (or use existing directory)
   ```bash
   cd ClinicRide-Web
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and set your API base URL:
   ```
   VITE_API_BASE_URL=http://localhost:3000
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Open browser**
   Navigate to `http://localhost:5173`

## 📚 API Integration

### API Service Layer

All API calls are centralized in `src/services/api.service.js` with full JSDoc documentation. The service is organized by domain:

```javascript
import apiService from './services/api.service';

// Authentication
await apiService.auth.sendOTP('+911234567890');
await apiService.auth.verifyOTP({ phoneNumber, code, role, fullName });

// Profile
await apiService.profile.getMe();
await apiService.profile.createPatientProfile({ age, gender });

// Booking
await apiService.booking.create({ hospitalId, pickupType, scheduledAt });
await apiService.booking.getMyBookings();
```

### API Configuration

All endpoints are defined in `src/config/api.config.js`:

```javascript
import { API_CONFIG, USER_ROLES, BOOKING_STATUS } from './config/api.config';

// Use constants for consistency
const role = USER_ROLES.PATIENT;
const status = BOOKING_STATUS.REQUESTED;
```

### State Management

**Authentication Store** (`useAuthStore`):
```javascript
import { useAuthStore } from './store';

const { user, profile, isAuthenticated, setUser, logout } = useAuthStore();
```

**Booking Store** (`useBookingStore`):
```javascript
import { useBookingStore } from './store';

const { bookings, currentBooking, setBookings, updateBooking } = useBookingStore();
```

## 🎨 Design System

### Colors

The application uses a modern dark theme with healthcare-focused colors:

- **Primary**: Teal/Cyan gradient (healthcare trust)
- **Accent**: Purple gradient (premium feel)
- **Semantic**: Success (green), Warning (amber), Error (red), Info (blue)
- **Surfaces**: Dark gray variants with glassmorphism effects

### Typography

- **Headings**: Outfit (Google Fonts) - Bold, modern
- **Body**: Inter (Google Fonts) - Excellent readability

### Components

All components follow a consistent design system with:
- Smooth animations (fade-in, slide-up)
- Hover effects and micro-interactions
- Responsive layouts
- Accessible color contrasts
- Modern glassmorphism and gradients

### Utility Classes

```css
/* Layout */
.container, .flex, .grid, .gap-md

/* Typography */
.text-center, .text-lg, .font-bold

/* Components */
.btn, .btn-primary, .card, .badge

/* Animations */
.fade-in, .slide-up
```

## 🔐 Authentication Flow

### OTP-based Authentication

1. User selects role (Patient/Guardian/Doctor)
2. Enters phone number in E.164 format
3. Receives OTP via SMS
4. Verifies OTP
5. New users provide additional info (name, role)
6. JWT token stored in localStorage and httpOnly cookie
7. Redirected to role-specific dashboard

### Google OAuth

1. Click "Continue with Google"
2. Redirect to Google OAuth
3. Callback handles user creation/login
4. Same JWT token flow

## 📱 User Flows

### Patient Flow

```
Landing → Auth → Dashboard → Book Guardian → Select Pickup → Payment → Track Session
```

1. **Landing**: Choose "I am a Patient"
2. **Auth**: OTP or Google login
3. **Profile Setup**: Age, gender, emergency contact (if new user)
4. **Dashboard**: View active bookings, history
5. **Book Guardian**: 
   - Select hospital
   - Choose pickup type (Hospital/Home)
   - Set date/time and duration
   - Review price
   - Place order
6. **Track**: Real-time guardian assignment and location
7. **Complete**: Rate guardian

### Guardian Flow

```
Landing → Auth → Profile Setup → Dashboard → View Requests → Accept → Start Session → Complete
```

1. **Landing**: Choose "Work as Guardian"
2. **Auth**: OTP or Google login
3. **Profile Setup**: KYC, location, preferred hospitals
4. **Dashboard**: Active sessions, earnings
5. **Requests**: View pending bookings in preferred areas
6. **Accept/Reject**: Choose bookings
7. **Session**: Track time, location verification
8. **Complete**: End session, receive payment

### Doctor/Hospital Flow (Phase 2)

```
Landing → Contact Form → Verification → Onboarding → Dashboard
```

## 🔒 Security

- **Authentication**: JWT tokens with httpOnly cookies
- **CORS**: Credentials enabled for cross-origin requests
- **Environment Variables**: Sensitive data in `.env`
- **Protected Routes**: Role-based access control
- **Input Validation**: Client-side validation before API calls

## 🧪 Development

### Run Development Server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

### Lint Code
```bash
npm run lint
```

## 📦 Dependencies

### Core
- `react` - UI library
- `react-dom` - React DOM rendering
- `react-router-dom` - Routing
- `zustand` - State management
- `@tanstack/react-query` - Data fetching & caching
- `axios` - HTTP client

### Development
- `vite` - Build tool
- `@vitejs/plugin-react` - React plugin for Vite
- `eslint` - Code linting

## 🌐 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Backend API base URL | `http://localhost:3000` |

## 📖 API Documentation Reference

The backend API documentation is available in `# ClinicRide API Documentation.md` with complete details on:

- Authentication endpoints (OTP, Google OAuth)
- Profile management (Patient, Guardian, Doctor)
- Booking flow (Create, Accept, Track, Complete)
- Error handling and response formats

## 🎯 Key Features Implementation

### 1. **Swiggy-Style Booking Experience**
- Clean, intuitive UI
- Step-by-step booking flow
- Real-time price preview
- Live tracking

### 2. **Fraud Prevention**
- GPS-verified session start
- In-app extension only
- Rating system with off-app payment reporting
- Auto-end sessions without extension

### 3. **Premium UI/UX**
- Dark theme with vibrant gradients
- Smooth animations and transitions
- Hover effects and micro-interactions
- Responsive design (mobile-first)

### 4. **Type Safety**
- JSDoc comments for IntelliSense
- Consistent API types
- Enum constants for status values

## 🚧 TODO / Future Enhancements

- [ ] Book Guardian page (complete form)
- [ ] Booking details page with live tracking
- [ ] Guardian dashboard with pending requests
- [ ] Profile management pages
- [ ] Payment integration
- [ ] Real-time notifications (WebSocket)
- [ ] Map integration (Google Maps / Mapbox)
- [ ] Rating and review system
- [ ] Extension handling UI
- [ ] Doctor partnership form
- [ ] Admin dashboard (Phase 2)

## 🤝 Contributing

1. Follow the existing code structure
2. Use the design system components
3. Add JSDoc comments for new functions
4. Test authentication flow before committing
5. Ensure responsive design

## 📄 License

Proprietary - ClinicRide Healthcare Platform

## 📞 Support

For development support, refer to:
- API Documentation: `# ClinicRide API Documentation.md`
- Design System: `src/index.css`
- Component Examples: `src/pages/`

---

**Built with ❤️ for better healthcare accessibility**
