import { useEffect, useCallback, useState } from 'react';
import wsService from '../services/websocket.service';

/**
 * Custom hook to handle WebSocket subscriptions safely in React.
 */
export const useWebSocket = (type, onMessage, deps = []) => {
  const [isConnected, setIsConnected] = useState(wsService.isConnected);

  // Memoize the callback
  const memoizedCallback = useCallback(onMessage, deps);

  useEffect(() => {
    // Sync initial status
    setIsConnected(wsService.isConnected);

    // Listener for connection status
    const unsubscribeStatus = wsService.onStatusChange((status) => {
      setIsConnected(status);
    });
    
    if (!type || !memoizedCallback) {
      return () => unsubscribeStatus();
    }

    const unsubscribeMsg = wsService.subscribe(type, memoizedCallback);
    
    return () => {
      unsubscribeStatus();
      unsubscribeMsg();
    };
  }, [type, memoizedCallback]);

  const send = useCallback((msg) => wsService.send(msg), []);
  const joinBooking = useCallback((id) => wsService.joinBooking(id), []);
  const sendLocation = useCallback((loc) => wsService.sendLocationUpdate(loc), []);

  return {
    send,
    joinBooking,
    sendLocation,
    isConnected // Return the value reactively
  };
};
