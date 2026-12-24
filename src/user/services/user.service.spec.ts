import { Like } from "typeorm";
import { UserService } from "./user.service";

describe("UserService.findAll filters", () => {
  const findAndCount = jest.fn().mockResolvedValue([[], 0]);
  const service = new UserService(
    { findAndCount } as never,
    {} as never,
    { generatePresignedUrl: jest.fn().mockResolvedValue("") } as never,
  );
  const base = { page: 1, limit: 10, getAll: false };

  const whereOf = (call: number): unknown =>
    (findAndCount.mock.calls as Array<[{ where?: unknown }]>)[call][0].where;

  beforeEach(() => findAndCount.mockClear());

  it.each([false, true])(
    "keeps search branches and applies isBanned=%s to each",
    async (isBanned) => {
      await service.findAll({ ...base, search: "trail", isBanned });
      expect(findAndCount).toHaveBeenCalledWith(
        expect.objectContaining({
          where: [
            { fullName: Like("%trail%"), isBanned },
            { email: Like("%trail%"), isBanned },
          ],
        }),
      );
    },
  );

  it("preserves search-only, status-only and unfiltered behavior", async () => {
    await service.findAll({ ...base, search: "trail" });
    expect(whereOf(0)).toEqual([
      { fullName: Like("%trail%") },
      { email: Like("%trail%") },
    ]);

    await service.findAll({ ...base, isBanned: false });
    expect(whereOf(1)).toEqual({ isBanned: false });

    await service.findAll({ ...base });
    expect(whereOf(2)).toBeUndefined();
  });
});
