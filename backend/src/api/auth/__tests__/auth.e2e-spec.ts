import { INestApplication, ValidationPipe, BadRequestException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../../app.module';
import { UsersService } from '../../users/users.service';
import { startMongo, stopMongo } from '../../../test-utils/mongo-memory';

describe('Auth E2E (módulo)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    await startMongo();
    process.env.JWT_SECRET = 'test_secret';

    const mod = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = mod.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        const msgs = errors.flatMap(e => Object.values(e.constraints ?? {}));
        return new BadRequestException(msgs.length ? msgs : 'Dados inválidos');
      },
    }));
    app.setGlobalPrefix('api');
    await app.init();

    const users = app.get(UsersService);
    await users.ensureAdmin('admin@admin.com', 'admin123');
  });

  afterAll(async () => {
    await app.close();
    await stopMongo();
  });

  it('register + login + me', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/register')
      .send({ email: 'joao@empresa.com', password: 'senha123' })
      .expect(201);

    const login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: 'admin@admin.com', password: 'admin123' })
      .expect(201);

    const token = login.body.access_token;

    const me = await request(app.getHttpServer())
      .get('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(me.body.email).toBe('admin@admin.com');
  });
});
