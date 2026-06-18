import { describe, expect, it } from "vitest";
import { readAIConfig } from "./config";

const configuredEnvironment = {
  AI_BASE_URL: "https://provider.example/v1",
  AI_API_KEY: "server-secret",
  AI_MODEL: "risk-model",
};

describe("readAIConfig", () => {
  it("defaults the provider timeout to 90 seconds", () => {
    expect(readAIConfig(configuredEnvironment)?.timeoutMs).toBe(90_000);
  });

  it("uses a valid timeout override from the environment", () => {
    expect(
      readAIConfig({
        ...configuredEnvironment,
        AI_TIMEOUT_MS: "120000",
      })?.timeoutMs,
    ).toBe(120_000);
  });

  it.each(["not-a-number", "999", "300001", "90000.5"])(
    "falls back to 90 seconds for invalid timeout %s",
    (timeout) => {
      expect(
        readAIConfig({
          ...configuredEnvironment,
          AI_TIMEOUT_MS: timeout,
        })?.timeoutMs,
      ).toBe(90_000);
    },
  );
});
