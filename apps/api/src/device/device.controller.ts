import { DeviceHistoryOutput, DeviceSensoryAggregateOutput } from '@enocean/common';
import { Controller, Get, Param, Query } from '@nestjs/common';

import { DeviceService } from './device.service';
import { DeviceHistoryIdParamDto, DeviceHistoryQueryDto } from './dto/deviceHistory.dto';
import {
  DeviceSensorAggregateIdParamDto,
  DeviceSensorAggregateQueryDto,
} from './dto/deviceSensorAggregate.dto';

@Controller('devices')
export class DeviceController {
  constructor(private readonly devicesService: DeviceService) {}

  @Get(':deviceId/history')
  async getDeviceHistory(
    @Param() params: DeviceHistoryIdParamDto,
    @Query() query: DeviceHistoryQueryDto,
  ): Promise<DeviceHistoryOutput> {
    const deviceHistory = await this.devicesService.getDeviceHistory(params.deviceId, query);
    const { total, page, limit } = deviceHistory.pagination;

    return {
      data: deviceHistory.data,
      total,
      page,
      limit,
    };
  }

  @Get('/:deviceId/sensors/:sensor/aggregate')
  async getDeviceSensorAggregate(
    @Param() params: DeviceSensorAggregateIdParamDto,
    @Query() query: DeviceSensorAggregateQueryDto,
  ): Promise<DeviceSensoryAggregateOutput[]> {
    return await this.devicesService.getDeviceSensoryAggregate(params, query);
  }
}
