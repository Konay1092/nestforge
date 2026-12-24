const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const template = require("../cli/template.cjs");
const { version, license } = require("../package.json");
const root = path.join(__dirname, "..");
const out = path.join(root, "artifacts");
const files = template();
if (
  JSON.parse(files["package-lock.json"]).version !== version ||
  !files["src/openapi.ts"].includes('.setVersion("' + version + '")')
)
  throw new Error("Align lockfile and OpenAPI version with package.json first");
const notes = fs
  .readFileSync(path.join(root, "CHANGELOG.md"), "utf8")
  .split(/^## /m)
  .find((section) => section.startsWith(version + "\n"));
if (!notes) throw new Error("Add a changelog heading for " + version);
fs.mkdirSync(out, { recursive: true });
const stage = fs.mkdtempSync(path.join(os.tmpdir(), "nestforge-pack-"));
try {
  const name = "create-nestforge-app";
  fs.writeFileSync(
    path.join(stage, "package.json"),
    JSON.stringify({
      name,
      version,
      license,
      private: true,
      engines: { node: ">=22" },
      bin: { [name]: "create.cjs" },
    }),
  );
  fs.writeFileSync(path.join(stage, "template.json"), JSON.stringify(files));
  fs.copyFileSync(
    path.join(root, "cli/create.cjs"),
    path.join(stage, "create.cjs"),
  );
  fs.copyFileSync(path.join(root, "LICENSE"), path.join(stage, "LICENSE"));
  fs.copyFileSync(
    path.join(root, "docs/cli.md"),
    path.join(stage, "README.md"),
  );
  execFileSync(
    process.execPath,
    [
      process.env.npm_execpath,
      "pack",
      "--ignore-scripts",
      "--offline",
      "--pack-destination",
      out,
    ],
    { cwd: stage, stdio: "inherit" },
  );
  const filename = name + "-" + version + ".tgz";
  const hash = createHash("sha256")
    .update(fs.readFileSync(path.join(out, filename)))
    .digest("hex");
  fs.writeFileSync(path.join(out, "SHA256SUMS"), hash + "  " + filename + "\n");
  fs.writeFileSync(path.join(out, "RELEASE.md"), "## " + notes);
} finally {
  fs.rmSync(stage, { recursive: true, force: true });
}
