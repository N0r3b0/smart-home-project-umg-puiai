import type { Device } from '../types';

/** Device types that can be toggled on/off. */
const ACTUATOR_TYPES = new Set(['light', 'outlet', 'switch']);

export function isActuator(device: Device): boolean {
  return ACTUATOR_TYPES.has(device.type);
}

export function isOn(device: Device): boolean {
  return device.state?.toUpperCase() === 'ON';
}

/** True when the device state is a plain numeric reading (e.g. temperature). */
export function isNumericReading(state: string): boolean {
  return /^-?\d+(\.\d+)?$/.test(state.trim());
}

/** Human-friendly, localized label for any device state. */
export function describeState(device: Device): string {
  const state = device.state?.trim() ?? '';
  switch (state.toUpperCase()) {
    case 'ON':
      return 'Włączone';
    case 'OFF':
      return 'Wyłączone';
    case 'MOTION':
      return 'Wykryto ruch';
    case 'CLEAR':
      return 'Brak ruchu';
    default:
      return isNumericReading(state) ? `${state} °C` : state || '—';
  }
}

/** Short message used in the activity feed. */
export function describeActivity(device: Device): string {
  if (isActuator(device)) {
    return isOn(device) ? 'włączono' : 'wyłączono';
  }
  return describeState(device).toLowerCase();
}
