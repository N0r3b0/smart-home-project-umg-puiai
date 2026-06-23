import { IsIn, IsOptional, IsString, IsNotEmpty } from 'class-validator';

/** Allowed actuator states. */
export type ActuatorState = 'ON' | 'OFF';

/**
 * Payload for the `toggle_device` WebSocket event sent by web/mobile clients.
 * `state` is optional: when omitted the backend simply flips the current state.
 */
export class ToggleDeviceDto {
  @IsString()
  @IsNotEmpty()
  deviceId!: string;

  @IsOptional()
  @IsIn(['ON', 'OFF'])
  state?: ActuatorState;
}
