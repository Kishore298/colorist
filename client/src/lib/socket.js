import { io } from 'socket.io-client';

export function createAdminSocket() {
  return io('/admin', {
    path: '/api/socket.io',
    withCredentials: true,
    transports: ['websocket', 'polling'],
    autoConnect: true
  });
}
