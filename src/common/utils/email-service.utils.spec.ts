import { EmailServiceUtils } from "./email-service.utils";
import * as nodemailer from "nodemailer";

// Exercise the installed mailer's address parser and message composition offline.
jest.mock("nodemailer", () => ({
  createTransport: jest.fn(),
}));

describe("account email delivery", () => {
  const input = {
    code: "123456",
    email: "recipient@example.test",
    userName: "Example",
    fromUsername: "NestForge",
    expiresIn: 5,
  };

  beforeEach(() => jest.clearAllMocks());

  it.each([
    ["sendTwoFactorCode", "Two-Factor Authentication Code"],
    ["sendForgotPasswordResetCode", "Password Reset Code"],
  ] as const)(
    "composes %s without contacting SMTP",
    async (method, subject) => {
      const settings = [
        { key: "smtp_enabled", value: "true" },
        { key: "smtp_from_email", value: "sender@example.test" },
        { key: "smtp_from_name", value: "Example" },
      ];
      const service = new EmailServiceUtils({
        find: () => Promise.resolve(settings),
      } as never);
      const transport = jest
        .requireActual<typeof nodemailer>("nodemailer")
        .createTransport({
          jsonTransport: true,
        });
      const send = jest.spyOn(transport, "sendMail");
      (nodemailer.createTransport as jest.Mock).mockReturnValueOnce(transport);
      await service[method](input);
      const delivery = send.mock.results[0].value as Promise<{
        envelope: { from: string; to: string[] };
        message: string;
      }>;
      const result = await delivery;
      expect(result.envelope).toMatchObject({
        from: "sender@example.test",
        to: [input.email],
      });
      const message = JSON.parse(result.message) as {
        subject: string;
        html: string;
      };
      expect(message.subject).toBe(subject + " - NestForge");
      expect(message.html).toContain(input.code);
    },
  );
});
