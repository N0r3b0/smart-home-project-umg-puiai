import { Global, Module } from '@nestjs/common';
import { MqttService } from './mqtt.service';

/**
 * Global so both the Devices and Mock layers can publish without re-importing.
 */
@Global()
@Module({
  providers: [MqttService],
  exports: [MqttService],
})
export class MqttModule {}
