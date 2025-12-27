import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('✅ Customer socket connected:', socket.id);
    });

    socket.on('disconnect', (reason) => {
      console.log('❌ Customer socket disconnected:', reason);
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
    });
  }

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

/**
 * Subscribe to order updates for a specific order
 * FIXED: Properly join room and handle updates
 */
export const subscribeToOrderUpdates = (orderId, callback) => {
  if (!socket) {
    connectSocket();
  }

  // Join the order-specific room
  socket.emit('join-order-room', orderId);
  console.log('🔔 Joined order room:', orderId);

  // Listen for order status changes in this room
  socket.on('order-status-changed', (data) => {
    if (data.orderId === orderId) {
      console.log('📬 Order status updated:', data);
      callback(data.order);
    }
  });

  // Also listen to general order updates
  socket.on('order-updated', (order) => {
    if (order._id === orderId) {
      console.log('📬 Order updated:', order);
      callback(order);
    }
  });
};

/**
 * Unsubscribe from order updates
 */
export const unsubscribeFromOrderUpdates = (orderId) => {
  if (socket) {
    // Leave the room
    if (orderId) {
      socket.emit('leave-order-room', orderId);
      console.log('🔕 Left order room:', orderId);
    }
    
    // Remove listeners
    socket.off('order-status-changed');
    socket.off('order-updated');
  }
};

/**
 * Subscribe to table-specific events
 */
export const subscribeToTableUpdates = (tableNumber, callback) => {
  if (!socket) {
    connectSocket();
  }

  socket.emit('join-table-room', tableNumber);
  console.log('🔔 Joined table room:', tableNumber);

  socket.on('table-updated', (data) => {
    if (data.tableNumber === tableNumber) {
      callback(data);
    }
  });
};

/**
 * Unsubscribe from table updates
 */
export const unsubscribeFromTableUpdates = (tableNumber) => {
  if (socket) {
    socket.emit('leave-table-room', tableNumber);
    socket.off('table-updated');
  }
};

export const getSocket = () => socket;

export default {
  connectSocket,
  disconnectSocket,
  subscribeToOrderUpdates,
  unsubscribeFromOrderUpdates,
  subscribeToTableUpdates,
  unsubscribeFromTableUpdates,
  getSocket,
};