// src/__tests__/client.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { FingClient } from "../client.js";

const mockConfig = {
  apiKey: "test-key",
  baseUrl: "http://localhost:49090/1",
};

describe("FingClient", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe("getDevices", () => {
    it("returns device list on success", async () => {
      const mockResponse = {
        networkId: "wifi-123",
        devices: [
          { mac: "00:11:22:33:44:55", ip: ["192.168.1.10"], state: "UP", name: "My PC" },
        ],
      };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const client = new FingClient(mockConfig);
      const result = await client.getDevices();

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:49090/1/devices?auth=test-key"
      );
      expect(result.devices).toHaveLength(1);
      expect(result.devices[0].name).toBe("My PC");
    });

    it("throws a clear error when agent is unreachable", async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"));

      const client = new FingClient(mockConfig);
      await expect(client.getDevices()).rejects.toThrow(
        "Fing agent is not running or unreachable"
      );
    });

    it("throws on 401 unauthorized", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        statusText: "Unauthorized",
      } as Response);

      const client = new FingClient(mockConfig);
      await expect(client.getDevices()).rejects.toThrow("Unauthorized");
    });

    it("throws a clear error when response is not valid JSON", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.reject(new SyntaxError("Unexpected token")),
      } as Response);

      const client = new FingClient(mockConfig);
      await expect(client.getDevices()).rejects.toThrow("invalid JSON");
    });
  });

  describe("getPeople", () => {
    it("returns people list on success", async () => {
      const mockResponse = {
        networkId: "wifi-123",
        lastChangeTime: "2026-03-08T00:00:00.000Z",
        people: [
          {
            stateChangeTime: "2026-03-08T00:00:00.000Z",
            contactInfo: { contactId: "abc", displayName: "Steve", contactType: "FAMILY" },
            currentState: "ONLINE",
          },
        ],
      };
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockResponse),
      } as Response);

      const client = new FingClient(mockConfig);
      const result = await client.getPeople();

      expect(fetch).toHaveBeenCalledWith(
        "http://localhost:49090/1/people?auth=test-key"
      );
      expect(result.people).toHaveLength(1);
      expect(result.people[0].currentState).toBe("ONLINE");
    });
  });
});
