import { NestFactory, Reflector } from "@nestjs/core";
import { ClassSerializerInterceptor, ValidationPipe } from "@nestjs/common";
import { RuntimeModule } from "./runtime.module";
import { setupOpenApi } from "./openapi";
import { HttpExceptionFilter } from "./common/filters/http-exception.filter";
import { WinstonModule } from "nest-winston";
import { winstonConfig } from "./common/config/logger.config";
import helmet from "helmet";

async function bootstrap() {
  const app = await NestFactory.create(RuntimeModule, {
    logger: WinstonModule.createLogger(winstonConfig),
  });

  // Implement security headers with Helmet
  app.use(helmet());

  // Environment-based CORS configuration
  const corsOptions = {
    origin: [
      "http://localhost:3000",
      "http://localhost:5173",
      "http://localhost:5174",
    ],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "x-signature",
      "x-timestamp",
      "Accept",
      "Origin",
    ],
    credentials: true,
  };

  app.enableCors(corsOptions);

  // Enable global validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // Enable global serialization
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // Apply global exception filter
  app.useGlobalFilters(new HttpExceptionFilter());

  app.enableShutdownHooks();
  setupOpenApi(app);
  await app.listen(process.env.PORT ?? 3000);
}
void bootstrap();
