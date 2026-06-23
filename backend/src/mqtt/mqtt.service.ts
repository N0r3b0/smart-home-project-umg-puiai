import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from '@nestjs/event-emitter';
import * as mqtt from 'mqtt';
import { AppEvents, MqttMessageEvent } from '../common/events';

/**
 * Owns the single MQTT connection to the broker.
 *
 *  - Subscribes to `<baseTopic>/+` to receive device *state* reports
 *    (zigbee2mqtt publishes the current state to `zigbee2mqtt/<friendlyName>`).
 *  - Re-publishes parsed messages as internal `AppEvents.MQTT_MESSAGE` events
 *    so the Devices layer can react without depending on this service's internals.
 *  - Exposes `publishCommand()` to send commands to a device
 *    (`zigbee2mqtt/<friendlyName>/set`).
 */
@Injectable()
export class MqttService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MqttService.name);
  private client?: mqtt.MqttClient;

  private readonly brokerUrl: string;
  private readonly baseTopic: string;

  constructor(
    private readonly config: ConfigService,
    private readonly eventEmitter: EventEmitter2,
  ) {
    this.brokerUrl = this.config.get<string>('MQTT_URL', 'mqtt://localhost:1883');
    this.baseTopic = this.config.get<string>('MQTT_BASE_TOPIC', 'zigbee2mqtt');
  }

  onModuleInit(): void {
    this.connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.client?.endAsync();
    this.logger.log('MQTT client disconnected');
  }

  /** Establish the connection and register all listeners. */
  private connect(): void {
    this.logger.log(`Connecting to MQTT broker at ${this.brokerUrl}`);

    this.client = mqtt.connect(this.brokerUrl, {
      reconnectPeriod: 2000,
      connectTimeout: 10_000,
      clientId: `smart-home-backend-${Math.random().toString(16).slice(2, 10)}`,
    });

    // Subscribe to single-level state topics only (e.g. zigbee2mqtt/<device>),
    // which excludes command topics like zigbee2mqtt/<device>/set that we publish.
    const stateTopic = `${this.baseTopic}/+`;

    this.client.on('connect', () => {
      this.logger.log('Connected to MQTT broker');
      this.client?.subscribe(stateTopic, { qos: 0 }, (err) => {
        if (err) {
          this.logger.error(`Failed to subscribe to ${stateTopic}`, err.stack);
          return;
        }
        this.logger.log(`Subscribed to ${stateTopic}`);
      });
    });

    this.client.on('message', (topic, payload) =>
      this.handleMessage(topic, payload),
    );

    this.client.on('reconnect', () =>
      this.logger.warn('Reconnecting to MQTT broker...'),
    );
    this.client.on('error', (err) =>
      this.logger.error(`MQTT client error: ${err.message}`, err.stack),
    );
    this.client.on('close', () => this.logger.warn('MQTT connection closed'));
  }

  /** Parse an incoming MQTT message and broadcast it as an internal event. */
  private handleMessage(topic: string, raw: Buffer): void {
    const friendlyName = this.extractFriendlyName(topic);
    if (!friendlyName) {
      return;
    }

    const payload = this.safeParse(raw.toString());
    if (!payload) {
      this.logger.warn(`Ignoring non-JSON MQTT message on ${topic}`);
      return;
    }

    const event: MqttMessageEvent = { topic, friendlyName, payload };
    this.eventEmitter.emit(AppEvents.MQTT_MESSAGE, event);
  }

  /**
   * Publish a command to a device.
   * zigbee2mqtt expects commands on `<baseTopic>/<friendlyName>/set`.
   */
  async publishCommand(
    friendlyName: string,
    command: Record<string, unknown>,
  ): Promise<void> {
    if (!this.client?.connected) {
      this.logger.warn(
        `Cannot publish command to ${friendlyName}: MQTT not connected`,
      );
      return;
    }

    const topic = `${this.baseTopic}/${friendlyName}/set`;
    await this.client.publishAsync(topic, JSON.stringify(command), { qos: 0 });
    this.logger.debug(`Published to ${topic}: ${JSON.stringify(command)}`);
  }

  /**
   * Publish a state report on behalf of a device. Used by the mock service to
   * emulate devices reporting their state to the broker.
   */
  async publishState(
    friendlyName: string,
    state: Record<string, unknown>,
  ): Promise<void> {
    if (!this.client?.connected) {
      this.logger.warn(
        `Cannot publish state for ${friendlyName}: MQTT not connected`,
      );
      return;
    }

    const topic = `${this.baseTopic}/${friendlyName}`;
    await this.client.publishAsync(topic, JSON.stringify(state), { qos: 0 });
  }

  /** Return the device friendly name for a state topic, or null for command topics. */
  private extractFriendlyName(topic: string): string | null {
    const prefix = `${this.baseTopic}/`;
    if (!topic.startsWith(prefix)) {
      return null;
    }

    const rest = topic.slice(prefix.length);
    // Ignore command topics and any zigbee2mqtt control topics (contain a "/").
    if (!rest || rest.includes('/')) {
      return null;
    }
    return rest;
  }

  private safeParse(value: string): Record<string, unknown> | null {
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === 'object') {
        return parsed as Record<string, unknown>;
      }
      return null;
    } catch {
      return null;
    }
  }
}
