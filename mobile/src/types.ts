/** A smart-home device as returned by the backend REST / WebSocket API. */
export interface Device {
  id: string;
  name: string;
  ieeeAddress: string;
  /** 'light' | 'outlet' | 'switch' | 'sensor' | 'presence' | 'water_leak' | 'co' | 'thermostat' | 'door' | 'window' | ... */
  type: string;
  /** Actuators: 'ON' | 'OFF'. Sensors: canonical state or a numeric reading. */
  state: string;
  lastSeen: string;
  createdAt?: string;
  updatedAt?: string;
}

/** Payload for the `toggle_device` socket event. */
export interface ToggleDevicePayload {
  deviceId: string;
  state?: 'ON' | 'OFF';
}
