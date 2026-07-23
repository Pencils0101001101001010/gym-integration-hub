import { describe, it, expect, beforeEach } from "vitest";
import Fastify from "fastify";
import { integrationRoutes } from "../routes/integrations.js";
import { integrationsStore } from "../store/memoryStore.js";

describe("Gym Integration Hub - Backend Tests", () => {
  // Reset database status before each test runs
  beforeEach(() => {
    const strava = integrationsStore.get("strava");
    if (strava) {
      strava.status = "disconnected";
      strava.lastSyncTime = null;
    }
  });

  // Service Layer / In-Memory Logic Functionality
  it("should successfully toggle integration status to connected in memory store", async () => {
    const strava = integrationsStore.get("strava");
    expect(strava?.status).toBe("disconnected");

    // Simulate connection update logic
    if (strava) {
      strava.status = "connected";
      strava.lastSyncTime = new Date().toISOString();
    }

    const updatedStrava = integrationsStore.get("strava");
    expect(updatedStrava?.status).toBe("connected");
    expect(updatedStrava?.lastSyncTime).not.toBeNull();
  });

  //  API Endpoint Layer Validation using Fastify Injection
  it("GET /api/integrations should return full array list of providers", async () => {
    // Instantiate an isolated test app instance
    const app = Fastify();
    await app.register(integrationRoutes, { prefix: "/api" });

    // Inject fake network request directly into Fastify router
    const response = await app.inject({
      method: "GET",
      url: "/api/integrations",
    });

    expect(response.statusCode).toBe(200);

    const body = JSON.parse(response.body);
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body[0]).toHaveProperty("id");
    expect(body[0]).toHaveProperty("status");
  });
});
