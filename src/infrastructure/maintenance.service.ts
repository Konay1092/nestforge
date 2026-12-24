import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from "@nestjs/common";
import { Queue, Worker } from "bullmq";
import { Redis } from "ioredis";
import { DataSource, LessThanOrEqual } from "typeorm";
import { CacheKey, CacheKeyStatus } from "../auth/entities/cache-key.entity";

const jobName = "expire-verification-codes";

@Injectable()
export class MaintenanceService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(MaintenanceService.name);
  private redis: Redis;
  private queue: Queue;
  private worker: Worker;

  constructor(private readonly db: DataSource) {}

  async onModuleInit() {
    const connection = {
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      connectTimeout: 3000,
    };
    const prefix = process.env.QUEUE_PREFIX || "nestforge";
    const reportError = (error: Error) => this.logger.error(error.message);
    this.redis = new Redis({
      ...connection,
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    });
    this.redis.on("error", reportError);
    await this.redis.connect();
    this.queue = new Queue("maintenance", { connection: this.redis, prefix });
    this.queue.on("error", reportError);
    await this.queue.upsertJobScheduler(
      jobName,
      { every: 60000 },
      {
        name: jobName,
        data: {},
        opts: {
          attempts: 3,
          backoff: { type: "exponential", delay: 2000 },
          removeOnComplete: 50,
          removeOnFail: 100,
        },
      },
    );
    this.worker = new Worker(
      "maintenance",
      async (job) => {
        if (job.name !== jobName)
          throw new Error("Unsupported maintenance job");
        const result = await this.db.getRepository(CacheKey).update(
          {
            status: CacheKeyStatus.PENDING,
            expiresAt: LessThanOrEqual(new Date()),
          },
          { status: CacheKeyStatus.EXPIRED },
        );
        return { expired: result.affected ?? 0 };
      },
      { connection: { ...connection, maxRetriesPerRequest: null }, prefix },
    );
    this.worker.on("error", reportError);
    this.worker.on("failed", (_job, error) => reportError(error));
  }

  async isReady() {
    return (
      this.worker.isRunning() &&
      this.redis.status === "ready" &&
      (await this.redis.ping()) === "PONG"
    );
  }

  async onModuleDestroy() {
    try {
      await this.worker?.close();
      await this.queue?.close();
    } finally {
      this.redis?.disconnect();
    }
  }
}
