import { PaginatedOutput } from '@enocean/common';
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Device, DeviceDocument } from './device.schema';
import { DeviceHistoryQueryDto } from './deviceHistory.dto';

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
}
