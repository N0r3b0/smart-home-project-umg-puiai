/** Device categories understood by the dashboard. */
export type DeviceType = 'light' | 'outlet' | 'switch' | 'sensor' | string;

/** A smart-home device as returned by the backend REST/WebSocket API. */
export interface Device {
  id: string;
  name: string;
  ieeeAddress: string;
  type: DeviceType;
  /** Actuators: 'ON' | 'OFF'. Sensors: 'MOTION' | 'CLEAR' or a numeric reading. */
  state: string;
  lastSeen: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Audit-log entry as stored by the backend. */
export interface ActionLog {
  id: string;
  deviceId: string;
  action: string;
  value: string;
  timestamp: string;
}

/** Locally-collected activity entry shown in the "Ostatnie aktywności" feed. */
export interface ActivityEntry {
  id: string;
  deviceId: string;
  deviceName: string;
  message: string;
  state: string;
  at: number;
}

/** Payload sent to the backend to toggle an actuator. */
export interface ToggleDevicePayload {
  deviceId: string;
  state?: 'ON' | 'OFF';
}

/** Server -> client events. */
export interface ServerToClientEvents {
  devices_snapshot: (devices: Device[]) => void;
  device_status_update: (device: Device) => void;
}

/** Client -> server events. */
export interface ClientToServerEvents {
  toggle_device: (
    payload: ToggleDevicePayload,
    ack?: (response: { ok: boolean; device?: Device; error?: string }) => void,
  ) => void;
}
