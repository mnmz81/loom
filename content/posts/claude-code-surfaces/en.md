---
title: "Where Claude Code runs: terminal, editor, desktop, cloud and phone"
summary: "The same engine runs in the terminal, VS Code and JetBrains, the desktop app, the cloud and the phone. What each gives you, what it lacks next to the CLI, and how to move a session between them."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 3 }
---

Checked against [Platforms and integrations](https://code.claude.com/docs/en/platforms) and [Remote Control](https://code.claude.com/docs/en/remote-control) on Claude Code 2.1.329.

## Comparison

| Where | Good for | What you get |
|---|---|---|
| CLI in the terminal | Terminal work, scripts, remote servers | Every feature. `claude -p` and the Agent SDK exist only here |
| VS Code (and Cursor) | Working from the editor | Inline diffs, `@` for files, plan review |
| JetBrains | IntelliJ, PyCharm, WebStorm | Diffs in the editor, selection sharing. Runs the CLI in the IDE terminal |
| Desktop (Code tab) | Visual review, several sessions side by side | Diffs, app preview, built-in terminal |
| Cloud (claude.ai/code) | Long tasks that need no steering | Runs on an Anthropic VM and keeps going with your computer off |
| Phone | Starting and following from afar | Cloud sessions, or driving a local session through Remote Control |
| CI | PR review, issue triage | GitHub Actions and GitLab CI/CD |

The desktop app and the editor extensions give up some CLI features in exchange for visual review. The docs don't list which.

## What is shared and what isn't

Everything that runs on your machine (CLI, editors, desktop) reads the same `~/.claude/` folder: the same settings, the same `CLAUDE.md` and the same MCP servers. Your plan's usage is shared across all of them.

A cloud session runs on another machine. It sees neither local files nor local MCP servers, only what is in the repo you connected. Cloud sessions always use the subscription, never an API key.

## Moving a session

| From | To | How |
|---|---|---|
| Terminal | Cloud | `claude --cloud "task description"` opens a new cloud session |
| Cloud | Terminal | `/teleport` inside a session, or `claude --teleport` from the shell |
| Terminal | Desktop | `/desktop` |
| Terminal | Phone | `/mobile` shows a QR code to download the app |
| Local | Browser or phone | `/remote-control` (or `/rc`) |

## Remote Control

A local session you can drive from claude.ai/code or the phone. The code and tools stay on your machine; only the control goes over the network. Three ways to turn it on:

```bash
claude --remote-control "my-project"
claude remote-control
```

The first opens a normal session with Remote Control on. The second runs a server that takes several sessions (up to 32 by default, `--capacity` changes it), and the spacebar shows a QR code. Inside an open session, `/rc` connects it with the whole conversation so far.

Requirements and limits:

- Available on Pro, Max, Ultra, Team and Enterprise, not with an API key. On Team and Enterprise an admin has to turn it on.
- The computer has to be on and `claude` has to be running.
- To connect every session automatically: `remoteControlAtStartup` in `settings.json`, or the matching option in `/config`.

Don't run `claude --resume` on a conversation still running on another machine: both processes would write to the same conversation. `--fork-session` opens a copy instead.

## So which one

- **Default**: the terminal, or your editor's extension if you want diffs inside the file.
- **Several tasks at once with easy review**: the desktop app.
- **A long task that doesn't need you**: the cloud. Check the PR when it's ready.
- **Away from the computer**: Remote Control for a session already running, or a new cloud session from the phone.

The [cheat sheet](en/posts/claude-code-commands/) also lists the session-moving commands, under Sessions.
