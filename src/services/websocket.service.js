class WebSocketService {
  constructor() {
    this.ws = null;
    this.isConnected = false;
    this.isConnecting = false;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.listeners = new Map();
    this.statusListeners = new Set();
    this.currentToken = null;
    this.reconnectTimer = null;
    this.messageQueue = [];
    this.heartbeatTimer = null;
    this.isAuthenticated = false;
  }

  connect(token) {
    if (!token) return;

    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      if (this.currentToken !== token) {
        this.disconnect();
      } else {
        return;
      }
    }

    if (this.isConnecting) return;

    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:3000/ws';
    
    try {
      console.log('🔌 Connecting to WebSocket...');
      this.isConnecting = true;
      this.currentToken = token;
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        console.log('✅ WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        // Send auth immediately
        this.ws.send(JSON.stringify({ type: 'auth', token }));
      };

      this.ws.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);
          
          if (message.type === 'authenticated') {
            console.log('🔐 WebSocket authenticated');
            this.isAuthenticated = true;
            this.setConnected(true);
            this.processQueue();
          }

          this.handleMessage(message);
        } catch (error) {
          console.error('WebSocket parse error:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('❌ WebSocket error:', error);
      };

      this.ws.onclose = (event) => {
        console.log('🔌 WebSocket closed', event.code);
        this.setConnected(false);
        this.isAuthenticated = false;
        this.isConnecting = false;
        this.stopHeartbeat();
        if (event.code !== 1000) this.attemptReconnect();
      };
    } catch (error) {
      console.error('WebSocket connect error:', error);
      this.isConnecting = false;
      this.setConnected(false);
      this.attemptReconnect();
    }
  }

  setConnected(val) {
    this.isConnected = val;
    this.statusListeners.forEach(cb => cb(val));
  }

  onStatusChange(callback) {
    this.statusListeners.add(callback);
    return () => this.statusListeners.delete(callback);
  }

  startHeartbeat() {
    this.stopHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type: 'ping' }));
      }
    }, 25000);
  }

  stopHeartbeat() {
    if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
    this.heartbeatTimer = null;
  }

  attemptReconnect() {
    if (this.reconnectTimer) return;

    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = Math.min(1000 * Math.pow(1.5, this.reconnectAttempts), 15000);
      console.log(`🔄 Reconnect attempt ${this.reconnectAttempts} in ${Math.round(delay)}ms`);
      this.reconnectTimer = setTimeout(() => {
        this.reconnectTimer = null;
        this.connect(this.currentToken);
      }, delay);
    }
  }

  send(message) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.isAuthenticated) {
      this.ws.send(JSON.stringify(message));
    } else {
      if (message.type !== 'ping' && message.type !== 'auth') {
        this.messageQueue.push(message);
        if (this.messageQueue.length > 50) this.messageQueue.shift();
      }
    }
  }

  processQueue() {
    while (this.messageQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN && this.isAuthenticated) {
      const msg = this.messageQueue.shift();
      this.ws.send(JSON.stringify(msg));
    }
  }

  handleMessage(message) {
    const { type } = message;
    const callbacks = this.listeners.get(type) || [];
    callbacks.forEach(cb => cb(message));
    const globalCallbacks = this.listeners.get('*') || [];
    globalCallbacks.forEach(cb => cb(message));
  }

  subscribe(type, callback) {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type).push(callback);
    return () => {
      const callbacks = this.listeners.get(type);
      if (callbacks) this.listeners.set(type, callbacks.filter(cb => cb !== callback));
    };
  }

  joinBooking(bookingId) {
    this.send({ type: 'join_booking', bookingId });
  }

  sendLocationUpdate(location) {
    this.send({ type: 'location_update', location });
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) this.ws.close(1000);
    this.ws = null;
    this.setConnected(false);
    this.isAuthenticated = false;
    this.isConnecting = false;
    this.messageQueue = [];
  }
}

export default new WebSocketService();
