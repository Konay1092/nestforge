import { Controller, Get, ServiceUnavailableException } from "@nestjs/common";
import {
  ApiOkResponse,
  ApiServiceUnavailableResponse,
  ApiTags,
} from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { DataSource } from "typeorm";
import { MaintenanceService } from "./maintenance.service";

@ApiTags("Health")
@SkipThrottle()
@Controller("health")
export class HealthController {
  constructor(
    private readonly db: DataSource,
    private readonly maintenance: MaintenanceService,
  ) {}

  @Get("live")
  @ApiOkResponse({
    description: "The HTTP process is running",
    schema: { example: { status: "ok" } },
  })
  live() {
    return { status: "ok" };
  }

  @Get("ready")
  @ApiOkResponse({
    description: "PostgreSQL, Redis and the maintenance worker are available",
    schema: { example: { status: "ready" } },
  })
  @ApiServiceUnavailableResponse({
    description: "A dependency is unavailable or timed out",
  })
  async ready() {
    let timeout: NodeJS.Timeout | undefined;
    try {
      const healthy = await Promise.race([
        Promise.all([
          this.db.query("SELECT 1 FROM users LIMIT 0"),
          this.maintenance.isReady(),
        ]).then(([, ready]) => ready),
        new Promise<boolean>((resolve) => {
          timeout = setTimeout(() => resolve(false), 2000);
        }),
      ]);
      if (healthy) return { status: "ready" };
    } catch {
      // Public probes must not disclose connection or query details.
    } finally {
      clearTimeout(timeout);
    }
    throw new ServiceUnavailableException("Service unavailable");
  }
}
