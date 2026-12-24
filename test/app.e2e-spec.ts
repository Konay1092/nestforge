import { Test } from "@nestjs/testing";
import { INestApplication } from "@nestjs/common";
import * as request from "supertest";
import { App } from "supertest/types";
import { AppController } from "../src/app.controller";
import { AppService } from "../src/app.service";

describe("NestForge HTTP welcome route", () => {
  let app: INestApplication<App>;
  const originalName = process.env.APP_NAME;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    if (originalName === undefined) delete process.env.APP_NAME;
    else process.env.APP_NAME = originalName;
    await app.close();
  });

  it("uses NestForge by default", async () => {
    delete process.env.APP_NAME;
    await request(app.getHttpServer()).get("/").expect(200, "NestForge API");
  });

  it("honors APP_NAME", async () => {
    process.env.APP_NAME = "Example";
    await request(app.getHttpServer()).get("/").expect(200, "Example API");
  });
});
