// Run against a disposable PostgreSQL database. Never read DB_* from .env here.
const { test: nodeTest } = require("node:test");
const assert = require("node:assert/strict");
const { randomBytes, randomUUID } = require("node:crypto");
const { Test } = require("@nestjs/testing");
const { DataSource } = require("typeorm");
const {
  ValidationPipe,
  ClassSerializerInterceptor,
} = require("@nestjs/common");
const { Reflector } = require("@nestjs/core");
const request = require("supertest");

const secret = () => randomBytes(24).toString("hex");

nodeTest("NestForge account lifecycle", async (t) => {
  assert.ok(
    process.env.TEST_DATABASE_URL,
    "Set TEST_DATABASE_URL to a disposable PostgreSQL database",
  );
  const email = "admin@example.com";
  const password = secret();
  Object.assign(process.env, {
    NODE_ENV: "test",
    JWT_SECRET: secret(),
    JWT_REFRESH_SECRET: secret(),
    AWS_REGION: "us-east-1",
    AUTH_PASSWORD_SALT_ROUNDS: "10",
    SEED_ADMIN_EMAIL: "",
    SEED_ADMIN_PHONE: "",
    SEED_ADMIN_PASSWORD: "",
  });
  const { AppModule } = require("../dist/app.module");
  const { AuthSeeder } = require("../dist/auth/seeders/auth.seeder");
  const { SettingSeeder } = require("../dist/setting/seeders/setting.seeder");
  const {
    EmailServiceUtils,
  } = require("../dist/common/utils/email-service.utils");
  const {
    HttpExceptionFilter,
  } = require("../dist/common/filters/http-exception.filter");
  const schema = "test_" + randomUUID().replaceAll("-", "");
  const db = new DataSource({
    type: "postgres",
    url: process.env.TEST_DATABASE_URL,
    schema,
    entities: [__dirname + "/../dist/**/*.entity.js"],
    installExtensions: false,
  });
  await db.initialize();
  let app;
  let created = false;
  t.after(async () => {
    try {
      if (created) await db.query(`DROP SCHEMA "${schema}" CASCADE`);
    } finally {
      if (app) await app.close();
      if (db.isInitialized) await db.destroy();
    }
  });
  await db.query(`CREATE SCHEMA "${schema}"`);
  created = true;
  await db.synchronize();
  let code;
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(DataSource)
    .useValue(db)
    .overrideProvider(EmailServiceUtils)
    .useValue({
      sendForgotPasswordResetCode(input) {
        code = input.code;
      },
    })
    .compile();
  app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.init();
  const seed = app.get(AuthSeeder);
  await seed.seed();
  assert.equal(await db.getRepository("User").count(), 0);
  Object.assign(process.env, {
    SEED_ADMIN_EMAIL: email,
    SEED_ADMIN_PASSWORD: password,
    SEED_ADMIN_PHONE: "+12025550123",
  });
  await seed.seed();
  await seed.seed();
  assert.equal(await db.getRepository("User").count(), 1);
  await app.get(SettingSeeder).seed();
  const api = request(app.getHttpServer());
  const post = (route, body) => api.post("/api/auth/" + route).send(body);
  const login = async (value) =>
    (await post("login", { email, password: value }).expect(200)).body.data;
  await api.get("/api/auth/profile").expect(401);
  await post("login", { email, password: secret() }).expect(401);
  await post("login", { email, password, roleId: randomUUID() }).expect(400);
  const session = await login(password);
  const profile = await api
    .get("/api/auth/profile")
    .auth(session.accessToken, { type: "bearer" })
    .expect(200);
  assert.equal(profile.body.data.email, email);
  assert.equal("password" in profile.body.data, false);
  await api
    .get("/api/activity-logs")
    .auth(session.accessToken, { type: "bearer" })
    .expect(200);

  await t.test(
    "role creation validates and loads nested permissions",
    async () => {
      const { RoleService } = require("../dist/auth/services/role.service");
      const roles = app.get(RoleService);
      const permissions = await roles.findAllPermissions();
      assert.ok(permissions.length >= 2);
      const ids = permissions.slice(0, 2).map(({ id }) => id);
      await assert.rejects(
        roles.create({
          name: "Invalid grants",
          permissionIds: [ids[0], randomUUID()],
        }),
        /Invalid permission IDs/,
      );
      const created = await roles.create({
        name: "Two grants",
        permissionIds: ids,
      });
      const loaded = await roles.findOne(created.id);
      for (const role of [created, loaded]) {
        assert.deepEqual(
          role.rolePermissions.map(({ permission }) => permission.id).sort(),
          [...ids].sort(),
        );
      }
    },
  );

  await t.test(
    "an account without grants cannot read administrative resources",
    async () => {
      const roles = db.getRepository("Role");
      const role = await roles.save(roles.create({ name: "Restricted" }));
      const users = db.getRepository("User");
      const readerPassword = secret();
      const account = await users.save(
        users.create({
          email: "reader@example.com",
          phone: "+12025550124",
          fullName: "Sample Reader",
          roleId: role.id,
          password: readerPassword,
        }),
      );
      const reader = await post("login", {
        email: account.email,
        password: readerPassword,
      }).expect(200);
      const token = reader.body.data.accessToken;
      await api
        .get("/api/auth/profile")
        .auth(token, { type: "bearer" })
        .expect(200);
      for (const route of [
        "activity-logs",
        "users",
        "users/" + account.id,
        "roles",
        "settings/smtp",
      ]) {
        const response = await api
          .get("/api/" + route)
          .auth(token, { type: "bearer" });
        assert.equal(response.status, 403, route);
      }
      await users.update(account.id, { isBanned: true });
      await api
        .get("/api/auth/profile")
        .auth(token, { type: "bearer" })
        .expect(401);
    },
  );
  for (const field of ["roleId", "password"]) {
    await api
      .patch("/api/auth/profile")
      .auth(session.accessToken, { type: "bearer" })
      .send({ [field]: randomUUID() })
      .expect(400);
  }
  const smtp = "/api/settings/smtp";
  const settings = await api
    .get(smtp)
    .auth(session.accessToken, { type: "bearer" })
    .expect(200);
  assert.equal(settings.body.data.smtpEnabled, false);
  const smtpPassword = secret();
  const saved = await api
    .post(smtp)
    .auth(session.accessToken, { type: "bearer" })
    .send({
      smtpPassword,
      smtpHost: "smtp.example.com",
      smtpPort: 587,
      smtpSecure: false,
      smtpEnabled: false,
      smtpFromEmail: email,
      smtpFromName: "NestForge",
    })
    .expect(201);
  assert.equal("smtpPassword" in saved.body.data, false);
  const changed = secret();
  await api
    .patch("/api/auth/change-password")
    .auth(session.accessToken, { type: "bearer" })
    .send({ currentPassword: password, newPassword: changed })
    .expect(200);
  await post("refresh", { refreshToken: session.refreshToken }).expect(401);
  const second = await login(changed);
  const result = await post("otp/send/forgot-password", { email }).expect(200);
  const verified = await post("otp/verify/forgot-password", {
    userId: result.body.data.userId,
    code,
  }).expect(200);
  const accessToken = verified.body.data.accessToken;
  await api
    .get("/api/auth/profile")
    .auth(accessToken, { type: "bearer" })
    .expect(401);
  const newPassword = secret();
  await post("reset-password", { accessToken, newPassword }).expect(200);
  await post("reset-password", { accessToken, newPassword }).expect(400);
  await post("refresh", { refreshToken: second.refreshToken }).expect(401);
  const finalSession = await login(newPassword);
  await t.test(
    "banned accounts lose access and refresh immediately",
    async () => {
      const users = db.getRepository("User");
      await users.update({ email }, { isBanned: true });
      await api
        .get("/api/auth/profile")
        .auth(finalSession.accessToken, { type: "bearer" })
        .expect(401);
      await post("refresh", { refreshToken: finalSession.refreshToken }).expect(
        401,
      );
      await post("login", { email, password: newPassword }).expect(401);
    },
  );
  const logs = await db.getRepository("UserActivityLog").find();
  assert.ok(logs.some((log) => log.resourceType === "smtp-settings"));
  assert.ok(!JSON.stringify(logs).includes(smtpPassword));
});
