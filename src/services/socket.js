import { io } from 'socket.io-client';

// NOTE: Replace X.X with your actual local IP address
const SOCKET_URL = 'http://192.168.0.8:3000';

const socket = io(SOCKET_URL, {
  autoConnect: false, // We'll manage connection manually in the context
  transports: ['websocket'], // Faster and more stable in React Native
});

export default socket;
