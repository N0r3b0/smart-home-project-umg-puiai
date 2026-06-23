import { API_URL } from './config';
import type { ActionLog, Device } from '../types';

/** Fetch the full list of devices from the REST API. */
export async function fetchDevices(signal?: AbortSignal): Promise<Device[]> {
  const res = await fetch(`${API_URL}/devices`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load devices (HTTP ${res.status})`);
  }
  return (await res.json()) as Device[];
}

/** Fetch recent action logs for a single device. */
export async function fetchDeviceLogs(
  deviceId: string,
  signal?: AbortSignal,
): Promise<ActionLog[]> {
  const res = await fetch(`${API_URL}/devices/${deviceId}/logs`, { signal });
  if (!res.ok) {
    throw new Error(`Failed to load logs (HTTP ${res.status})`);
  }
  return (await res.json()) as ActionLog[];
}
