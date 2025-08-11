import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, OpenAPIObject, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { UsersService } from './api/users/users.service';
import { ConfigService } from '@nestjs/config';
import { BadRequestException, ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const cfg = app.get(ConfigService);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    exceptionFactory: (errors) => {
      const msgs = errors.flatMap(e => Object.values(e.constraints ?? {}));
      return new BadRequestException(msgs.length ? msgs : 'Dados inválidos');
    },
  }));

  // CORS: aceita múltiplas origins (separadas por vírgula no FRONTEND_URL)
  const rawOrigins = cfg.get<string>('FRONTEND_URL') ?? '';
  const origins = rawOrigins
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins.length ? origins : true,
    credentials: true,
  });

  app.setGlobalPrefix('api');

  // Swagger
  const swaggerCfg: Omit<OpenAPIObject, 'paths'> = new DocumentBuilder()
    .setTitle('Gestão de Atestados')
    .setDescription('API para gestão de atestados médicos (NestJS + Mongo + OMS ICD)')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerCfg);
  SwaggerModule.setup('api/docs', app, document);

  // Seed admin (opcional)
  const seed = cfg.get<string>('SEED_ADMIN') === 'true';
  if (seed) {
    const users = app.get<UsersService>(UsersService);
    const adminEmail = cfg.get<string>('ADMIN_EMAIL') || 'admin@admin.com';
    const adminPass = cfg.get<string>('ADMIN_PASSWORD') || 'admin123';
    await users.ensureAdmin(adminEmail, adminPass);
  }

  const port = parseInt(cfg.get<string>('PORT') || '3000', 10);

  // IMPORTANTE para Docker: escutar em 0.0.0.0
  await app.listen(port, '0.0.0.0');

  console.log(`API rodando: http://localhost:${port}`);
  console.log(`Swagger: http://localhost:${port}/api/docs`);
  if (origins.length) {
    console.log('CORS liberado para:', origins.join(', '));
  }
}
bootstrap();
