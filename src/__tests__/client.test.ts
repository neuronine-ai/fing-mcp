// src/__tests__/client.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { FingClient } from "../client.js";
import { IncomingMessage } from "http";
import { EventEmitter } from "events";

vi.mock("http", () => {
  const actual = vi.importActual("http");
  return {
    ...actual,
    request: vi.fn(),
  };
});

import { request as httpRequest } from "http";

const mockConfig = {
  apiKey: "test-key",
  baseUrl: "http://localhost:49090/1",
};

/** Helper: create a fake IncomingMessage that emits the given body. */
function fakeResponse(statusCode: number, body: string, statusMessage = "OK") {
  const res = new EventEmitter() as IncomingMessage;
  res.statusCode = statusCode;
  res.statusMessage = statusMessage;
  res.resume = vi.fn();
  // Emit data + end on next tick so the listener is attached first.
  process.nextTick(() => {
    res.emit("data", Buffer.from(body));
    res.emit("end");
  });
  return res;
}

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

      const fakeReq = new EventEmitter();
      (fakeReq as any).end = vi.fn();
      vi.mocked(httpRequest).mockImplementation((_url, _opts, cb: any) => {
        cb(fakeResponse(200, JSON.stringify(mockResponse)));
        return fakeReq as any;
      });

      const client = new FingClient(mockConfig);
      const result = await client.getDevices();

      expect(httpRequest).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/1/devices" }),
        expect.objectContaining({ insecureHTTPParser: true }),
        expect.any(Function),
      );
      expect(result.devices).toHaveLength(1);
      expect(result.devices[0].name).toBe("My PC");
    });

    it("throws a clear error when agent is unreachable", async () => {
      const fakeReq = new EventEmitter();
      (fakeReq as any).end = vi.fn();
      vi.mocked(httpRequest).mockImplementation((_url, _opts, _cb: any) => {
        process.nextTick(() => fakeReq.emit("error", new Error("ECONNREFUSED")));
        return fakeReq as any;
      });

      const client = new FingClient(mockConfig);
      await expect(client.getDevices()).rejects.toThrow(
        "Fing agent is not running or unreachable",
      );
    });

    it("throws on 401 unauthorized", async () => {
      const fakeReq = new EventEmitter();
      (fakeReq as any).end = vi.fn();
      vi.mocked(httpRequest).mockImplementation((_url, _opts, cb: any) => {
        const res = new EventEmitter() as IncomingMessage;
        res.statusCode = 401;
        res.statusMessage = "Unauthorized";
        res.resume = vi.fn();
        cb(res);
        return fakeReq as any;
      });

      const client = new FingClient(mockConfig);
      await expect(client.getDevices()).rejects.toThrow("Unauthorized");
    });

    it("throws a clear error when response is not valid JSON", async () => {
      const fakeReq = new EventEmitter();
      (fakeReq as any).end = vi.fn();
      vi.mocked(httpRequest).mockImplementation((_url, _opts, cb: any) => {
        cb(fakeResponse(200, "not json at all"));
        return fakeReq as any;
      });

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

      const fakeReq = new EventEmitter();
      (fakeReq as any).end = vi.fn();
      vi.mocked(httpRequest).mockImplementation((_url, _opts, cb: any) => {
        cb(fakeResponse(200, JSON.stringify(mockResponse)));
        return fakeReq as any;
      });

      const client = new FingClient(mockConfig);
      const result = await client.getPeople();

      expect(httpRequest).toHaveBeenCalledWith(
        expect.objectContaining({ pathname: "/1/people" }),
        expect.objectContaining({ insecureHTTPParser: true }),
        expect.any(Function),
      );
      expect(result.people).toHaveLength(1);
      expect(result.people[0].currentState).toBe("ONLINE");
    });
  });
});
