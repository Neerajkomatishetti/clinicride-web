/**
 * Frontend-Backend Integration Test Utility
 * 
 * Usage: Open browser console on http://localhost:5173 and run:
 * - window.testIntegration.checkConnection()
 * - window.testIntegration.testAuth()
 * - window.testIntegration.testProfile()
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

const integrationTests = {
  /**
   * Test 1: Check if backend is reachable
   */
  async checkConnection() {
    console.log('🔍 Testing backend connection...');
    try {
      const response = await fetch(`${API_BASE_URL}/auth/google?role=PATIENT`, {
        method: 'HEAD',
        credentials: 'include'
      });
      console.log('✅ Backend is reachable');
      console.log('Status:', response.status);
      return true;
    } catch (error) {
      console.error('❌ Backend connection failed:', error.message);
      console.log('💡 Make sure backend is running: cd ClinicRide && bun run dev');
      return false;
    }
  },

  /**
   * Test 2: Check CORS configuration
   */
  async checkCORS() {
    console.log('🔍 Testing CORS configuration...');
    try {
      const response = await fetch(`${API_BASE_URL}/profile/me`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      // Check if CORS headers are present
      const allowOrigin = response.headers.get('Access-Control-Allow-Origin');
      const allowCreds = response.headers.get('Access-Control-Allow-Credentials');
      
      if (allowOrigin && allowCreds === 'true') {
        console.log('✅ CORS is properly configured');
        console.log('Allowed Origin:', allowOrigin);
        console.log('Credentials Allowed:', allowCreds);
        return true;
      } else {
        console.warn('⚠️ CORS might not be properly configured');
        console.log('Allowed Origin:', allowOrigin || 'Not set');
        console.log('Credentials Allowed:', allowCreds || 'Not set');
        return false;
      }
    } catch (error) {
      console.error('❌ CORS check failed:', error.message);
      return false;
    }
  },

  /**
   * Test 3: Test unauthenticated request (should return 401)
   */
  async testUnauthenticatedRequest() {
    console.log('🔍 Testing unauthenticated request...');
    try {
      const response = await fetch(`${API_BASE_URL}/profile/me`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        console.log('✅ Unauthenticated requests are properly blocked');
        return true;
      } else {
        console.warn('⚠️ Expected 401, got:', response.status);
        return false;
      }
    } catch (error) {
      console.error('❌ Request failed:', error.message);
      return false;
    }
  },

  /**
   * Test 4: Check if cookies are working
   */
  checkCookies() {
    console.log('🔍 Checking cookies...');
    const cookies = document.cookie.split(';').map(c => c.trim());
    const tokenCookie = cookies.find(c => c.startsWith('token='));
    
    if (tokenCookie) {
      console.log('✅ Auth cookie found:', tokenCookie.substring(0, 20) + '...');
      return true;
    } else {
      console.log('ℹ️ No auth cookie found (this is expected if not logged in)');
      console.log('All cookies:', cookies);
      return false;
    }
  },

  /**
   * Test 5: Check localStorage token
   */
  checkLocalStorage() {
    console.log('🔍 Checking localStorage token...');
    const token = localStorage.getItem('token');
    
    if (token) {
      console.log('✅ Token found in localStorage');
      console.log('Token preview:', token.substring(0, 20) + '...');
      
      // Try to decode JWT (just the payload, don't verify)
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        console.log('Token payload:', payload);
      } catch (e) {
        console.warn('⚠️ Token might be malformed');
      }
      return true;
    } else {
      console.log('ℹ️ No token in localStorage (this is expected if not logged in)');
      return false;
    }
  },

  /**
   * Test 6: Check Zustand auth store
   */
  checkAuthStore() {
    console.log('🔍 Checking Zustand auth store...');
    const authStorage = localStorage.getItem('auth-storage');
    
    if (authStorage) {
      const data = JSON.parse(authStorage);
      console.log('✅ Auth store found');
      console.log('Authenticated:', data.state?.isAuthenticated);
      console.log('User:', data.state?.user);
      return data.state?.isAuthenticated || false;
    } else {
      console.log('ℹ️ No auth store found');
      return false;
    }
  },

  /**
   * Test 7: Test authenticated request (if logged in)
   */
  async testAuthenticatedRequest() {
    console.log('🔍 Testing authenticated request...');
    
    const token = localStorage.getItem('token');
    if (!token) {
      console.log('ℹ️ Skipping - no token available. Please log in first.');
      return false;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/profile/me`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Authenticated request successful');
        console.log('User data:', data);
        return true;
      } else {
        console.warn('⚠️ Request failed with status:', response.status);
        const error = await response.json();
        console.log('Error:', error);
        return false;
      }
    } catch (error) {
      console.error('❌ Request failed:', error.message);
      return false;
    }
  },

  /**
   * Run all tests
   */
  async runAll() {
    console.log('🚀 Running all integration tests...\n');
    
    const results = {
      connection: await this.checkConnection(),
      cors: await this.checkCORS(),
      unauthenticated: await this.testUnauthenticatedRequest(),
      cookies: this.checkCookies(),
      localStorage: this.checkLocalStorage(),
      authStore: this.checkAuthStore(),
      authenticated: await this.testAuthenticatedRequest(),
    };

    console.log('\n📊 Test Results Summary:');
    console.table(results);

    const passed = Object.values(results).filter(Boolean).length;
    const total = Object.keys(results).length;
    
    console.log(`\n${passed}/${total} tests passed`);
    
    if (results.connection && results.cors && results.unauthenticated) {
      console.log('✅ Basic integration is working correctly!');
    } else {
      console.log('⚠️ Some integration issues detected. Check the logs above.');
    }

    return results;
  },

  /**
   * Get integration status
   */
  getStatus() {
    return {
      backendUrl: API_BASE_URL,
      frontendUrl: window.location.origin,
      hasCookie: document.cookie.includes('token='),
      hasLocalStorageToken: !!localStorage.getItem('token'),
      hasAuthStore: !!localStorage.getItem('auth-storage'),
      timestamp: new Date().toISOString()
    };
  }
};

// Make available globally for console testing
window.testIntegration = integrationTests;

console.log('🔧 Integration test utilities loaded!');
console.log('Run: window.testIntegration.runAll()');

export default integrationTests;
