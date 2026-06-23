import { Logger, UsePipes, ValidationPipe } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Device } from '@prisma/client';
import { Server, Socket } from 'socket.io';
import { AppEvents } from '../common/events';
import { DevicesService } from '../devices/devices.service';
import { ToggleDeviceDto } from '../devices/dto/toggle-device.dto';

/**
 * Real-time bridge to the web/mobile clients.
 *
 *  - Inbound: clients emit `toggle_device` to control an actuator.
 *  - Outbound: every persisted state change is pushed as `device_status_update`.
 *
 * The gateway never talks to MQTT or the DB directly; it delegates to
 * DevicesService and listens for the internal DEVICE_STATUS_UPDATE event.
 */
@WebSocketGateway({
  cors: { origin: '*' },
})
@UsePipes(
  new ValidationPipe({ transform: true, whitelist: true, forbidNonWhitelisted: true }),
)
export class EventsGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly logger = new Logger(EventsGateway.name);

  @WebSocketServer()
  server!: Server;

  constructor(private readonly devicesService: DevicesService) {}

  async handleConnection(client: Socket): Promise<void> {
    this.logger.log(`Client connected: ${client.id}`);
    // Send the current snapshot so a freshly connected client is in sync.
    const devices = await this.devicesService.findAll();
    client.emit('devices_snapshot', devices);
  }

  handleDisconnect(client: Socket): void {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  /** Control an actuator from a client. */
  @SubscribeMessage('toggle_device')
  async onToggleDevice(
    @MessageBody() dto: ToggleDeviceDto,
    @ConnectedSocket() client: Socket,
  ): Promise<{ ok: boolean; device?: Device; error?: string }> {
    this.logger.log(
      `toggle_device from ${client.id}: ${JSON.stringify(dto)}`,
    );
    try {
      const device = await this.devicesService.toggleDevice(dto);
      return { ok: true, device };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      return { ok: false, error: message };
    }
  }

  /**
   * Fan a persisted state change out to every connected client. Driven by the
   * internal event so it fires for both client-initiated toggles and inbound
   * MQTT reports.
   */
  @OnEvent(AppEvents.DEVICE_STATUS_UPDATE)
  broadcastStatusUpdate(device: Device): void {
    this.server.emit('device_status_update', device);
  }
}
