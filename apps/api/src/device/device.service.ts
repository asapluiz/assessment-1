import { DeviceSensoryAggregateOutput, PaginatedOutput } from '@enocean/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Device, DeviceDocument } from './device.schema';
import { DeviceHistoryQueryDto } from './dto/deviceHistory.dto';
import {
  DeviceSensorAggregateIdParamDto,
  DeviceSensorAggregateQueryDto,
} from './dto/deviceSensorAggregate.dto';

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
  ) {}

  async getDeviceHistory(
    deviceId: string,
    query: DeviceHistoryQueryDto,
  ): Promise<PaginatedOutput<Device[]>> {
    const { page, limit, sensor, from, to } = query;

    const filter: Record<string, any> = { deviceId };

    if (sensor) {
      filter.sensor = sensor;
    }

    if (from || to) {
      filter.ts = {};

      if (from) {
        filter.ts.$gte = from;
      }

      if (to) {
        filter.ts.$lte = to;
      }
    }

    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.deviceModel.find(filter).sort({ ts: -1 }).skip(skip).limit(limit).lean().exec(),
      this.deviceModel.countDocuments(filter).exec(),
    ]);

    return {
      data: items,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
        hasNextPage: page * limit < total,
        hasPrevPage: page > 1,
      },
    };
  }

  async getDeviceSensoryAggregate(
    params: DeviceSensorAggregateIdParamDto,
    query: DeviceSensorAggregateQueryDto,
  ): Promise<DeviceSensoryAggregateOutput[]> {
    const { sensor, deviceId } = params;
    const { from, to, interval } = query;
    const intervalTimeUnit = interval.split('');
    const intervalToseconds =
      parseFloat(intervalTimeUnit[0]) * this.getSeconds(intervalTimeUnit[1]);

    const pipeline = [
      {
        $match: {
          deviceId,
          sensor,
          ts: {
            $gte: from,
            $lte: to,
          },
          value: {
            $type: 'number',
          },
        },
      },
      {
        $group: {
          _id: {
            $subtract: ['$ts', { $mod: ['$ts', intervalToseconds] }],
          },
          min: { $min: '$value' },
          max: { $max: '$value' },
          avg: { $avg: '$value' },
          count: { $sum: 1 },
        },
      },
      {
        $project: {
          _id: 0,
          ts: '$_id',
          min: 1,
          max: 1,
          avg: 1,
          count: 1,
        },
      },
      {
        $sort: { ts: 1 as const },
      },
    ];

    return this.deviceModel.aggregate(pipeline).exec() as unknown as Promise<
      DeviceSensoryAggregateOutput[]
    >;
  }

  private getSeconds(interval: string): number {
    switch (interval) {
      case 'm':
        return 60;
      case 'h':
        return 3600;
      case 'd':
        return 86400;
      default:
        throw new Error(`Unsupported interval: ${interval}`);
    }
  }
}
