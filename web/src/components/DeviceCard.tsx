import {
  Activity,
  DoorClosed,
  DoorOpen,
  Droplets,
  Lightbulb,
  Plug,
  Radiation,
  RadioTower,
  Thermometer,
  ToggleLeft,
  type LucideIcon,
} from 'lucide-react';
import type { Device } from '../types';
import {
  describeState,
  isActuator,
  isNumericReading,
  isOn,
} from '../lib/device';
import { ToggleSwitch } from './ToggleSwitch';

interface DeviceCardProps {
  device: Device;
  onToggle: (device: Device) => void;
}

interface Visual {
  Icon: LucideIcon;
  iconWrap: string;
}

function getVisual(device: Device): Visual {
  const s = device.state?.toUpperCase();
  const muted = 'bg-slate-700/50 text-slate-400 ring-slate-600/50';

  switch (device.type) {
    case 'light':
      return {
        Icon: Lightbulb,
        iconWrap: isOn(device)
          ? 'bg-amber-400/15 text-amber-300 ring-amber-400/40 shadow-[0_0_20px_-2px] shadow-amber-400/40'
          : muted,
      };
    case 'outlet':
    case 'switch':
      return {
        Icon: Plug,
        iconWrap: isOn(device)
          ? 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/40'
          : muted,
      };
    case 'sensor':
    case 'presence':
      return {
        Icon: Activity,
        iconWrap:
          s === 'MOTION'
            ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
            : muted,
      };
    case 'water_leak':
      return {
        Icon: Droplets,
        iconWrap:
          s === 'LEAK'
            ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
            : 'bg-sky-400/10 text-sky-300/80 ring-sky-400/30',
      };
    case 'co':
      return {
        Icon: Radiation,
        iconWrap:
          s === 'ALARM'
            ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
            : muted,
      };
    case 'thermostat':
      return {
        Icon: Thermometer,
        iconWrap: 'bg-sky-400/15 text-sky-300 ring-sky-400/40',
      };
    case 'door':
      return {
        Icon: s === 'OPEN' ? DoorOpen : DoorClosed,
        iconWrap:
          s === 'OPEN'
            ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
            : muted,
      };
    case 'window':
      return {
        Icon: RadioTower,
        iconWrap:
          s === 'OPEN'
            ? 'bg-rose-500/15 text-rose-400 ring-rose-500/40'
            : muted,
      };
    default:
      return { Icon: ToggleLeft, iconWrap: muted };
  }
}

function StateText({ device }: { device: Device }) {
  if (device.type === 'thermostat' || isNumericReading(device.state)) {
    if (isNumericReading(device.state)) {
      return (
        <p className="text-2xl font-semibold text-sky-300">
          {device.state}
          <span className="ml-0.5 text-sm text-slate-400">°C</span>
        </p>
      );
    }
  }

  const alert = ['MOTION', 'LEAK', 'ALARM', 'OPEN'].includes(
    device.state?.toUpperCase(),
  );
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${
        alert
          ? 'bg-rose-500/10 text-rose-400 ring-rose-500/30'
          : 'bg-slate-700/40 text-slate-300 ring-slate-600/40'
      }`}
    >
      {alert && (
        <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-rose-400" />
      )}
      {describeState(device)}
    </span>
  );
}

/** A single device tile, optimized for thumb interaction on phones. */
export function DeviceCard({ device, onToggle }: DeviceCardProps) {
  const { Icon, iconWrap } = getVisual(device);
  const actuator = isActuator(device);
  const on = isOn(device);

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-700/60 bg-slate-800 p-4 shadow-lg transition-colors hover:border-slate-600">
      <div className="flex items-start justify-between gap-2">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 transition-all duration-300 ${iconWrap}`}
        >
          <Icon className="h-6 w-6" />
        </div>
      </div>

      <div className="min-h-[2.75rem]">
        <h3 className="truncate font-semibold leading-tight text-white">
          {device.name}
        </h3>
        <p className="mt-0.5 truncate text-xs text-slate-400">{device.type}</p>
      </div>

      {actuator ? (
        <button
          type="button"
          onClick={() => onToggle(device)}
          aria-pressed={on}
          aria-label={`Przełącz ${device.name}`}
          className={`flex h-12 w-full items-center justify-between rounded-xl px-3 text-sm font-semibold transition-colors active:scale-[0.98] ${
            on
              ? 'bg-amber-400/10 text-amber-300 ring-1 ring-amber-400/30'
              : 'bg-slate-700/40 text-slate-300 ring-1 ring-slate-600/40'
          }`}
        >
          <span>{on ? 'ON' : 'OFF'}</span>
          <ToggleSwitch on={on} />
        </button>
      ) : (
        <div className="flex h-12 items-center">
          <StateText device={device} />
        </div>
      )}
    </div>
  );
}
