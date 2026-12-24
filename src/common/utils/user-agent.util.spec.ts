import { Request } from "express";
import { parseUserAgent } from "./user-agent.util";

describe("activity log user agents", () => {
  it("records a mobile device, browser and operating system", () => {
    const agent =
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1";
    const request = { get: () => agent } as unknown as Request;
    expect(parseUserAgent(request)).toEqual({
      device: "iPhone",
      browser: "Mobile Safari 17.1",
      os: "iOS 17.1",
    });
  });

  it("preserves the fallback fields for missing headers", () => {
    const request = { get: () => undefined } as unknown as Request;
    expect(parseUserAgent(request)).toEqual({
      device: "Desktop",
      browser: "Unknown",
      os: "Unknown",
    });
  });
});
