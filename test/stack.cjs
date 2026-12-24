// Read-only checks inside the running API container.
const assert = require("node:assert/strict");
const { Queue } = require("bullmq");

async function checkStack() {
  const get = async (path, status = 200) => {
    const res = await fetch("http://127.0.0.1:3000" + path, {
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(res.status, status, path);
    return res;
  };
  assert.equal((await (await get("/health/live")).json()).status, "ok");
  assert.equal((await (await get("/health/ready")).json()).status, "ready");
  if (process.env.SWAGGER_ENABLED === "true") {
    await get("/docs");
    const doc = await (await get("/docs-json")).json();
    assert.equal(doc.info.title, "NestForge API");
    assert.ok(doc.paths["/api/auth/profile"].get.security[0].bearer);
    assert.equal(
      Boolean(
        doc.paths["/api/common/upload"]?.post.requestBody.content[
          "multipart/form-data"
        ],
      ),
      process.env.UPLOADS_ENABLED !== "false",
    );
    assert.ok(doc.components.schemas.LoginDto.properties.email);
    assert.ok(doc.paths["/health/ready"].get.responses[503]);
    assert.ok(!doc.components.schemas.UpdateProfileDto.properties.password);
  } else {
    await get("/docs", 404);
    await get("/docs-json", 404);
  }
  const queue = new Queue("maintenance", {
    connection: {
      host: process.env.REDIS_HOST,
      port: Number(process.env.REDIS_PORT),
      password: process.env.REDIS_PASSWORD,
      maxRetriesPerRequest: 1,
    },
    prefix: process.env.QUEUE_PREFIX,
  });
  try {
    assert.ok(await queue.getJobScheduler("expire-verification-codes"));
    let last;
    const deadline = Date.now() + 75000;
    do {
      [last] = await queue.getCompleted(0, 0);
      if (last?.finishedOn && Date.now() - last.finishedOn < 150000) break;
      await new Promise((resolve) => setTimeout(resolve, 1500));
    } while (Date.now() < deadline);
    assert.ok(
      last?.finishedOn && Date.now() - last.finishedOn < 150000,
      "No recent successful maintenance job. Retry after one minute.",
    );
  } finally {
    await queue.close();
  }
  console.log("Health, Swagger configuration and BullMQ checks passed.");
}
checkStack().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
