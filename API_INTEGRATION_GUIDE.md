# ClinicRide Frontend - API Integration Guide

## Overview

This document provides comprehensive guidance on integrating with the ClinicRide backend API. All API interactions are centralized through a service layer architecture for maintainability and consistency.

## Architecture

### Service Layer Pattern

```
Component → API Service → Axios Client → Backend API
                ↓
         State Management (Zustand)
                ↓
         UI Components
```

### Key Files

- **`src/config/api.config.js`** - API endpoints and constants
- **`src/services/api.service.js`** - API service layer
- **`src/store/index.js`** - State management (Zustand stores)

## Getting Started

### 1. Import the API Service

```javascript
import apiService from './services/api.service';
import { API_CONFIG, USER_ROLES, BOOKING_STATUS } from './config/api.config';
```

### 2. Making API Calls

All API methods are fully documented with JSDoc comments for IntelliSense support.

#### Authentication Example

```javascript
// Send OTP
try {
  const result = await apiService.auth.sendOTP('+911234567890');
  console.log(result.message); // "OTP sent successfully"
} catch (error) {
  console.error(error.response?.data?.error);
}

// Verify OTP
try {
  const result = await apiService.auth.verifyOTP({
    phoneNumber: '+911234567890',
    code: '123456',
    role: USER_ROLES.PATIENT,
    fullName: 'John Doe'
  });
  
  // Token is automatically stored in localStorage
  console.log(result.user);
} catch (error) {
  if (error.response?.data?.isNewUser) {
    // Handle new user - need to provide role and fullName
  }
}
```

## API Modules

### Authentication (`apiService.auth`)

#### Send OTP
```javascript
await apiService.auth.sendOTP(phoneNumber);
```

**Parameters:**
- `phoneNumber` (string): Phone in E.164 format (e.g., +911234567890)

**Returns:**
```javascript
{
  message: 'OTP sent successfully',
  status: 'pending',
  to: '+911234567890'
}
```

#### Verify OTP
```javascript
await apiService.auth.verifyOTP({
  phoneNumber,
  code,
  role,      // Required for new users
  fullName   // Required for new users
});
```

**Returns (Existing User):**
```javascript
{
  message: 'Login successful',
  userId: 'uuid',
  isNewUser: false,
  token: 'jwt-token'
}
```

**Returns (New User):**
```javascript
{
  message: 'Registration successful',
  user: { id, fullName, mobile, role },
  isNewUser: true,
  nextStep: 'Please complete your profile',
  token: 'jwt-token'
}
```

#### Google OAuth
```javascript
const oauthUrl = apiService.auth.googleLogin(USER_ROLES.PATIENT);
window.location.href = oauthUrl;
```

### Profile (`apiService.profile`)

#### Get Current User
```javascript
const data = await apiService.profile.getMe();
console.log(data.user);
console.log(data.profile);
console.log(data.profileComplete);
```

#### Update User Info
```javascript
await apiService.profile.updateMe({
  fullName: 'John Smith',
  mobile: '+911234567890'
});
```

#### Create Patient Profile
```javascript
await apiService.profile.createPatientProfile({
  age: 30,
  gender: 'MALE',
  emergencyPhone: '+919876543210'
});
```

#### Create Guardian Profile
```javascript
await apiService.profile.createGuardianProfile({
  age: 35,
  gender: 'FEMALE',
  locality: 'Downtown',
  preferredHospitalIds: ['hospital-uuid-1', 'hospital-uuid-2']
});
```

#### Create Doctor Profile
```javascript
await apiService.profile.createDoctorProfile({
  qualification: 'MBBS, MD',
  experience: 10,
  hospitalName: 'City Hospital',
  city: 'Mumbai',
  hospitalId: 'hospital-uuid'
});
```

### Booking (`apiService.booking`)

#### Create Booking
```javascript
// Hospital pickup
const booking = await apiService.booking.create({
  hospitalId: 'hospital-uuid',
  pickupType: 'HOSPITAL',
  scheduledAt: '2026-01-25T10:00:00.000Z',
  notes: 'Need wheelchair assistance',
  serviceIds: ['service-uuid-1']
});

// Home pickup
const booking = await apiService.booking.create({
  hospitalId: 'hospital-uuid',
  pickupType: 'HOME',
  pickupLat: 17.385044,
  pickupLng: 78.486671,
  pickupAddress: '123 Main Street, Hyderabad',
  scheduledAt: '2026-01-25T10:00:00.000Z'
});
```

**Returns:**
```javascript
{
  message: 'Booking created successfully',
  booking: { id, status: 'REQUESTED', ... },
  eligibleGuardiansCount: 5,
  nextStep: 'Waiting for a guardian to accept'
}
```

#### Get My Bookings
```javascript
const data = await apiService.booking.getMyBookings();
console.log(data.bookings); // Array of booking objects
```

#### Get Pending Requests (Guardian Only)
```javascript
const data = await apiService.booking.getPending();
console.log(data.bookings); // Pending requests in preferred hospitals
```

#### Respond to Booking (Guardian Only)
```javascript
// Accept
await apiService.booking.respond({
  bookingId: 'booking-uuid',
  action: 'ACCEPT'
});

// Reject
await apiService.booking.respond({
  bookingId: 'booking-uuid',
  action: 'REJECT'
});
```

#### Update Booking Status
```javascript
// Start session
await apiService.booking.updateStatus('booking-uuid', 'IN_PROGRESS');

// Complete session
await apiService.booking.updateStatus('booking-uuid', 'COMPLETED');

// Cancel
await apiService.booking.updateStatus('booking-uuid', 'CANCELLED');
```

#### Get Booking by ID
```javascript
const data = await apiService.booking.getById('booking-uuid');
console.log(data.booking);
```

## State Management

### Authentication Store

```javascript
import { useAuthStore } from './store';

function MyComponent() {
  const {
    user,
    profile,
    isAuthenticated,
    setUser,
    fetchUser,
    updateProfile,
    logout,
    clearError
  } = useAuthStore();

  // Use state
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return <div>Welcome, {user.fullName}!</div>;
}
```

### Booking Store

```javascript
import { useBookingStore } from './store';

function BookingList() {
  const {
    bookings,
    currentBooking,
    setBookings,
    addBooking,
    updateBooking,
    setCurrentBooking
  } = useBookingStore();

  return (
    <div>
      {bookings.map(booking => (
        <BookingCard key={booking.id} booking={booking} />
      ))}
    </div>
  );
}
```

## Error Handling

### Standard Error Format

All API errors follow this format:

```javascript
{
  error: 'Error message',
  details: { /* validation errors */ },
  expectedFields: ['field1', 'field2']
}
```

### Handling Errors

```javascript
try {
  await apiService.booking.create(bookingData);
} catch (error) {
  const errorResponse = error.response?.data;
  
  if (error.response?.status === 400) {
    // Validation error
    console.error('Validation failed:', errorResponse.details);
  } else if (error.response?.status === 401) {
    // Unauthorized - handled automatically by interceptor
  } else if (error.response?.status === 403) {
    // Forbidden
    console.error('Access denied:', errorResponse.error);
  } else if (error.response?.status === 404) {
    // Not found
    console.error('Resource not found:', errorResponse.error);
  } else {
    // Generic error
    console.error('Error:', errorResponse?.error || 'Something went wrong');
  }
}
```

## Using React Query

For better data fetching and caching, use React Query with the API service:

```javascript
import { useQuery, useMutation } from '@tanstack/react-query';
import apiService from './services/api.service';

// Fetch bookings
function useMyBookings() {
  return useQuery({
    queryKey: ['bookings', 'my'],
    queryFn: () => apiService.booking.getMyBookings(),
  });
}

// Create booking
function useCreateBooking() {
  return useMutation({
    mutationFn: (data) => apiService.booking.create(data),
    onSuccess: (data) => {
      console.log('Booking created:', data.booking);
    },
  });
}

// Usage in component
function BookingPage() {
  const { data, isLoading, error } = useMyBookings();
  const createBooking = useCreateBooking();

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      {data.bookings.map(b => <BookingCard key={b.id} booking={b} />)}
    </div>
  );
}
```

## Constants and Enums

### User Roles
```javascript
import { USER_ROLES } from './config/api.config';

USER_ROLES.PATIENT
USER_ROLES.GUARDIAN
USER_ROLES.DOCTOR
```

### Gender
```javascript
import { GENDER } from './config/api.config';

GENDER.MALE
GENDER.FEMALE
GENDER.OTHER
```

### Booking Status
```javascript
import { BOOKING_STATUS } from './config/api.config';

BOOKING_STATUS.REQUESTED     // Patient created, waiting for guardian
BOOKING_STATUS.ACCEPTED      // Guardian accepted
BOOKING_STATUS.REJECTED      // Guardian rejected
BOOKING_STATUS.IN_PROGRESS   // Session ongoing
BOOKING_STATUS.COMPLETED     // Session finished
BOOKING_STATUS.CANCELLED     // Cancelled by patient/system
```

### Pickup Type
```javascript
import { PICKUP_TYPE } from './config/api.config';

PICKUP_TYPE.HOSPITAL  // Meet at hospital
PICKUP_TYPE.HOME      // Home pickup
```

## Authentication Flow

### Complete Login Flow

```javascript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from './store';
import apiService from './services/api.service';

function LoginPage() {
  const [step, setStep] = useState('phone');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const handleSendOTP = async () => {
    await apiService.auth.sendOTP(phone);
    setStep('otp');
  };

  const handleVerifyOTP = async () => {
    const result = await apiService.auth.verifyOTP({
      phoneNumber: phone,
      code: otp,
      role: 'PATIENT',
      fullName: 'John Doe'
    });

    setUser(result.user);
    
    if (result.isNewUser) {
      navigate('/profile-setup');
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div>
      {step === 'phone' && (
        <button onClick={handleSendOTP}>Send OTP</button>
      )}
      {step === 'otp' && (
        <button onClick={handleVerifyOTP}>Verify</button>
      )}
    </div>
  );
}
```

## Testing API Integration

### Manual Testing

1. Open browser DevTools (F12)
2. Go to Network tab
3. Interact with the app
4. Check API requests/responses

### Console Testing

```javascript
// In browser console
import apiService from './services/api.service';

// Test auth
await apiService.auth.sendOTP('+911234567890');

// Test profile
const profile = await apiService.profile.getMe();
console.log(profile);
```

## Best Practices

1. **Always use the API service layer** - Never call axios directly
2. **Use constants for enums** - Import from api.config.js
3. **Handle errors gracefully** - Display user-friendly messages
4. **Use React Query for data fetching** - Better caching and loading states
5. **Keep tokens secure** - Already handled by httpOnly cookies
6. **Type safety with JSDoc** - Use IntelliSense for autocomplete
7. **Loading states** - Always show loading indicators
8. **Optimistic updates** - Update UI before API confirms (when appropriate)

## Common Patterns

### Protected Component

```javascript
import { useAuthStore } from './store';
import { Navigate } from 'react-router-dom';

function ProtectedComponent() {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return <div>Protected content</div>;
}
```

### Data Fetching with Loading

```javascript
function BookingList() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchBookings() {
      try {
        const data = await apiService.booking.getMyBookings();
        setBookings(data.bookings);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }
    fetchBookings();
  }, []);

  if (loading) return <Spinner />;
  return <div>{/* render bookings */}</div>;
}
```

## Troubleshooting

### CORS Issues
- Ensure backend has CORS enabled for `http://localhost:5173`
- Set `withCredentials: true` in axios (already configured)

### 401 Unauthorized
- Token expired or invalid
- Interceptor automatically logs out user
- Redirect to login page

### Token Not Sent
- Check if `withCredentials: true` is set
- Verify cookie is set with `httpOnly: true`
- Check Network tab for cookies

### API Base URL Wrong
- Update `.env` file: `VITE_API_BASE_URL=http://localhost:3000`
- Restart dev server after changing .env

## Reference

- **API Documentation**: `# ClinicRide API Documentation.md`
- **Backend Base URL**: `http://localhost:3000`
- **Frontend Dev URL**: `http://localhost:5173`

---

**For additional help, refer to the main README.md or API documentation.**
