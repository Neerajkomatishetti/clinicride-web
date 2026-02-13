import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiService from '../services/api.service';

/**
 * Authentication & User Store
 * Manages global auth state and user profile
 */
export const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      profile: null,
      token: localStorage.getItem('token'), // Initial token from storage
      isAuthenticated: false,
      isLoading: false,
      error: null,

      // Actions
      setUser: (userData, profileData = null, token = null) => {
        const finalToken = token || localStorage.getItem('token');
        set({
          user: userData,
          profile: profileData,
          token: finalToken,
          isAuthenticated: true,
          error: null,
        });
      },

      fetchUser: async () => {
        set({ isLoading: true, error: null });
        try {
          const data = await apiService.profile.getMe();
          set({
            user: data.user,
            profile: data.profile,
            token: data.token || localStorage.getItem('token'),
            isAuthenticated: true,
            isLoading: false,
          });
          return data;
        } catch (error) {
          set({
            error: error.response?.data?.error || 'Failed to fetch user',
            isLoading: false,
          });
          throw error;
        }
      },

      /**
       * Update user profile
       * @param {Object} profileData - Profile data to update
       */
      updateProfile: (profileData) => {
        set({ profile: profileData });
      },

      /**
       * Logout user
       */
      logout: () => {
        localStorage.removeItem('token');
        set({
          user: null,
          profile: null,
          token: null,
          isAuthenticated: false,
          error: null,
        });
      },

      /**
       * Clear error
       */
      clearError: () => set({ error: null }),


    }),
    {
      name: 'clinicride-auth-v1',
      partialize: (state) => ({
        user: state.user,
        profile: state.profile,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

/**
 * Booking Store
 * Manages booking-related state
 */
export const useBookingStore = create((set) => ({
  // State
  currentBooking: null,
  bookings: [],
  pendingRequests: [],
  isLoading: false,
  error: null,

  // Actions
  /**
   * Set current active booking
   * @param {Object} booking - Booking object
   */
  setCurrentBooking: (booking) => set({ currentBooking: booking }),

  /**
   * Set all bookings
   * @param {Array} bookings - Array of booking objects
   */
  setBookings: (bookings) => set({ bookings }),

  /**
   * Set pending requests (for guardians)
   * @param {Array} requests - Array of pending booking requests
   */
  setPendingRequests: (requests) => set({ pendingRequests: requests }),

  /**
   * Add new booking
   * @param {Object} booking - Booking object
   */
  addBooking: (booking) =>
    set((state) => ({
      bookings: [booking, ...state.bookings],
    })),

  /**
   * Update booking in list
   * @param {string} id - Booking ID
   * @param {Object} updates - Updated fields
   */
  updateBooking: (id, updates) =>
    set((state) => ({
      bookings: state.bookings.map((b) =>
        b.id === id ? { ...b, ...updates } : b
      ),
      currentBooking:
        state.currentBooking?.id === id
          ? { ...state.currentBooking, ...updates }
          : state.currentBooking,
    })),

  /**
   * Remove booking from pending requests
   * @param {string} id - Booking ID
   */
  removePendingRequest: (id) =>
    set((state) => ({
      pendingRequests: state.pendingRequests.filter((b) => b.id !== id),
    })),

  /**
   * Set loading state
   * @param {boolean} isLoading
   */
  setLoading: (isLoading) => set({ isLoading }),

  /**
   * Set error
   * @param {string} error
   */
  setError: (error) => set({ error }),

  /**
   * Clear error
   */
  clearError: () => set({ error: null }),

  /**
   * Clear all booking data
   */
  clearBookings: () =>
    set({
      currentBooking: null,
      bookings: [],
      pendingRequests: [],
      error: null,
    }),
}));
