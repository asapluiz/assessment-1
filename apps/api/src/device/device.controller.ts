import { Controller, Get } from '@nestjs/common';

import { DeviceService } from './device.service';

@Controller()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}
  @Get('device')
  async getDevice() {
    const devices = await this.deviceService.findAll();
    console.log(devices);
    return devices;
  }
}
