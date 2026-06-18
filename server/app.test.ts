import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApiApp } from "./app";

describe("GET /api/health", () => {
  it("reports service health without AI configuration", async () => {
    const response = await request(createApiApp({ config: null })).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: "ok",
      service: "retail-credit-risk-lab",
    });
  });
});
