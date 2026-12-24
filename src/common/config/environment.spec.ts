import { validateEnvironment } from "./environment";

const secrets = {
  JWT_SECRET: "a".repeat(32),
  JWT_REFRESH_SECRET: "b".repeat(32),
};

describe("environment", () => {
  it("rejects missing, short or shared signing secrets", () => {
    expect(() => validateEnvironment({})).toThrow("JWT_SECRET");
    expect(() =>
      validateEnvironment({ ...secrets, JWT_REFRESH_SECRET: "short" }),
    ).toThrow("JWT_REFRESH_SECRET");
    expect(() =>
      validateEnvironment({
        ...secrets,
        JWT_REFRESH_SECRET: secrets.JWT_SECRET,
      }),
    ).toThrow("distinct");
    expect(validateEnvironment(secrets)).toEqual(secrets);
  });

  it.each(["9", "10.2", "16", "invalid"])(
    "rejects invalid bcrypt cost %s",
    (cost) => {
      expect(() =>
        validateEnvironment({ ...secrets, AUTH_PASSWORD_SALT_ROUNDS: cost }),
      ).toThrow("AUTH_PASSWORD_SALT_ROUNDS");
    },
  );
});
