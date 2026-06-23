import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { Device } from '@prisma/client';
import { AppEvents, MqttMessageEvent } from '../common/events';
import { MqttService } from '../mqtt/mqtt.service';
import { PrismaService } from '../prisma/prisma.service';
import { ActuatorState, ToggleDeviceDto } from './dto/toggle-device.dto';
import { RegisterDeviceDto } from './dto/register-device.dto';

/** Device types that behave as on/off actuators. */
const ACTUATOR_TYPES = new Set(['light', 'outlet', 'switch']);

/**
 * Core domain logic for devices. It is the single place that mutates device
 * state and it always emits `AppEvents.DEVICE_STATUS_UPDATE` afterwards so the
 * WebSocket gateway can fan the change out to connected clients.
 */
@Injectable()
export class DevicesService {
  private readonly logger = new Logger(DevicesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly mqtt: MqttService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  /** List every device, most recently seen first. */
  findAll(): Promise<Device[]> {
    return this.prisma.device.findMany({ orderBy: { lastSeen: 'desc' } });
  }

  /** Fetch a single device or throw 404. */
  async findOne(id: string): Promise<Device> {
    const device = await this.prisma.device.findUnique({ where: { id } });
    if (!device) {
      throw new NotFoundException(`Device ${id} not found`);
    }
    return device;
  }

  /** Recent action logs for a device. */
  findLogs(deviceId: string, take = 50) {
    return this.prisma.actionLog.findMany({
      where: { deviceId },
      orderBy: { timestamp: 'desc' },
      take,
    });
  }

  /**
   * Idempotently register a device by its IEEE address. Used by the mock/seed
   * service. Returns true when a new device was created.
   */
  async registerDevice(dto: RegisterDeviceDto): Promise<boolean> {
    const existing = await this.prisma.device.findUnique({
      where: { ieeeAddress: dto.ieeeAddress },
    });
    if (existing) {
      return false;
    }

    await this.prisma.device.create({
      data: {
        name: dto.name,
        ieeeAddress: dto.ieeeAddress,
        type: dto.type,
        state: dto.state ?? 'OFF',
        lastSeen: new Date(),
      },
    });
    this.logger.log(`Registered device "${dto.name}" (${dto.ieeeAddress})`);
    return true;
  }

  /**
   * Toggle (or set) an actuator. Persists the new state, sends the command over
   * MQTT, writes an audit log and notifies clients.
   *
   * Triggered by the `toggle_device` WebSocket event.
   */
  async toggleDevice(dto: ToggleDeviceDto): Promise<Device> {
    const device = await this.findOne(dto.deviceId);

    if (!ACTUATOR_TYPES.has(device.type)) {
      this.logger.warn(
        `Device "${device.name}" (${device.type}) is not toggleable`,
      );
      return device;
    }

    const nextState: ActuatorState =
      dto.state ?? (device.state === 'ON' ? 'OFF' : 'ON');

    // 1. Persist the desired state.
    const updated = await this.prisma.device.update({
      where: { id: device.id },
      data: { state: nextState, lastSeen: new Date() },
    });

    // 2. Send the command to the physical/mock device over MQTT.
    await this.mqtt.publishCommand(device.ieeeAddress, { state: nextState });

    // 3. Audit log.
    await this.log(device.id, 'toggle', nextState);

    // 4. Notify all connected clients.
    this.emitStatusUpdate(updated);

    this.logger.log(`Toggled "${device.name}" -> ${nextState}`);
    return updated;
  }

  /**
   * React to state reports coming from the MQTT broker (real devices or mock).
   * Maps the payload to a stored state, persists it and notifies clients.
   */
  @OnEvent(AppEvents.MQTT_MESSAGE)
  async handleMqttMessage(event: MqttMessageEvent): Promise<void> {
    const device = await this.prisma.device.findUnique({
      where: { ieeeAddress: event.friendlyName },
    });

    if (!device) {
      this.logger.debug(
        `Received MQTT message for unknown device "${event.friendlyName}"`,
      );
      return;
    }

    const newState = this.deriveState(device.type, event.payload);
    if (newState === null) {
      return;
    }

    const updated = await this.prisma.device.update({
      where: { id: device.id },
      data: { state: newState, lastSeen: new Date() },
    });

    await this.log(device.id, 'mqtt_report', newState);
    this.emitStatusUpdate(updated);
  }

  /**
   * Translate a zigbee2mqtt payload into the stored `state` string. The mapping
   * is keyed on common zigbee2mqtt attribute names so it works for every sensor
   * family (motion, presence, leak, CO, contact, thermostat, ...).
   */
  private deriveState(
    type: string,
    payload: Record<string, unknown>,
  ): string | null {
    if (ACTUATOR_TYPES.has(type)) {
      const state = payload.state;
      return typeof state === 'string' ? state.toUpperCase() : null;
    }

    // Binary sensors, mapped to canonical states the clients localize.
    if (typeof payload.occupancy === 'boolean') {
      return payload.occupancy ? 'MOTION' : 'CLEAR';
    }
    if (typeof payload.presence === 'boolean') {
      return payload.presence ? 'MOTION' : 'CLEAR';
    }
    if (typeof payload.water_leak === 'boolean') {
      return payload.water_leak ? 'LEAK' : 'DRY';
    }
    if (typeof payload.carbon_monoxide === 'boolean') {
      return payload.carbon_monoxide ? 'ALARM' : 'CLEAR';
    }
    if (typeof payload.smoke === 'boolean') {
      return payload.smoke ? 'ALARM' : 'CLEAR';
    }
    // zigbee2mqtt convention: contact === true means the door/window is CLOSED.
    if (typeof payload.contact === 'boolean') {
      return payload.contact ? 'CLOSED' : 'OPEN';
    }

    // Analog readings.
    if (typeof payload.temperature === 'number') {
      return `${payload.temperature}`;
    }
    if (typeof payload.local_temperature === 'number') {
      return `${payload.local_temperature}`;
    }
    if (typeof payload.state === 'string') {
      return payload.state.toUpperCase();
    }
    return null;
  }

  /** Persist an audit log entry. */
  private log(deviceId: string, action: string, value: string) {
    return this.prisma.actionLog.create({
      data: { deviceId, action, value },
    });
  }

  /** Emit the internal event the WebSocket gateway listens for. */
  emitStatusUpdate(device: Device): void {
    this.eventEmitter.emit(AppEvents.DEVICE_STATUS_UPDATE, device);
  }
}
