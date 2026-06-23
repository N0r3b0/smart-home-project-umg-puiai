/**
 * Internal application event names used to decouple the MQTT, Devices and
 * WebSocket layers via the Nest EventEmitter. This keeps modules free of
 * circular dependencies: nobody imports the other's service just to notify it.
 */
export const AppEvents = {
  /** A raw, parsed message arrived from the MQTT broker. */
  MQTT_MESSAGE: 'mqtt.message',
  /** A device's persisted state changed and clients should be notified. */
  DEVICE_STATUS_UPDATE: 'device.status.update',
} as const;

/** Payload emitted when a message is received from the MQTT broker. */
export interface MqttMessageEvent {
  /** Full MQTT topic, e.g. "zigbee2mqtt/0x00158d0001". */
  topic: string;
  /** zigbee2mqtt friendly name extracted from the topic (the device address). */
  friendlyName: string;
  /** Parsed JSON payload (zigbee2mqtt publishes JSON objects). */
  payload: Record<string, unknown>;
}
