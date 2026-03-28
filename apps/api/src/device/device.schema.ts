import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type DeviceDocument = HydratedDocument<Device>;

@Schema({ collection: 'devices.history' })
export class Device {
  @Prop({ required: true })
  deviceId!: string;

  @Prop({ required: true })
  ts!: number;

  @Prop({ required: true })
  sensor!: string;

  @Prop({ required: true })
  value!: number;

  @Prop({ required: true })
  injestedAt!: Date;
}

export const DeviceSchema = SchemaFactory.createForClass(Device);
