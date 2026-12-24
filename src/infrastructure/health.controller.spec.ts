import { ServiceUnavailableException } from "@nestjs/common";
import { DataSource } from "typeorm";
import { HealthController } from "./health.controller";
import { MaintenanceService } from "./maintenance.service";

describe("health probes", () => {
  const query = jest.fn();
  const isReady = jest.fn();
  const controller = new HealthController(
    { query } as unknown as DataSource,
    { isReady } as unknown as MaintenanceService,
  );
  beforeEach(() => {
    query.mockReset().mockResolvedValue([]);
    isReady.mockReset().mockResolvedValue(true);
  });

  it("keeps liveness independent of external services", () => {
    expect(controller.live()).toEqual({ status: "ok" });
    expect(query).not.toHaveBeenCalled();
    expect(isReady).not.toHaveBeenCalled();
  });

  it("reports ready when both checks succeed", async () => {
    await expect(controller.ready()).resolves.toEqual({ status: "ready" });
  });

  it("returns 503 without database details", async () => {
    query.mockRejectedValue(new Error("private connection details"));
    await expect(controller.ready()).rejects.toThrow(
      new ServiceUnavailableException("Service unavailable"),
    );
  });

  it("rejects an unavailable worker or Redis", async () => {
    isReady.mockResolvedValue(false);
    await expect(controller.ready()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it("bounds slow dependency checks", async () => {
    jest.useFakeTimers();
    try {
      query.mockReturnValue(new Promise(() => {}));
      const result = expect(controller.ready()).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
      await jest.advanceTimersByTimeAsync(2000);
      await result;
    } finally {
      jest.useRealTimers();
    }
  });
});
