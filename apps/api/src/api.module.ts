import { loadConfig, Logger } from '@enocean/common';
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { DeviceModule } from './device/device.module';
import { HealthController } from './health.controller';

const config = loadConfig();
const mongoUrl = `${config.mongo.uri}/${config.mongo.dbName}`;
@Module({
  controllers: [HealthController],
  imports: [
    MongooseModule.forRoot(mongoUrl, {
      onConnectionCreate: (connection) => {
        const logger = new Logger('mongoDb');

        connection.on('connected', () => {
          logger.info('MongoDB connected successfully');
        });

        connection.on('open', () => {
          logger.info('MongoDB connection is open');
        });

        connection.on('disconnected', () => {
          logger.warn('MongoDB disconnected');
        });

        return connection;
      },
    }),
    DeviceModule,
  ],
})
export class ApiModule {}
