/**
 * API Configuration
 * Central configuration for all API-related settings
 */

export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000',
  TIMEOUT: 30000,
  
  // Auth endpoints
  AUTH: {
    GOOGLE: '/auth/google',
    GOOGLE_CALLBACK: '/auth/google/callback',
    SEND_OTP: '/auth/send-otp',
    VERIFY_OTP: '/auth/verify-otp',
    REFRESH: '/auth/refresh',
  },
  
  // Profile endpoints
  PROFILE: {
    ME: '/profile/me',
    UPDATE: '/profile/me',
    PATIENT: '/profile/patient',
    GUARDIAN: '/profile/guardian',
    DOCTOR: '/profile/doctor',
    COMPLETE: '/profile/complete',
  },
  
  // Booking endpoints
  BOOKING: {
    CREATE: '/booking',
    PENDING: '/booking/pending',
    RESPOND: '/booking/respond',
    MY_BOOKINGS: '/booking/my',
    BY_ID: (id) => `/booking/${id}`,
    UPDATE_STATUS: (id) => `/booking/${id}/status`,
  },
};

/**
 * User roles enum
 * @enum {string}
 */
export const USER_ROLES = {
  PATIENT: 'PATIENT',
  GUARDIAN: 'GUARDIAN',
  DOCTOR: 'DOCTOR',
};

/**
 * Gender enum
 * @enum {string}
 */
export const GENDER = {
  MALE: 'MALE',
  FEMALE: 'FEMALE',
  OTHER: 'OTHER',
};

/**
 * Booking status enum
 * @enum {string}
 */
export const BOOKING_STATUS = {
  REQUESTED: 'REQUESTED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

/**
 * Pickup type enum
 * @enum {string}
 */
export const PICKUP_TYPE = {
  HOSPITAL: 'HOSPITAL',
  HOME: 'HOME',
};
