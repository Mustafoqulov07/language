import { Injectable, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

@Injectable()
export class AppService {
  static async bootstrap(): Promise<void> {
    const app = await NestFactory.create(AppModule);

    app.enableCors({ origin: '*' });

    const apiPrefix = '/api/v1';

    app.useGlobalFilters(new AllExceptionsFilter());

    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );

    app.setGlobalPrefix(apiPrefix);

    if (process.env.NODE_ENV !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('Dictionary API')
        .setDescription('Multi-language dictionary backend API')
        .setVersion('1.0')
        .addBearerAuth()
        .build();

      const document = SwaggerModule.createDocument(app, config);
      SwaggerModule.setup(`${apiPrefix}/docs`, app, document);
    }

    const port = Number(process.env.PORT) || 3000;
    await app.listen(port);
    console.log(`Server running on PORT: ${port}`);
  }
}
