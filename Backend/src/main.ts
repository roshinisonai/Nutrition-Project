import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import compression from 'compression';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/response/response.interceptor';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

function isLocalViteOrigin(origin?: string): boolean {
  const match = origin?.match(/^http:\/\/(?:localhost|127\.0\.0\.1):(\d+)$/);
  const port = Number(match?.[1]);
  return port >= 5173 && port <= 5199;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const frontendUrl = process.env.FRONTEND_URL ?? 'http://localhost:5173';
  const allowedOrigins = new Set([frontendUrl, 'http://127.0.0.1:5173']);

  app.enableCors({
    origin: (origin, callback) => {
      callback(null, allowedOrigins.has(origin ?? '') || isLocalViteOrigin(origin));
    },
    credentials: true,
  });

  app.use(helmet());
  app.use(compression());
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false,
    }),
  );

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());

  const config = new DocumentBuilder()
    .setTitle('NutriAgent API')
    .setDescription('Personalized AI nutrition, meal planning and review platform')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`NutriAgent API listening on http://localhost:${port}`);
}

bootstrap();
