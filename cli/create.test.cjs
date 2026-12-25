const { test: nodeTest } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

function workspace(t) {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "nestforge-test-"));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return {
    cwd,
    run: (args, input = "") =>
      spawnSync(
        process.execPath,
        [path.join(__dirname, "create.cjs"), ...args],
        { cwd, input, encoding: "utf8", timeout: 10000 },
      ),
    read: (file) => fs.readFileSync(path.join(cwd, file), "utf8"),
  };
}

nodeTest(
  "interactive answers customize app, configuration, routes and CI",
  (t) => {
    const { run, read } = workspace(t);
    const result = run([], "oak-api\n4100\nyes\ny\ny\n");
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(read("oak-api/package.json")).name, "oak-api");
    assert.equal(
      JSON.parse(read("oak-api/package-lock.json")).packages[""].name,
      "oak-api",
    );
    assert.match(read("oak-api/compose.yaml"), /^name: "oak-api"/);
    assert.match(read("oak-api/.github/workflows/ci.yml"), /npm run verify/);
    const env = read("oak-api/.env");
    for (const value of [
      "PORT=4100",
      "SWAGGER_ENABLED=true",
      "UPLOADS_ENABLED=true",
      "QUEUE_PREFIX=oak-api",
    ])
      assert.ok(env.includes(value));
    assert.match(env, /APP_KEY=[a-f0-9]{64}/);
    assert.match(read("oak-api/LICENSE"), /Arkar Min/);
  },
);

nodeTest("defaults isolate secrets and omit optional automation", (t) => {
  const { cwd, read, run } = workspace(t);
  const secrets = new Set();
  for (const name of ["first", "second"]) {
    const result = run([name, "--yes"]);
    assert.equal(result.status, 0, result.stderr);
    const env = read(name + "/.env");
    assert.match(env, /SWAGGER_ENABLED=false/);
    assert.match(env, /UPLOADS_ENABLED=false/);
    assert.ok(!fs.existsSync(path.join(cwd, name, ".github")));
    assert.ok(!fs.existsSync(path.join(cwd, name, "node_modules")));
    if (process.platform !== "win32")
      assert.equal(fs.statSync(path.join(cwd, name, ".env")).mode & 0o077, 0);
    for (const [, secret] of env.matchAll(/^\w+=([a-f0-9]{64})$/gm)) {
      secrets.add(secret);
      assert.ok(!read(name + "/.env.example").includes(secret));
      assert.ok(!result.stdout.includes(secret));
    }
  }
  assert.equal(secrets.size, 8);
});

nodeTest(
  "invalid paths, flags and ports and incomplete prompts create nothing",
  (t) => {
    const { run, cwd } = workspace(t);
    for (const args of [
      ["../bad", "-y"],
      ["a/b", "-y"],
      ["bad", "--port", "65536", "-y"],
      ["bad", "--port", "0", "-y"],
      ["bad", "--port", "1.5", "-y"],
      ["bad", "--port", "abc", "-y"],
      ["--unknown"],
      ["incomplete"],
    ])
      assert.equal(run(args).status, 1);
    assert.deepEqual(fs.readdirSync(cwd), []);
  },
);

nodeTest("existing projects are never overwritten", (t) => {
  const { run, read } = workspace(t);
  assert.equal(run(["existing", "-y"]).status, 0);
  const original = read("existing/.env");
  assert.equal(run(["existing", "-y", "--swagger"]).status, 1);
  assert.equal(read("existing/.env"), original);
});

nodeTest("accepts both ends of the port range", (t) => {
  const { read, run } = workspace(t);
  for (const port of ["1", "65535"]) {
    const name = `port-${port}`;
    const result = run([name, "--yes", "--port", port]);
    assert.equal(result.status, 0, result.stderr);
    const line = read(`${name}/.env`)
      .split(/\r?\n/)
      .find((entry) => entry.startsWith("PORT="));
    assert.equal(line, `PORT=${port}`);
  }
});
