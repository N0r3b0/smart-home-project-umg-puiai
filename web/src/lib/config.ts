/**
 * Backend connection settings. Override via Vite env vars when needed
 * (e.g. VITE_API_URL=http://192.168.1.10:3000).
 */
export const API_URL: string =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

export const SOCKET_URL: string =
  import.meta.env.VITE_SOCKET_URL ?? API_URL;
