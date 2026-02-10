import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Enable Global Validation (for DTOs)
  app.useGlobalPipes(new ValidationPipe());

  // 2. Enable CORS (so your future Frontend can talk to this Backend)
  app.enableCors();

  // 3. Setup Swagger (API Documentation)
  const config = new DocumentBuilder()
    .setTitle('Samadhan Setu API')
    .setDescription('The AI-Powered Grievance Redressal Backend')
    .setVersion('1.0')
    .addBearerAuth() // Adds the "Authorize" button for JWT
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(3000);
}
bootstrap();
