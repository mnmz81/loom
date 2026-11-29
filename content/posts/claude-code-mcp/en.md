---
title: "MCP in Claude Code: adding servers, scopes and /mcp"
summary: "Add an MCP server to Claude Code with claude mcp add, over HTTP or stdio, in three scopes. A shared .mcp.json, OAuth login, environment variables, Tool Search, resources, output limits and security."
date: 2026-11-28
tags: [claude-code, mcp]
series: { key: claude-code, order: 18 }
---

Checked against [Connect to MCP servers](https://code.claude.com/docs/en/mcp-quickstart) and [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp) on Claude Code 2.1.329. What MCP is and how the protocol works: [MCP: the Model Context Protocol](en/posts/ai-mcp/).

## Adding a server

```bash
claude mcp add --transport http claude-code-docs https://code.claude.com/docs/mcp
claude mcp add --transport http secure-api https://api.example.com/mcp --header "Authorization: Bearer your-token"
claude mcp add --env AIRTABLE_API_KEY=YOUR_KEY --transport stdio airtable -- npx -y airtable-mcp-server
```

- **`http`**: a remote server. The default for cloud servers.
- **`stdio`**: a local process. Everything after `--` is the command that starts it.
- **`sse`**: legacy. Claude Code tries HTTP first and falls back to SSE only when needed.

## Scopes

| Scope | Where it's stored | For whom |
|---|---|---|
| `local` (default) | `~/.claude.json`, under the project | You, in this project |
| `project` | `.mcp.json` at the repo root | Everyone working on the repo |
| `user` | `~/.claude.json` | You, in every project |

Choose with `-s project` when adding. The scope can't be changed later: remove and add again. When two servers share a name, local beats project, which beats user.

A shared `.mcp.json` looks like this:

```json
{
  "mcpServers": {
    "claude-code-docs": { "type": "http", "url": "https://code.claude.com/docs/mcp" },
    "playwright": { "type": "stdio", "command": "npx", "args": ["-y", "@playwright/mcp@latest"] }
  }
}
```

Keys don't go in a file that goes into git. `${VAR}` and `${VAR:-default}` expand from the environment in `command`, `args`, `env`, `url` and `headers`, and each key lives in the environment of whoever runs it. A server from `.mcp.json` waits for approval the first time you open a session.

## Managing

| Command | What it does |
|---|---|
| `claude mcp list` | Every server and its status |
| `claude mcp get github` | The details of one server |
| `claude mcp remove github` | Removes a server |
| `/mcp` | Inside a session: status, login, reconnect, disable for the project |

The statuses shown: `✔ Connected`, `! Needs authentication`, `✘ Failed to connect`, `⏸ Pending approval`. Connect a server that needs OAuth through `/mcp` → Authenticate, and a browser opens. `remove` deletes the token without revoking it on the server. To revoke, run `claude mcp logout <name>` first.

## Tool Search

With many servers, every tool's schema would take a big share of the context. Tool Search, on by default, loads only the tool names at the start, and a schema only when Claude needs that tool. `ENABLE_TOOL_SEARCH=false` loads everything upfront, and `"alwaysLoad": true` on a server exempts it.

## Resources and prompts

- **A resource**: `@github:issue://123` in a prompt puts in the content from the server, like `@` for a file.
- **A server's prompt**: shows up as a command, `/mcp__github__review_pr 123`.

## Limits

- **Output**: 25,000 tokens per tool response by default. `MAX_MCP_OUTPUT_TOKENS=50000` raises it. A bigger result is saved to a file.
- **Time**: `MCP_TIMEOUT` for starting a server (30 seconds), `MCP_TOOL_TIMEOUT` for a tool call, or `"timeout"` in milliseconds for one server. A call that runs past two minutes moves to the background.

## Security

Add only servers you trust. An MCP server runs with your permissions, and a server that fetches outside content, such as web pages or issues, can bring prompt injection into the context. In `claude -p`, the Agent SDK and the cloud, servers from `.mcp.json` load without asking. Run a repo you don't trust with `--strict-mcp-config`, which loads only what you pass in `--mcp-config`.

To approve a server's tools without permission prompts: `"allow": ["mcp__github__*"]`. For the wider risks: [AI security](en/posts/ai-security/).
