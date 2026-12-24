#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const { parseArgs } = require("node:util");
const { createInterface } = require("node:readline");

const usage = `NestForge • Create a NestJS API in a new directory
  create-nestforge-app [name] [--yes] [--port 3000] [--swagger] [--uploads] [--ci]

  --yes, -y  Use defaults for unanswered questions
  --swagger  Enable public API documentation locally
  --uploads  Enable signed upload routes and generate APP_KEY
  --ci       Include GitHub Actions checks
  --help, -h Show this help

Use Node 22.22.3+ on the 22.x line, 24.15.0+ on 24.x, or 26+. Does not install dependencies or start services.`;

async function configure() {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      yes: { type: "boolean", short: "y" },
      help: { type: "boolean", short: "h" },
      port: { type: "string" },
      swagger: { type: "boolean" },
      uploads: { type: "boolean" },
      ci: { type: "boolean" },
    },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  if (positionals.length > 1) throw new Error("Supply one project name");
  const input = values.yes
    ? null
    : createInterface({ input: process.stdin, output: process.stdout });
  const lines = input?.[Symbol.asyncIterator]();
  async function ask(label, fallback) {
    if (!lines) return fallback;
    process.stdout.write(label + " [" + fallback + "] ");
    const answer = await lines.next();
    if (answer.done)
      throw new Error(
        "Cancelled before writing files. Use --yes for unattended runs.",
      );
    return answer.value.trim() || fallback;
  }
  async function enable(label) {
    const reply = await ask(label, "n");
    if (!/^(y|yes|n|no)$/i.test(reply)) throw new Error("Answer yes or no");
    return /^y/i.test(reply);
  }
  try {
    const name = positionals[0] ?? (await ask("Project directory", "my-api"));
    if (!/^[a-z][a-z0-9-]{0,62}$/.test(name))
      throw new Error(
        "Choose a lowercase project name starting with a letter, up to 63 letters, digits or hyphens.",
      );
    const port = values.port ?? (await ask("HTTP port", "3000"));
    if (!/^[1-9]\d{0,4}$/.test(port) || Number(port) > 65535)
      throw new Error("Port must be 1–65535");
    return {
      name,
      port,
      swagger: values.swagger ?? (await enable("Enable Swagger UI?")),
      uploads: values.uploads ?? (await enable("Enable upload routes?")),
      ci: values.ci ?? (await enable("Include GitHub CI?")),
    };
  } finally {
    input?.close();
  }
}

function generate({ name, port, swagger, uploads, ci }) {
  const files = fs.existsSync(path.join(__dirname, "template.json"))
    ? require("./template.json")
    : require("./template.cjs")();
  if (!ci) delete files[".github/workflows/ci.yml"];
  const pkg = JSON.parse(files["package.json"]);
  const lock = JSON.parse(files["package-lock.json"]);
  pkg.name = lock.name = lock.packages[""].name = name;
  pkg.description = name + " API generated with NestForge";
  delete pkg.author;
  delete pkg.scripts.cli;
  delete pkg.scripts["test:cli"];
  delete pkg.scripts["release:pack"];
  pkg.scripts.lint = "eslint src test --max-warnings=0";
  pkg.scripts["lint:fix"] = "eslint src test --fix";
  files["package.json"] = JSON.stringify(pkg, null, 2) + "\n";
  files["package-lock.json"] = JSON.stringify(lock, null, 2) + "\n";
  files["compose.yaml"] = files["compose.yaml"].replace(
    /^name: nestforge/m,
    "name: " + JSON.stringify(name),
  );
  const settings = {
    APP_NAME: name,
    EMAIL_FROM_NAME: name,
    PORT: port,
    QUEUE_PREFIX: name,
    SWAGGER_ENABLED: swagger,
    UPLOADS_ENABLED: uploads,
  };
  function env(values) {
    return files[".env.example"].replace(/^([A-Z_]+)=.*$/gm, (line, key) =>
      Object.hasOwn(values, key) ? key + "=" + values[key] : line,
    );
  }
  files[".env.example"] = env(settings);
  const secret = () => randomBytes(32).toString("hex");
  files[".env"] = env({
    DB_PASSWORD: secret(),
    REDIS_PASSWORD: secret(),
    JWT_SECRET: secret(),
    JWT_REFRESH_SECRET: secret(),
    APP_KEY: uploads ? secret() : "",
  });
  files["README.md"] = [
    "# " + name,
    "Generated from NestForge " +
      pkg.version +
      ". Keep the generated .env private.",
    "Run `docker compose build api`, then `docker compose up -d --no-build --wait` and `docker compose exec api node dist/seeders/seed.js`.",
    "Check http://localhost:" + port + "/health/ready.",
    swagger
      ? "Swagger UI is at http://localhost:" + port + "/docs."
      : "Swagger is disabled.",
    uploads
      ? "Configure S3 credentials before using signed uploads."
      : "Upload routes are disabled.",
    "Use Node 22.22.3 or newer on the 22.x line with `npm ci` and `npm run verify` for local checks. See [operations](docs/operations.md).",
    "Includes code by Arkar Min (Kei) under the [MIT license](LICENSE).",
    "",
  ].join("\n\n");
  const root = path.resolve(name);
  // Exclusive mkdir prevents overwrites, including existing symlinks.
  fs.mkdirSync(root, { mode: 0o700 });
  try {
    for (const [relative, data] of Object.entries(files)) {
      const target = path.resolve(root, relative);
      if (!target.startsWith(root + path.sep))
        throw new Error("Invalid template path");
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, data, {
        flag: "wx",
        mode: relative === ".env" ? 0o600 : 0o644,
      });
    }
  } catch (error) {
    fs.rmSync(root, { recursive: true, force: true });
    throw error;
  }
  console.log(
    "Created " +
      name +
      "\n  cd " +
      name +
      "\n  docker compose build api\n  docker compose up -d --no-build --wait\n  docker compose exec api node dist/seeders/seed.js\n  http://localhost:" +
      port +
      (swagger ? "/docs" : "/health/ready"),
  );
}
configure()
  .then((options) => {
    if (options) generate(options);
  })
  .catch((error) => {
    console.error("NestForge: " + error.message);
    process.exitCode = 1;
  });
