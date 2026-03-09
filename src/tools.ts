// src/tools.ts
import type { FingClient } from "./client.js";
import type { DevicesResult, PeopleResult } from "./types.js";

interface IsDeviceOnlineInput {
  name?: string;
  mac?: string;
}

interface IsDeviceOnlineResult {
  found: boolean;
  online: boolean;
  device?: DevicesResult["devices"][number];
}

export function createTools(client: FingClient) {
  return {
    async get_devices(_args: Record<string, never>): Promise<DevicesResult> {
      return client.getDevices();
    },

    async get_people(_args: Record<string, never>): Promise<PeopleResult> {
      return client.getPeople();
    },

    async is_device_online(args: IsDeviceOnlineInput): Promise<IsDeviceOnlineResult> {
      if (!args.name && !args.mac) {
        throw new Error("is_device_online requires either 'name' or 'mac'");
      }
      const { devices } = await client.getDevices();
      const device = devices.find((d) => {
        if (args.mac) return d.mac.toLowerCase() === args.mac.toLowerCase();
        if (args.name) return d.name?.toLowerCase() === args.name.toLowerCase();
        return false;
      });

      if (!device) return { found: false, online: false };
      return { found: true, online: device.state === "UP", device };
    },

    async who_is_home(_args: Record<string, never>): Promise<{ people: PeopleResult["people"] }> {
      const { people } = await client.getPeople();
      return { people: people.filter((p) => p.currentState === "ONLINE") };
    },
  };
}
