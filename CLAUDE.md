# fing-mcp

MCP server for the Fing Local API. TypeScript, ESM, `@modelcontextprotocol/sdk`.

## Commands

```bash
npm run build      # compile TypeScript → dist/
npm test           # run vitest (13 tests)
npm run test:watch # watch mode
node dist/index.js # run the MCP server (requires config.json)
```

## Project Structure

```
src/
├── index.ts       # MCP server entry — reads config.json, registers 4 tools
├── client.ts      # FingClient — all HTTP calls, error handling
├── tools.ts       # createTools(client) — thin tool handlers
├── types.ts       # TypeScript interfaces (Device, Contact, etc.)
└── __tests__/
    ├── client.test.ts
    └── tools.test.ts
config.json        # gitignored — apiKey + baseUrl (copy from config.example.json)
openapi.json       # Fing Local API spec v1.1.0 (reference only)
```

## Configuration

`config.json` (gitignored):
```json
{
  "apiKey": "your-key",
  "baseUrl": "http://localhost:49090/1"
}
```

## Tools Exposed

| Tool | Input | Notes |
|------|-------|-------|
| `get_devices` | — | All network devices |
| `get_people` | — | All contacts + presence state |
| `is_device_online` | `name?` or `mac?` | Throws if neither provided |
| `who_is_home` | — | Only ONLINE contacts |

## Key Patterns

- `FingClient.request<T>()` — private generic that builds URL, wraps fetch + JSON parse in try/catch, accepts optional validator fn
- `createTools(client)` — factory returns all tool handlers; easy to mock in tests
- Config loaded in `index.ts` with try/catch → `process.stderr.write` + `process.exit(1)` on failure
- All MCP tool handlers catch errors and return them as text content blocks (never propagate)

## Adding a New Tool

1. Add method to `FingClient` in `src/client.ts`
2. Add handler to `createTools` in `src/tools.ts`
3. Write tests in `src/__tests__/tools.test.ts`
4. Register with `server.tool(...)` in `src/index.ts`
