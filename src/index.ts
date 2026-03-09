import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { readFileSync } from "fs";
import { resolve, dirname } from "path";
import { fileURLToPath } from "url";
import { FingClient } from "./client.js";
import { createTools } from "./tools.js";
import type { FingConfig } from "./types.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

let config: FingConfig;
try {
  const configPath = resolve(__dirname, "../config.json");
  config = JSON.parse(readFileSync(configPath, "utf-8"));
} catch (err) {
  process.stderr.write(`Failed to load config.json: ${err instanceof Error ? err.message : err}\n`);
  process.exit(1);
}

const client = new FingClient(config);
const tools = createTools(client);

const server = new McpServer({
  name: "fing-mcp",
  version: "1.0.0",
});

server.tool("get_devices", "List all devices on the network with their status, IPs, name, and type", {}, async () => {
  try {
    const result = await tools.get_devices({});
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    return { content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }] };
  }
});

server.tool("get_people", "List all contacts/people and their online/offline presence state", {}, async () => {
  try {
    const result = await tools.get_people({});
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    return { content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }] };
  }
});

server.tool(
  "is_device_online",
  "Check if a specific device is currently online. Provide either name or mac address.",
  {
    name: z.string().optional().describe("Device name (case-insensitive)"),
    mac: z.string().optional().describe("Device MAC address (e.g. 00:11:22:33:44:55)"),
  },
  async (args) => {
    try {
      const result = await tools.is_device_online(args);
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (err) {
      return { content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }] };
    }
  }
);

server.tool("who_is_home", "Return only the people/contacts currently marked as ONLINE", {}, async () => {
  try {
    const result = await tools.who_is_home({});
    return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
  } catch (err) {
    return { content: [{ type: "text", text: `Error: ${err instanceof Error ? err.message : String(err)}` }] };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
