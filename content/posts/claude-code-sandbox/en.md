---
title: "The sandbox in Claude Code: limits for files and network"
summary: "The sandbox limits Claude Code's Bash commands at the OS level: writes only in the working folder, network only to allowed domains. Turning it on, what it misses, and when to use a container."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 15 }
---

Checked against [Sandboxing](https://code.claude.com/docs/en/sandboxing) and [Sandbox environments](https://code.claude.com/docs/en/sandbox-environments) on Claude Code 2.1.329.

Permission rules check a command's text, and they're easy to get around, as the previous post showed. The sandbox works at the OS level: even if a command passes the rules, it can't write outside the allowed folders or connect to a server you didn't allow.

## What it limits

The sandbox applies to Bash, PowerShell and every process they start:

- **Writes**: only in the working folder, the user's temp folder and folders you added with `--add-dir`.
- **Reads**: almost the whole machine, by default including `~/.ssh` and `~/.aws/credentials`, unless you block them.
- **Network**: no direct access. Every connection goes through a proxy that checks `allowedDomains`, which starts empty.

## Operating systems

| System | Mechanism |
|---|---|
| macOS | Seatbelt, built in |
| Linux and WSL2 | bubblewrap and socat. Install with `sudo apt-get install bubblewrap socat` |
| Native Windows, WSL1 | Not supported |

## Turning it on

`/sandbox` opens a panel with mode, overrides and config, and saves to `.claude/settings.local.json`. Or straight in settings:

```json
{
  "sandbox": {
    "enabled": true,
    "filesystem": { "allowWrite": ["~/.kube", "/tmp/build"] },
    "network": { "allowedDomains": ["github.com", "*.npmjs.org"] }
  }
}
```

There are two modes. In auto-allow, commands running inside the sandbox don't ask, except for `deny` rules and specific `ask` rules such as `Bash(git push *)`. In regular, every command goes through the normal permission flow.

To check it works:

```bash
touch ~/sandbox-probe
curl --noproxy '*' https://example.com
```

The first should fail with `Operation not permitted` on macOS, or `Read-only file system` on Linux. The second should fail with `Could not resolve host`.

## Blocking reads of secrets

```json
{
  "sandbox": {
    "enabled": true,
    "credentials": {
      "files": [{ "path": "~/.ssh", "mode": "deny" }, { "path": "~/.aws/credentials", "mode": "deny" }],
      "envVars": [{ "name": "GITHUB_TOKEN", "mode": "deny" }]
    }
  }
}
```

`mode` can be `deny` or `mask`. A stricter option is `"denyRead": ["~/"]` with `"allowRead": ["."]`, which allows reading only the project.

## Exceptions

- **`excludedCommands`**: commands that run outside the sandbox, for example `["docker compose *"]`.
- **A command that failed because of the sandbox**: Claude can ask to rerun it without the sandbox, and a "Bash command (unsandboxed)" prompt appears. `"allowUnsandboxedCommands": false` removes that option.
- **`failIfUnavailable`**: Claude Code won't start if the sandbox isn't available, instead of silently running without it.

## What it doesn't cover

- Claude's own tools, Read, Edit, Write and WebFetch, and also MCP servers and hooks. Only permission rules apply to them.
- Commands you run with `!` at the prompt.
- Unix sockets such as `/var/run/docker.sock`, which give access to the host.
- The proxy doesn't inspect TLS, so domain fronting is possible.

## When you need more

To isolate all of Claude Code and not just Bash, there are a few options:

| Environment | What it isolates |
|---|---|
| Sandbox runtime (`srt claude`) | The whole process, including file tools, MCP and hooks. In beta |
| Dev container | A container with a firewall. The Claude Code repo has an example to copy into `.devcontainer/` |
| VM | The strongest isolation |
| Cloud | An Anthropic VM, per session |

Run `--dangerously-skip-permissions` only in one of these environments, never on the machine itself.
