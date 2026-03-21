// src/client.ts
import { request as httpRequest } from "http";
import { request as httpsRequest } from "https";
import type { DevicesResult, FingConfig, PeopleResult } from "./types.js";

export class FingClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: FingConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
  }

  private async request<T>(path: string, validator?: (data: unknown) => T): Promise<T> {
    const url = new URL(`${this.baseUrl}${path}?auth=${this.apiKey}`);
    const requester = url.protocol === "https:" ? httpsRequest : httpRequest;

    const body = await new Promise<string>((resolve, reject) => {
      const req = requester(
        url,
        { insecureHTTPParser: true },
        (res) => {
          if (res.statusCode === 401) {
            reject(new Error("Unauthorized — invalid Fing API key"));
            res.resume();
            return;
          }
          if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
            reject(new Error(`Fing API error: ${res.statusCode} ${res.statusMessage}`));
            res.resume();
            return;
          }
          let data = "";
          res.on("data", (chunk) => (data += chunk));
          res.on("end", () => resolve(data));
        },
      );
      req.on("error", () => {
        reject(new Error("Fing agent is not running or unreachable"));
      });
      req.end();
    });

    let data: unknown;
    try {
      data = JSON.parse(body);
    } catch {
      throw new Error("Fing API returned invalid JSON");
    }

    if (validator) {
      return validator(data);
    }
    return data as T;
  }

  async getDevices(): Promise<DevicesResult> {
    return this.request<DevicesResult>("/devices", (data) => {
      const result = data as DevicesResult;
      if (!Array.isArray(result.devices)) {
        throw new Error("Unexpected response shape from Fing API");
      }
      return result;
    });
  }

  async getPeople(): Promise<PeopleResult> {
    return this.request<PeopleResult>("/people", (data) => {
      const result = data as PeopleResult;
      if (!Array.isArray(result.people)) {
        throw new Error("Unexpected response shape from Fing API");
      }
      return result;
    });
  }
}
