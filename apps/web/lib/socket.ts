'use client';

import { io, type Socket } from 'socket.io-client';

let sharedSocket: Socket | null = null;

/**
 * Returns a shared Socket.IO client connected to the NewsFree365 API.
 */
export function getSharedSocket(): Socket {
  if (!sharedSocket) {
    const url = process.env.NEXT_PUBLIC_API_URL || 'https://api.newsfree365.live';
    sharedSocket = io(url, {
      transports: ['websocket', 'polling'],
      withCredentials: true,
    });
  }
  return sharedSocket;
}
