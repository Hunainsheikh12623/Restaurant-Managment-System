import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

let socket = null;

export const connectSocket = () => {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
    });

    socket.on('connect', () => {
      console.log('Admin socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('Admin socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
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

// Listen for new orders
export const subscribeToNewOrders = (callback) => {
  if (!socket) connectSocket();
  
  socket.on('new-order', (order) => {
    callback(order);
  });
};

// Listen for order updates
export const subscribeToOrderUpdates = (callback) => {
  if (!socket) connectSocket();
  
  socket.on('order-updated', (order) => {
    callback(order);
  });
};

// Listen for payment success
export const subscribeToPaymentSuccess = (callback) => {
  if (!socket) connectSocket();
  
  socket.on('payment-success', (data) => {
    callback(data);
  });
};

// Emit order status update
export const emitOrderUpdate = (order) => {
  if (socket) {
    socket.emit('order-updated', order);
  }
};

// Unsubscribe from all events
export const unsubscribeAll = () => {
  if (socket) {
    socket.off('new-order');
    socket.off('order-updated');
    socket.off('payment-success');
  }
};

export const getSocket = () => socket;

export default {
  connectSocket,
  disconnectSocket,
  subscribeToNewOrders,
  subscribeToOrderUpdates,
  subscribeToPaymentSuccess,
  emitOrderUpdate,
  unsubscribeAll,
  getSocket,
};