// src/client.ts
import type { DevicesResult, FingConfig, PeopleResult } from "./types.js";

export class FingClient {
  private apiKey: string;
  private baseUrl: string;

  constructor(config: FingConfig) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
  }

  private async request<T>(path: string): Promise<T> {
    const url = `${this.baseUrl}${path}?auth=${this.apiKey}`;
    let response: Response;

    try {
      response = await fetch(url);
    } catch {
      throw new Error("Fing agent is not running or unreachable");
    }

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error("Unauthorized — invalid Fing API key");
      }
      throw new Error(`Fing API error: ${response.status} ${response.statusText}`);
    }

    return response.json() as Promise<T>;
  }

  async getDevices(): Promise<DevicesResult> {
    return this.request<DevicesResult>("/devices");
  }

  async getPeople(): Promise<PeopleResult> {
    return this.request<PeopleResult>("/people");
  }
}
