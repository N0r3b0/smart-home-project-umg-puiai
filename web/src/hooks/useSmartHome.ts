import { useCallback, useEffect, useRef, useState } from 'react';
import { fetchDevices } from '../lib/api';
import { createSocket, type AppSocket } from '../lib/socket';
import { describeActivity, isActuator, isOn } from '../lib/device';
import type { ActivityEntry, Device } from '../types';

const MAX_ACTIVITY = 30;

export interface SmartHomeState {
  devices: Device[];
  connected: boolean;
  loading: boolean;
  error: string | null;
  activity: ActivityEntry[];
  toggleDevice: (device: Device) => void;
}

/**
 * Owns the connection to the backend: initial REST load, the socket.io
 * lifecycle, real-time state updates and the locally-collected activity feed.
 */
export function useSmartHome(): SmartHomeState {
  const [devices, setDevices] = useState<Device[]>([]);
  const [connected, setConnected] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);

  const socketRef = useRef<AppSocket | null>(null);

  const pushActivity = useCallback((device: Device) => {
    const entry: ActivityEntry = {
      id: `${device.id}-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`,
      deviceId: device.id,
      deviceName: device.name,
      message: describeActivity(device),
      state: device.state,
      at: Date.now(),
    };
    setActivity((prev) => [entry, ...prev].slice(0, MAX_ACTIVITY));
  }, []);

  const upsertDevice = useCallback((incoming: Device) => {
    setDevices((prev) => {
      const idx = prev.findIndex((d) => d.id === incoming.id);
      if (idx === -1) {
        return [...prev, incoming];
      }
      const next = [...prev];
      next[idx] = incoming;
      return next;
    });
  }, []);

  // Initial REST load.
  useEffect(() => {
    const controller = new AbortController();
    fetchDevices(controller.signal)
      .then((data) => {
        setDevices(data);
        setError(null);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Nie udało się pobrać urządzeń');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  // Socket.io lifecycle.
  useEffect(() => {
    const socket = createSocket();
    socketRef.current = socket;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.io.on('reconnect_failed', () => setConnected(false));

    socket.on('devices_snapshot', (snapshot) => {
      setDevices(snapshot);
      setLoading(false);
    });

    socket.on('device_status_update', (device) => {
      upsertDevice(device);
      pushActivity(device);
    });

    return () => {
      socket.off();
      socket.disconnect();
      socketRef.current = null;
    };
  }, [upsertDevice, pushActivity]);

  const toggleDevice = useCallback((device: Device) => {
    if (!isActuator(device)) return;

    // Optimistic update for snappy UX; the server broadcast reconciles it.
    const nextState = isOn(device) ? 'OFF' : 'ON';
    upsertDevice({ ...device, state: nextState });

    socketRef.current?.emit(
      'toggle_device',
      { deviceId: device.id },
      (res) => {
        if (res && !res.ok) {
          // Roll back on failure.
          upsertDevice(device);
        }
      },
    );
  }, [upsertDevice]);

  return { devices, connected, loading, error, activity, toggleDevice };
}
