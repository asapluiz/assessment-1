import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';

import { ApiModule } from '../../api.module';

describe('DeviceController (e2e)', () => {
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

  it('GET /devices/:deviceId/history should return 200', async () => {
    const deviceId = 'device-latest-test';

    await request(app.getHttpServer())
      .get(`/devices/${deviceId}/history?from=1&to=2&limit=2&page=1&sensor=temperature`)
      .expect(200);
  });

  it('GET /devices/:deviceId/history should reject invalid limit', async () => {
    const deviceId = 'device-latest-test';

    await request(app.getHttpServer())
      .get(`/devices/${deviceId}/history?page=1&limit=500`)
      .expect(400);
  });

  it('GET /devices/:deviceId/history should reject invalid "page, limit, from,to, sensor"  type', async () => {
    const deviceId = 'device-latest-test';

    await request(app.getHttpServer())
      .get(
        `/devices/${deviceId}/history?from=wrongValue&to=wrongValue&limit=wrongValue&page=wrongValue&sensor=111`,
      )
      .expect(400);
  });
});
