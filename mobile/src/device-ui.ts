import { Palette } from './theme';
import type { Device } from './types';

/** Device types that can be toggled on/off. */
const ACTUATOR_TYPES = new Set(['light', 'outlet', 'switch']);

export function isActuator(device: Device): boolean {
  return ACTUATOR_TYPES.has(device.type);
}

export function isOn(device: Device): boolean {
  return (device.state ?? '').toUpperCase() === 'ON';
}

function isNumericReading(state: string): boolean {
  return /^-?\d+(\.\d+)?$/.test((state ?? '').trim());
}

export type StateTone = 'on' | 'off' | 'alert' | 'neutral' | 'info';

export interface StateInfo {
  label: string;
  tone: StateTone;
}

/** Map any device state to a localized label + tone used for coloring. */
export function describeState(device: Device): StateInfo {
  const raw = (device.state ?? '').trim();
  const state = raw.toUpperCase();

  if (isActuator(device)) {
    return state === 'ON'
      ? { label: 'Włączone', tone: 'on' }
      : { label: 'Wyłączone', tone: 'off' };
  }

  switch (device.type) {
    case 'sensor':
      if (isNumericReading(raw)) return { label: `${raw}°C`, tone: 'info' };
      return state === 'MOTION'
        ? { label: 'Wykryto ruch', tone: 'alert' }
        : { label: 'Bezpiecznie', tone: 'neutral' };

    case 'presence':
      return state === 'MOTION'
        ? { label: 'Wykryto obecność', tone: 'alert' }
        : { label: 'Brak obecności', tone: 'neutral' };

    case 'water_leak':
      return state === 'LEAK'
        ? { label: 'Wykryto zalanie!', tone: 'alert' }
        : { label: 'Sucho', tone: 'neutral' };

    case 'co':
      return state === 'ALARM'
        ? { label: 'Wykryto czad!', tone: 'alert' }
        : { label: 'Powietrze czyste', tone: 'neutral' };

    case 'thermostat':
      return isNumericReading(raw)
        ? { label: `${raw}°C`, tone: 'info' }
        : { label: raw || '—', tone: 'neutral' };

    case 'door':
    case 'window':
      return state === 'OPEN'
        ? { label: 'Otwarte', tone: 'alert' }
        : { label: 'Zamknięte', tone: 'neutral' };

    default:
      return { label: raw || '—', tone: 'neutral' };
  }
}

/** Resolve a tone to a concrete color. */
export function toneColor(tone: StateTone): string {
  switch (tone) {
    case 'on':
      return Palette.on;
    case 'alert':
      return Palette.alert;
    case 'info':
      return Palette.info;
    case 'off':
    case 'neutral':
    default:
      return Palette.textMuted;
  }
}

export interface DeviceVisual {
  /** MaterialCommunityIcons glyph name. */
  icon: string;
  /** Color for the icon, reflecting the current state. */
  color: string;
}

/** Pick an icon + color for a device based on type and current state. */
export function getDeviceVisual(device: Device): DeviceVisual {
  const state = (device.state ?? '').toUpperCase();
  const muted = Palette.textDim;

  switch (device.type) {
    case 'light':
      return isOn(device)
        ? { icon: 'lightbulb-on', color: Palette.on }
        : { icon: 'lightbulb-outline', color: muted };
    case 'outlet':
      return isOn(device)
        ? { icon: 'power-plug', color: Palette.green }
        : { icon: 'power-plug-off', color: muted };
    case 'switch':
      return { icon: 'light-switch', color: isOn(device) ? Palette.green : muted };
    case 'sensor':
    case 'presence':
      return {
        icon: 'motion-sensor',
        color: state === 'MOTION' ? Palette.alert : muted,
      };
    case 'water_leak':
      return state === 'LEAK'
        ? { icon: 'water-alert', color: Palette.alert }
        : { icon: 'water-off', color: muted };
    case 'co':
      return {
        icon: 'molecule-co',
        color: state === 'ALARM' ? Palette.alert : muted,
      };
    case 'thermostat':
      return { icon: 'radiator', color: Palette.info };
    case 'door':
      return state === 'OPEN'
        ? { icon: 'door-open', color: Palette.alert }
        : { icon: 'door-closed', color: muted };
    case 'window':
      return state === 'OPEN'
        ? { icon: 'window-open-variant', color: Palette.alert }
        : { icon: 'window-closed-variant', color: muted };
    default:
      return { icon: 'help-circle', color: muted };
  }
}
