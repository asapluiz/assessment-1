import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { ApiModule } from '../../api.module';

describe('DeviceController (integration)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [ApiModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /devices/:deviceId//sensors/:sensor/aggregate should return 200 for 1000 to 3000 range, 5m interval', async () => {
    const deviceId = 'device-latest-test';
    const sensor = 'temperature';

    const response = await request(app.getHttpServer())
      .get(`/devices/${deviceId}/sensors/${sensor}/aggregate?from=1000&to=3000&interval=5m`)
      .expect(200);

    expect(response.body).toEqual(
      expect.arrayContaining(
        EXPECTED_5_MIN_1000_TO_3000_INTERVAL_DATA.map((bucket) => expect.objectContaining(bucket)),
      ),
    );
    expect(response.body).toHaveLength(EXPECTED_5_MIN_1000_TO_3000_INTERVAL_DATA.length);
  });

  it('GET /devices/:deviceId//sensors/:sensor/aggregate should return 200 for 1000 to 1500 range, 5m interval', async () => {
    const deviceId = 'device-latest-test';
    const sensor = 'temperature';

    const response = await request(app.getHttpServer())
      .get(`/devices/${deviceId}/sensors/${sensor}/aggregate?from=1000&to=1500&interval=5m`)
      .expect(200);

    expect(response.body).toEqual(
      expect.arrayContaining(
        EXPECTED_5_MIN_1000_TO_1500_INTERVAL.map((bucket) => expect.objectContaining(bucket)),
      ),
    );
    expect(response.body).toHaveLength(EXPECTED_5_MIN_1000_TO_1500_INTERVAL.length);
  });
});

const EXPECTED_5_MIN_1000_TO_3000_INTERVAL_DATA = [
  {
    ts: 2700,
    min: 37,
    max: 39,
    avg: 38,
    count: 3,
  },

  {
    ts: 1200,
    min: 22,
    max: 24,
    avg: 23,
    count: 3,
  },

  {
    ts: 2400,
    min: 34,
    max: 36,
    avg: 35,
    count: 3,
  },
  {
    ts: 2100,
    min: 31,
    max: 33,
    avg: 32,
    count: 3,
  },

  {
    ts: 1800,
    min: 28,
    max: 30,
    avg: 29,
    count: 3,
  },

  {
    ts: 1500,
    min: 25,
    max: 27,
    avg: 26,
    count: 3,
  },

  {
    min: 20,
    max: 21,
    avg: 20.5,
    count: 2,
    ts: 900,
  },
];

const EXPECTED_5_MIN_1000_TO_1500_INTERVAL = [
  {
    min: 25,
    max: 25,
    avg: 25,
    count: 1,
    ts: 1500,
  },

  {
    min: 22,
    max: 24,
    avg: 23,
    count: 3,
    ts: 1200,
  },

  {
    min: 20,
    max: 21,
    avg: 20.5,
    count: 2,
    ts: 900,
  },
];
