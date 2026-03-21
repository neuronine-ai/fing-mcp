# fing-mcp

An MCP server for the [Fing Local API](https://www.fing.com/), letting Claude query your local network — which devices are online, who is home, and more.

Works with any Fing monitoring agent: **Fing Desktop**, **Fing Agent**, or **Fingbox**.

## Tools

| Tool | Description |
|------|-------------|
| `get_devices` | List all network devices with status, IPs, name, make, and model |
| `get_people` | List all contacts and their online/offline presence state |
| `is_device_online` | Check if a specific device is online by name or MAC address |
| `who_is_home` | Return only contacts currently marked as ONLINE |

## Prerequisites

- [Node.js](https://nodejs.org/) 18 or later
- A Fing monitoring agent running on your network:
  - [Fing Desktop](https://www.fing.com/products/fing-desktop) (Windows/macOS/Linux)
  - [Fing Agent](https://www.fing.com/products/fing-agent) (Raspberry Pi / Linux)
  - [Fingbox](https://www.fing.com/products/fingbox)
- A Fing API key (see below)

## Getting Your Fing API Key

1. Open Fing Desktop (or the Fing app)
2. Go to **Settings → Integrations → Local API**
3. Enable the Local API and copy your API key
4. Note the port — default is `49090`

## Installation

```bash
git clone https://github.com/neuronine-ai/fing-mcp.git
cd fing-mcp
npm install
npm run build
```

## Configuration

Copy the example config and add your API key:

```bash
cp config.example.json config.json
```

Edit `config.json`:

```json
{
  "apiKey": "your-fing-api-key-here",
  "baseUrl": "http://localhost:49090/1"
}
```

`config.json` is gitignored — your key will never be committed.

## Claude Code Integration

Add to your Claude Code MCP settings (usually `~/.claude.json` or via the `/mcp` command):

```json
{
  "mcpServers": {
    "fing": {
      "command": "node",
      "args": ["/absolute/path/to/fing-mcp/dist/index.js"]
    }
  }
}
```

Restart Claude Code. You can verify the tools are available by asking:

> "What Fing tools do you have available?"

## Example Usage

> "What devices are currently on my network?"

> "Is my NAS online?"

> "Who is home right now?"

> "Is the device with MAC AA:BB:CC:DD:EE:FF connected?"

## Development

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Build
npm run build
```

## Project Structure

```
src/
├── index.ts       # MCP server entry point, tool registration
├── client.ts      # FingClient — HTTP calls and error handling
├── tools.ts       # Tool handlers (delegate to FingClient)
├── types.ts       # TypeScript types matching the Fing API schema
└── __tests__/
    ├── client.test.ts
    └── tools.test.ts
config.example.json  # Copy to config.json and add your API key
openapi.json         # Fing Local API OpenAPI spec (v1.1.0, reference)
```

## Known Issues

### Fing API HTTP compliance

The Fing Local API returns HTTP responses with invalid header characters. Node.js's native `fetch` (which uses a strict HTTP parser) rejects these with `HPE_INVALID_HEADER_TOKEN`, even though tools like `curl` work fine. This server uses Node's `http.request` with `insecureHTTPParser: true` to work around the issue. If you fork this project and switch to `fetch` or `axios`, you will likely hit the same problem.

## License

MIT
