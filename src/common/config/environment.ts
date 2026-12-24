export function validateEnvironment(env: NodeJS.ProcessEnv) {
  for (const key of ["JWT_SECRET", "JWT_REFRESH_SECRET"]) {
    if ((env[key]?.trim().length ?? 0) < 32) {
      throw new Error(`${key} must have at least 32 characters`);
    }
  }
  if (env.JWT_SECRET === env.JWT_REFRESH_SECRET) {
    throw new Error("JWT secrets must be distinct");
  }
  const rounds = Number(env.AUTH_PASSWORD_SALT_ROUNDS ?? 12);
  if (!Number.isInteger(rounds) || rounds < 10 || rounds > 15) {
    throw new Error("AUTH_PASSWORD_SALT_ROUNDS must be between 10 and 15");
  }
  return env;
}
