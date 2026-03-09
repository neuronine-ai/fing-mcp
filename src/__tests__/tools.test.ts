// src/__tests__/tools.test.ts
import { describe, it, expect, vi } from "vitest";
import { createTools } from "../tools.js";
import type { FingClient } from "../client.js";

const mockDevicesResult = {
  networkId: "wifi-123",
  devices: [
    { mac: "00:11:22:33:44:55", ip: ["192.168.1.10"], state: "UP" as const, name: "My PC" },
    { mac: "AA:BB:CC:DD:EE:FF", ip: ["192.168.1.20"], state: "DOWN" as const, name: "Old Laptop" },
  ],
};

const mockPeopleResult = {
  networkId: "wifi-123",
  lastChangeTime: "2026-03-08T00:00:00.000Z",
  people: [
    {
      stateChangeTime: "2026-03-08T00:00:00.000Z",
      contactInfo: { contactId: "abc", displayName: "Steve", contactType: "FAMILY" },
      currentState: "ONLINE" as const,
    },
    {
      stateChangeTime: "2026-03-08T00:00:00.000Z",
      contactInfo: { contactId: "xyz", displayName: "Guest", contactType: "GUEST" },
      currentState: "OFFLINE" as const,
    },
  ],
};

function makeMockClient(): FingClient {
  return {
    getDevices: vi.fn().mockResolvedValue(mockDevicesResult),
    getPeople: vi.fn().mockResolvedValue(mockPeopleResult),
  } as unknown as FingClient;
}

describe("tools", () => {
  describe("get_devices", () => {
    it("returns all devices", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.get_devices({});
      expect(result.devices).toHaveLength(2);
    });
  });

  describe("get_people", () => {
    it("returns all people", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.get_people({});
      expect(result.people).toHaveLength(2);
    });
  });

  describe("is_device_online", () => {
    it("finds device by name (case-insensitive)", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.is_device_online({ name: "my pc" });
      expect(result.online).toBe(true);
      expect(result.found).toBe(true);
    });

    it("finds device by mac", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.is_device_online({ mac: "AA:BB:CC:DD:EE:FF" });
      expect(result.online).toBe(false);
      expect(result.found).toBe(true);
    });

    it("returns found:false when device not found", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.is_device_online({ name: "nonexistent" });
      expect(result.found).toBe(false);
      expect(result.online).toBe(false);
    });
  });

  describe("who_is_home", () => {
    it("returns only ONLINE contacts", async () => {
      const client = makeMockClient();
      const tools = createTools(client);
      const result = await tools.who_is_home({});
      expect(result.people).toHaveLength(1);
      expect(result.people[0].contactInfo.displayName).toBe("Steve");
    });
  });
});
