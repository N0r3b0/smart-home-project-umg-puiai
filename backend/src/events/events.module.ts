import { Module } from '@nestjs/common';
import { DevicesModule } from '../devices/devices.module';
import { EventsGateway } from './events.gateway';

@Module({
  imports: [DevicesModule],
  providers: [EventsGateway],
})
export class EventsModule {}
