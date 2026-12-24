const fs = require("node:fs");
const path = require("node:path");

// Only ship application source and explicitly selected configuration files.
module.exports = function template() {
  const root = path.resolve(__dirname, "..");
  const files = [
    "package.json",
    "package-lock.json",
    "LICENSE",
    ".env.example",
    ".gitignore",
    ".dockerignore",
    "Dockerfile",
    "compose.yaml",
    "nest-cli.json",
    "tsconfig.json",
    "tsconfig.build.json",
    "eslint.config.mjs",
    "docs/operations.md",
    "test/app.e2e-spec.ts",
    "test/auth.postgres.cjs",
    "test/stack.cjs",
    "test/jest-e2e.json",
    ".github/workflows/ci.yml",
  ];
  for (const file of fs.readdirSync(path.join(root, "src"), {
    recursive: true,
    withFileTypes: true,
  })) {
    if (file.isFile() && file.name.endsWith(".ts")) {
      files.push(
        path
          .relative(root, path.join(file.parentPath, file.name))
          .split(path.sep)
          .join("/"),
      );
    }
  }
  return Object.fromEntries(
    files.sort().map((file) => {
      const source = path.join(root, file);
      if (fs.realpathSync(source) !== source || !fs.statSync(source).isFile())
        throw new Error("Unexpected template path " + file);
      return [file, fs.readFileSync(source, "utf8")];
    }),
  );
};
