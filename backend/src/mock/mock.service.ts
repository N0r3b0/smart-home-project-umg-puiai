import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { MqttService } from '../mqtt/mqtt.service';
import { DevicesService } from '../devices/devices.service';
import { RegisterDeviceDto } from '../devices/dto/register-device.dto';

/** The devices we seed on startup (idempotent: existing ones are skipped). */
const SEED_DEVICES: RegisterDeviceDto[] = [
  // Actuators.
  { name: 'Żarówka Salon', ieeeAddress: '0x00158d0001a1b1', type: 'light', state: 'OFF' },
  { name: 'Gniazdko Kuchnia', ieeeAddress: '0x00158d0002c2d2', type: 'outlet', state: 'OFF' },
  { name: 'Włącznik Korytarz', ieeeAddress: '0x00158d000a0a0a', type: 'switch', state: 'OFF' },
  // Sensors.
  { name: 'Czujnik Ruchu', ieeeAddress: '0x00158d0003e3f3', type: 'sensor', state: 'CLEAR' },
  { name: 'Mikrofalowy Czujnik Obecności', ieeeAddress: '0x00158d000b1b1b', type: 'presence', state: 'CLEAR' },
  { name: 'Czujnik Zalania Łazienka', ieeeAddress: '0x00158d0004f4f4', type: 'water_leak', state: 'DRY' },
  { name: 'Czujnik Czadu Kotłownia', ieeeAddress: '0x00158d0005a5a5', type: 'co', state: 'CLEAR' },
  { name: 'Głowica Termostatyczna Salon', ieeeAddress: '0x00158d0006b6b6', type: 'thermostat', state: '21.0' },
  { name: 'Kontaktron Drzwiowy', ieeeAddress: '0x00158d0007c7c7', type: 'door', state: 'CLOSED' },
  { name: 'Kontaktron Okienny', ieeeAddress: '0x00158d0008d8d8', type: 'window', state: 'CLOSED' },
];

/** A sensor we periodically generate fake reports for. */
interface SimulationTarget {
  address: string;
  build: () => Record<string, unknown>;
}

/**
 * Stand-in for real Zigbee hardware while we have none.
 *
 *  - On startup, idempotently registers the seed devices.
 *  - Every 10s, publishes a simulated report for a random sensor to MQTT. The
 *    backend's own MQTT subscription picks it up exactly like a real device
 *    report, exercising the whole pipeline (MQTT -> DB -> WebSocket).
 */
@Injectable()
export class MockService implements OnModuleInit {
  private readonly logger = new Logger(MockService.name);

  /** Sensors that produce live, random reports. Alarm states are kept rare. */
  private readonly simulations: SimulationTarget[] = [
    { address: '0x00158d0003e3f3', build: () => ({ occupancy: Math.random() < 0.5 }) },
    { address: '0x00158d000b1b1b', build: () => ({ presence: Math.random() < 0.5 }) },
    { address: '0x00158d0006b6b6', build: () => ({ temperature: this.randomTemperature() }) },
    { address: '0x00158d0007c7c7', build: () => ({ contact: Math.random() < 0.5 }) },
    { address: '0x00158d0008d8d8', build: () => ({ contact: Math.random() < 0.5 }) },
    { address: '0x00158d0004f4f4', build: () => ({ water_leak: Math.random() < 0.1 }) },
    { address: '0x00158d0005a5a5', build: () => ({ carbon_monoxide: Math.random() < 0.1 }) },
  ];

  constructor(
    private readonly devicesService: DevicesService,
    private readonly mqtt: MqttService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedDevices();
  }

  /** Register any seed devices that don't exist yet. */
  private async seedDevices(): Promise<void> {
    let created = 0;
    for (const device of SEED_DEVICES) {
      if (await this.devicesService.registerDevice(device)) {
        created += 1;
      }
    }
    this.logger.log(
      created > 0
        ? `Seeded ${created} new mock device(s)`
        : 'All mock devices already present; nothing to seed',
    );
  }

  /**
   * Emit a simulated sensor reading every 10 seconds for a randomly chosen
   * sensor, so clients see continuous activity across many devices.
   */
  @Interval(10_000)
  async simulateSensorActivity(): Promise<void> {
    const target =
      this.simulations[Math.floor(Math.random() * this.simulations.length)];
    const payload = target.build();

    this.logger.debug(
      `Simulating report for ${target.address}: ${JSON.stringify(payload)}`,
    );

    // Publish as the device would; the backend's MQTT subscription handles it.
    await this.mqtt.publishState(target.address, payload);
  }

  /** Random temperature between 18.0 and 26.0 °C, one decimal place. */
  private randomTemperature(): number {
    return Math.round((18 + Math.random() * 8) * 10) / 10;
  }
}
