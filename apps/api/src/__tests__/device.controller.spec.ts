import { PaginatedOutput } from '@enocean/common';
import { Test, TestingModule } from '@nestjs/testing';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';

import { DeviceController } from '../device/device.controller';
import { Device } from '../device/device.schema';
import { DeviceService } from '../device/device.service';
import { DeviceHistoryIdParamDto, DeviceHistoryQueryDto } from '../device/dto/deviceHistory.dto';

const DB_HISTORY: PaginatedOutput<Device[]> = {
  data: [
    {
      deviceId: 'device-123',
      ts: 1711000000,
      sensor: 'temperature',
      value: 23.5,
      ingestedAt: new Date('2026-03-28T10:00:00.000Z'),
    },
    {
      deviceId: 'device-123',
      ts: 1711000060,
      sensor: 'humidity',
      value: 60,
      ingestedAt: new Date('2026-03-28T10:01:00.000Z'),
    },
  ],

  pagination: {
    total: 2,
    page: 1,
    limit: 50,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  },
};

describe('DeviceController', () => {
  let controller: DeviceController;
  let service: jest.Mocked<DeviceService>;

  const mockDeviceService = {
    getDeviceHistory: jest.fn(),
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

  it('should return device history for the given deviceId', async () => {
    const deviceId = 'device-123';
    const controllerHistory = {
      data: DB_HISTORY.data,
      total: 2,
      page: 1,
      limit: 50,
    };

    service.getDeviceHistory.mockResolvedValue(DB_HISTORY);

    const result = await controller.getDeviceHistory(
      { deviceId } as DeviceHistoryIdParamDto,
      {} as DeviceHistoryQueryDto,
    );

    expect(service.getDeviceHistory).toHaveBeenCalledTimes(1);
    expect(result).toEqual(controllerHistory);
  });

  it('should fail validation when deviceId param is missing', async () => {
    const invalidParams = plainToInstance(DeviceHistoryIdParamDto, {});

    const errors = await validate(invalidParams);

    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('deviceId');
    expect(service.getDeviceHistory).not.toHaveBeenCalled();
  });

  it('should fail validation when query params are invalid types', async () => {
    const invalidQuery = plainToInstance(DeviceHistoryQueryDto, {
      from: 't',
      to: 't',
      limit: 't',
      page: 't',
      sensor: 22,
    });

    const errors = await validate(invalidQuery);

    expect(errors.length).toBe(5);
    expect(service.getDeviceHistory).not.toHaveBeenCalled();
  });
});
