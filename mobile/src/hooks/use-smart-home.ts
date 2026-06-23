import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';

import { BACKEND_URL } from '@/config';
import type { Device } from '@/types';

export interface SmartHome {
  devices: Device[];
  connected: boolean;
  loading: boolean;
  error: string | null;
  toggleDevice: (deviceId: string, currentState: string) => void;
}

/**
 * Connects to the backend: loads the initial device list over REST, keeps it in
 * sync via socket.io (`devices_snapshot` + `device_status_update`) and exposes a
 * `toggleDevice` action that emits `toggle_device`.
 */
export function useSmartHome(): SmartHome {
  const [devices, setDevices] = useState<Device[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const socketRef = useRef<Socket | null>(null);

  const upsertDevice = useCallback((incoming: Device) => {
    setDevices((prev) => {
      const exists = prev.some((d) => d.id === incoming.id);
      return exists
        ? prev.map((d) => (d.id === incoming.id ? incoming : d))
        : [...prev, incoming];
    });
  }, []);

  useEffect(() => {
    let mounted = true;

    // 1. Initial REST load.
    fetch(`${BACKEND_URL}/devices`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<Device[]>;
      })
      .then((data) => {
        if (!mounted) return;
        setDevices(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (!mounted) return;
        setError(
          err instanceof Error ? err.message : 'Nie udało się pobrać urządzeń',
        );
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    // 2. Real-time socket connection.
    const socket = io(BACKEND_URL, {
      transports: ['websocket'],
      reconnection: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('connect_error', () => setConnected(false));

    socket.on('devices_snapshot', (list: Device[]) => {
      setDevices(list);
      setLoading(false);
    });

    socket.on('device_status_update', (device: Device) => {
      upsertDevice(device);
    });

    return () => {
      mounted = false;
      socket.off();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [upsertDevice]);

  const toggleDevice = useCallback(
    (deviceId: string, currentState: string) => {
      // Optimistic flip; the server broadcast reconciles the real state.
      const nextState = currentState.toUpperCase() === 'ON' ? 'OFF' : 'ON';
      setDevices((prev) =>
        prev.map((d) => (d.id === deviceId ? { ...d, state: nextState } : d)),
      );

      socketRef.current?.emit('toggle_device', { deviceId });
    },
    [],
  );

  return { devices, connected, loading, error, toggleDevice };
}
