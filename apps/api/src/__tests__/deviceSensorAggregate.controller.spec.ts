import { DeviceSensoryAggregateOutput } from '@enocean/common';
import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { DeviceController } from '../device/device.controller';
import { DeviceService } from '../device/device.service';
import {
  DeviceSensorAggregateIdParamDto,
  DeviceSensorAggregateQueryDto,
} from '../device/dto/deviceSensorAggregate.dto';

const DEVICE_SENSORY_AGG: DeviceSensoryAggregateOutput[] = [
  {
    ts: 1000,
    min: 4,
    max: 10,
    avg: 22,
    count: 3,
  },

  {
    ts: 3000,
    min: 2,
    max: 5,
    avg: 2.5,
    count: 8,
  },
];

describe('DeviceController SensoryAggregate', () => {
  let controller: DeviceController;
  let service: jest.Mocked<DeviceService>;

  const mockDeviceService = {
    getDeviceSensoryAggregate: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DeviceController],
      providers: [
        {
          provide: DeviceService,
          useValue: mockDeviceService,
        },
      ],
    }).compile();

    controller = module.get<DeviceController>(DeviceController);
    service = module.get(DeviceService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return device sensory agregate for the given deviceId and sensor', async () => {
    const deviceId = 'device-123';
    const sensor = 'temperature';
    const interval = '1m';
    const from = 1000;
    const to = 2000;

    service.getDeviceSensoryAggregate.mockResolvedValue(DEVICE_SENSORY_AGG);

    const result = await controller.getDeviceSensorAggregate(
      { deviceId, sensor } as DeviceSensorAggregateIdParamDto,
      { interval, from, to } as DeviceSensorAggregateQueryDto,
    );

    expect(service.getDeviceSensoryAggregate).toHaveBeenCalledTimes(1);
    expect(result).toEqual(DEVICE_SENSORY_AGG);
  });

  it('should fail validation when deviceId param is missing', async () => {
    const randomString = 'test';
    const invalidParams = plainToInstance(DeviceSensorAggregateIdParamDto, {});

    const invalidQueries = plainToInstance(DeviceSensorAggregateQueryDto, {
      to: randomString,
      from: randomString,
      interval: '1',
    });

    const validQueries = plainToInstance(DeviceSensorAggregateQueryDto, {
      to: 100,
      from: 1000,
      interval: '1m',
    });

    const paramErrors = await validate(invalidParams);
    const queryErrors = await validate(invalidQueries);
    const queryWithoutErrors = await validate(validQueries);

    expect(paramErrors.length).toBe(2);
    expect(paramErrors[0].property).toBe('deviceId');
    expect(paramErrors[1].property).toBe('sensor');

    expect(queryErrors.length).toBe(3);
    expect(queryWithoutErrors.length).toBe(0);
  });
});
