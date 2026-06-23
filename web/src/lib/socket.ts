import { io, type Socket } from 'socket.io-client';
import { SOCKET_URL } from './config';
import type { ClientToServerEvents, ServerToClientEvents } from '../types';

export type AppSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

/** Create a typed socket.io client. Connection is managed by the caller. */
export function createSocket(): AppSocket {
  return io(SOCKET_URL, {
    transports: ['websocket'],
    autoConnect: true,
    reconnection: true,
    reconnectionDelay: 1000,
  });
}
