import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { Device } from '@prisma/client';
import { DevicesService } from './devices.service';
import { ToggleDeviceDto } from './dto/toggle-device.dto';

/**
 * REST surface for devices. Mainly useful for the web/mobile clients to load
 * the initial list; real-time updates flow over WebSockets.
 */
@Controller('devices')
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Get()
  findAll(): Promise<Device[]> {
    return this.devicesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string): Promise<Device> {
    return this.devicesService.findOne(id);
  }

  @Get(':id/logs')
  findLogs(@Param('id') id: string) {
    return this.devicesService.findLogs(id);
  }

  @Post('toggle')
  toggle(@Body() dto: ToggleDeviceDto): Promise<Device> {
    return this.devicesService.toggleDevice(dto);
  }
}
