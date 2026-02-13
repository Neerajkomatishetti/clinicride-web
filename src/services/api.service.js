import axios from 'axios';
import { API_CONFIG } from '../config/api.config';

/**
 * API Client Instance
 * Configured with base URL, timeout, and interceptors
 */
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request Interceptor
 * Adds authorization token if available
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response Interceptor
 * Handles common errors and token refresh
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear local storage and redirect to login
      localStorage.removeItem('token');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);

/**
 * API Service
 * All API calls organized by domain
 */
export const apiService = {
  /**
   * Authentication APIs
   */
  auth: {
    /**
     * Send OTP to phone number
     * @param {string} phoneNumber - Phone in E.164 format (e.g., +911234567890)
     * @returns {Promise<{message: string, status: string, to: string}>}
     */
    sendOTP: async (phoneNumber) => {
      const response = await apiClient.post(API_CONFIG.AUTH.SEND_OTP, { phoneNumber });
      return response.data;
    },

    /**
     * Verify OTP and login/register
     * @param {Object} data
     * @param {string} data.phoneNumber - Phone number
     * @param {string} data.code - 6-digit OTP code
     * @param {string} [data.role] - Role for new users (PATIENT/GUARDIAN/DOCTOR)
     * @param {string} [data.fullName] - Full name for new users
     * @returns {Promise<{message: string, userId?: string, user?: Object, isNewUser: boolean, token: string}>}
     */
    verifyOTP: async (data) => {
      const response = await apiClient.post(API_CONFIG.AUTH.VERIFY_OTP, data);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
      }
      return response.data;
    },

    /**
     * Initiate Google OAuth login
     * @param {string} role - User role (PATIENT/GUARDIAN/DOCTOR)
     * @returns {string} - OAuth URL to redirect to
     */
    googleLogin: (role) => {
      return `${API_CONFIG.BASE_URL}${API_CONFIG.AUTH.GOOGLE}?role=${role}`;
    },
  },

  /**
   * Profile APIs
   */
  profile: {
    /**
     * Get current user profile
     * @returns {Promise<{user: Object, profile: Object, profileComplete: boolean}>}
     */
    getMe: async () => {
      const response = await apiClient.get(API_CONFIG.PROFILE.ME);
      return response.data;
    },

    /**
     * Get list of all active hospitals
     * @returns {Promise<{hospitals: Array}>}
     */
    getHospitals: async () => {
      const response = await apiClient.get('/profile/hospitals');
      return response.data;
    },

    /**
     * Update basic user info
     * @param {Object} data
     * @param {string} [data.fullName] - Full name
     * @param {string} [data.mobile] - Mobile number
     * @returns {Promise<{message: string, user: Object}>}
     */
    updateMe: async (data) => {
      const response = await apiClient.patch(API_CONFIG.PROFILE.UPDATE, data);
      return response.data;
    },

    /**
     * Create/Update patient profile
     * @param {Object} data
     * @param {number} data.age - Age (1-150)
     * @param {string} data.gender - MALE/FEMALE/OTHER
     * @param {string} [data.emergencyPhone] - Emergency contact
     * @returns {Promise<{message: string, profile: Object}>}
     */
    createPatientProfile: async (data) => {
      const response = await apiClient.post(API_CONFIG.PROFILE.PATIENT, data);
      return response.data;
    },

    /**
     * Create/Update guardian profile
     * @param {Object} data
     * @param {number} data.age - Age (18-80)
     * @param {string} data.gender - MALE/FEMALE/OTHER
     * @param {string} data.locality - Residential locality
     * @param {string[]} data.preferredHospitalIds - Array of hospital UUIDs
     * @returns {Promise<{message: string, profile: Object}>}
     */
    createGuardianProfile: async (data) => {
      const response = await apiClient.post(API_CONFIG.PROFILE.GUARDIAN, data);
      return response.data;
    },

    /**
     * Create/Update doctor profile
     * @param {Object} data
     * @param {string} data.qualification - Qualification
     * @param {number} data.experience - Years of experience
     * @param {string} data.hospitalName - Hospital name
     * @param {string} data.city - City
     * @param {string} data.hospitalId - Hospital UUID
     * @returns {Promise<{message: string, profile: Object}>}
     */
    createDoctorProfile: async (data) => {
      const response = await apiClient.post(API_CONFIG.PROFILE.DOCTOR, data);
      return response.data;
    },

    /**
     * Complete profile (auto-routes based on role)
     * @param {Object} data - Role-specific data
     * @returns {Promise<{message: string, profile: Object}>}
     */
    completeProfile: async (data) => {
      const response = await apiClient.post(API_CONFIG.PROFILE.COMPLETE, data);
      return response.data;
    },
  },

  /**
   * Booking APIs
   */
  booking: {
    /**
     * Create new booking (Patient only)
     * @param {Object} data
     * @param {string} data.hospitalId - Hospital UUID
     * @param {string} data.pickupType - HOSPITAL or HOME
     * @param {number} [data.pickupLat] - Latitude (required for HOME)
     * @param {number} [data.pickupLng] - Longitude (required for HOME)
     * @param {string} [data.pickupAddress] - Pickup address
     * @param {string} data.scheduledAt - ISO datetime
     * @param {string} [data.notes] - Additional notes
     * @param {string[]} [data.serviceIds] - Service UUIDs
     * @returns {Promise<{message: string, booking: Object, eligibleGuardiansCount: number, nextStep: string}>}
     */
    create: async (data) => {
      const response = await apiClient.post(API_CONFIG.BOOKING.CREATE, data);
      return response.data;
    },

    /**
     * Get pending booking requests (Guardian only)
     * @returns {Promise<{count: number, bookings: Array}>}
     */
    getPending: async () => {
      const response = await apiClient.get(API_CONFIG.BOOKING.PENDING);
      return response.data;
    },

    /**
     * Respond to booking request (Guardian only)
     * @param {Object} data
     * @param {string} data.bookingId - Booking UUID
     * @param {string} data.action - ACCEPT or REJECT
     * @returns {Promise<Object>}
     */
    respond: async (data) => {
      const response = await apiClient.post(API_CONFIG.BOOKING.RESPOND, data);
      return response.data;
    },

    /**
     * Get current user's bookings
     * @returns {Promise<{bookings: Array}>}
     */
    getMyBookings: async () => {
      const response = await apiClient.get(API_CONFIG.BOOKING.MY_BOOKINGS);
      return response.data;
    },

    /**
     * Get booking by ID
     * @param {string} id - Booking UUID
     * @returns {Promise<{booking: Object}>}
     */
    getById: async (id) => {
      const response = await apiClient.get(API_CONFIG.BOOKING.BY_ID(id));
      return response.data;
    },

    /**
     * Update booking status
     * @param {string} id - Booking UUID
     * @param {string} status - IN_PROGRESS/COMPLETED/CANCELLED
     * @returns {Promise<{message: string, booking: Object}>}
     */
    updateStatus: async (id, status) => {
      const response = await apiClient.patch(API_CONFIG.BOOKING.UPDATE_STATUS(id), { status });
      return response.data;
    },
  },

  /**
   * Address APIs (Patient only)
   */
  address: {
    /**
     * Get all saved addresses
     * @returns {Promise<{addresses: Array}>}
     */
    getAll: async () => {
      const response = await apiClient.get('/address');
      return response.data;
    },

    /**
     * Create new address
     * @param {Object} data
     * @param {string} data.label - Address label (e.g., "Home", "Work")
     * @param {string} data.addressLine - Full address
     * @param {number} data.latitude - Latitude
     * @param {number} data.longitude - Longitude
     * @param {boolean} [data.isDefault] - Set as default address
     * @returns {Promise<{address: Object}>}
     */
    create: async (data) => {
      const response = await apiClient.post('/address', data);
      return response.data;
    },

    /**
     * Update existing address
     * @param {string} id - Address UUID
     * @param {Object} data - Partial address data to update
     * @returns {Promise<{address: Object}>}
     */
    update: async (id, data) => {
      const response = await apiClient.patch(`/address/${id}`, data);
      return response.data;
    },

    /**
     * Delete address
     * @param {string} id - Address UUID
     * @returns {Promise<{message: string}>}
     */
    delete: async (id) => {
      const response = await apiClient.delete(`/address/${id}`);
      return response.data;
    },
  },
};

export default apiService;
