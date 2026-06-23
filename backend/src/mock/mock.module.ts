import { Module } from '@nestjs/common';
import { DevicesModule } from '../devices/devices.module';
import { MockService } from './mock.service';

@Module({
  imports: [DevicesModule],
  providers: [MockService],
})
export class MockModule {}
