import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';

import { Device, DeviceDocument } from './device.schema';

@Injectable()
export class DeviceService {
  constructor(
    @InjectModel(Device.name)
    private readonly deviceModel: Model<DeviceDocument>,
  ) {}

  async findAll(): Promise<Device[]> {
    return this.deviceModel.find().sort({ createdAt: -1 }).exec();
  }

  async findById(id: string): Promise<Device> {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Device not found');
    }

    const user = await this.deviceModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException('Device not found');
    }

    return user;
  }
}
