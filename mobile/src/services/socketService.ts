import { io, type Socket } from 'socket.io-client';
import { config } from '../constants/config';
import { loadTokens } from './secureStorage';

let socket: Socket | null = null;

export async function connectSocket(): Promise<Socket | null> {
  if (socket?.connected) {
    return socket;
  }
  const tokens = await loadTokens();
  if (!tokens?.accessToken) {
    return null;
  }

  socket = io(config.socketUrl, {
    transports: ['websocket', 'polling'],
    auth: { token: tokens.accessToken },
    reconnection: true,
    reconnectionAttempts: 10,
  });

  return socket;
}

export function getSocket(): Socket | null {
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
