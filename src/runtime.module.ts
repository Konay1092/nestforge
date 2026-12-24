import { Module } from "@nestjs/common";
import { AppModule } from "./app.module";
import { HealthController } from "./infrastructure/health.controller";
import { MaintenanceService } from "./infrastructure/maintenance.service";

// Database-only commands import AppModule directly and never launch workers.
@Module({
  imports: [AppModule],
  controllers: [HealthController],
  providers: [MaintenanceService],
})
export class RuntimeModule {}
