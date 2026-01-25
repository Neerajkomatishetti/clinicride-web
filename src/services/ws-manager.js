import wsService from './websocket.service';

/**
 * Global WebSocket Manager
 * Handles the singleton connection lifecycle across HMR and top-level app mounting.
 */
class WebSocketManager {
  constructor() {
    this.isInitialized = false;
    this.currentToken = null;
  }

  /**
   * Initialize or update the socket connection
   */
  init(token) {
    if (!token) {
      this.disconnect();
      return;
    }

    if (this.isInitialized && this.currentToken === token) {
      // Logic for stable heartbeat check could go here
      return;
    }

    console.log('🔌 Initializing global WebSocket connection');
    this.currentToken = token;
    this.isInitialized = true;
    wsService.connect(token);
  }

  /**
   * Disconnect and cleanup
   */
  disconnect() {
    if (!this.isInitialized) return;

    console.log('🔌 Disconnecting global WebSocket');
    this.isInitialized = false;
    this.currentToken = null;
    wsService.disconnect();
  }

  isConnected() {
    return wsService.isConnected;
  }
}

// Singleton instance
const instance = new WebSocketManager();

// HMR Support for Vite
if (import.meta.hot) {
  if (import.meta.hot.data.manager) {
    // Preserve state across reloads
    const prev = import.meta.hot.data.manager;
    instance.isInitialized = prev.isInitialized;
    instance.currentToken = prev.currentToken;
  }
  import.meta.hot.data.manager = instance;
}

export default instance;
