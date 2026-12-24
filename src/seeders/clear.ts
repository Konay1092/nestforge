import dataSource from "../data-source";

async function clearDatabase() {
  const { NODE_ENV, DB_NAME, CONFIRM_DB_CLEAR } = process.env;
  if (NODE_ENV !== "development" || !DB_NAME || CONFIRM_DB_CLEAR !== DB_NAME) {
    throw new Error(
      "Development only. Set CONFIRM_DB_CLEAR to the target DB_NAME.",
    );
  }

  await dataSource.initialize();
  try {
    const tables = dataSource.entityMetadatas.map((entity) =>
      dataSource.driver.escape(entity.tableName),
    );
    // PostgreSQL refuses external foreign key dependencies without CASCADE.
    await dataSource.query(`TRUNCATE TABLE ${tables.join(", ")}`);
    console.log("Cleared NestForge tables.");
  } finally {
    await dataSource.destroy();
  }
}

clearDatabase().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Database cleanup failed",
  );
  process.exitCode = 1;
});
