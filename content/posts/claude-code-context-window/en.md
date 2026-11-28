---
title: "The context window in Claude Code: /context, /compact, /clear and the cache"
summary: "What fills the context window, how /context shows it, what survives compaction and what is lost, when to /clear, and how prompt caching works and what breaks it."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 11 }
---

Checked against [Explore the context window](https://code.claude.com/docs/en/context-window) and [Prompt caching](https://code.claude.com/docs/en/prompt-caching) on Claude Code 2.1.329.

## What fills the window

Everything Claude sees in a turn sits in one window: the system prompt, `CLAUDE.md`, auto memory, MCP server tool names, skill descriptions, every file read, command and hook output, and the whole conversation. With every message all of it is sent to the model again.

On most current models the window is a million tokens. On models whose default is 200K, the `[1m]` suffix, for example `/model opus[1m]`, asks for the large window.

```text
/context
```

Shows how much each category takes, which `CLAUDE.md` and memory files loaded, and suggestions for saving space.

## Compaction

Near the limit, Claude Code compacts the conversation: it replaces it with a summary and carries on. You can also compact yourself, with guidance on what to keep:

```text
/compact focus on the auth bug fix and keep the test commands
```

| Survives | Comes back when needed | Is lost |
|---|---|---|
| The system prompt and output style | Subfolder `CLAUDE.md` files | Instructions said only in the conversation |
| The root `CLAUDE.md` and memory, re-read from disk | Rules with `paths` | Context added by hooks |
| The plan from plan mode, and invoked skills (up to 5,000 tokens each) | | |
| Up to five recent files Claude read or edited | | |

The upshot: what must survive goes in `CLAUDE.md`, not in a message. Background commands and subagents keep running.

To control automatic compaction: `autoCompactEnabled` turns it off, and `autoCompactWindow` (or `/autocompact 500k` for the session) sets when it starts. Another option is `/rewind` and "Summarize from here", which summarizes only part of the conversation.

## When to /clear

The docs say: when you switch to unrelated work. An old conversation costs tokens on every message, and Claude can get confused by it. `/clear` opens a new conversation, and the old one is kept for `/resume`. Rule of thumb: new task, new conversation.

Other ways to save context:

- **A subagent** for a wide search: it reads in its own window and returns only a summary.
- **A short `CLAUDE.md`**, and rules in `.claude/rules/` with `paths` that load only when needed.
- **MCP servers**: Tool Search, on by default on models that support it, loads tools only when needed.

## Prompt caching

Most of what's sent with each message is identical to the previous one, so it's cached. A cache read costs far less than regular input. The cache lives five minutes, and every hit resets the timer. On a subscription, within plan usage, the main session gets an hour by default. With an API key or a cloud provider, five minutes. `promptCacheTtl` changes it.

| Breaks the cache | Doesn't break it |
|---|---|
| Switching model with `/model` | Editing files in the repo |
| Turning fast mode on or off | Editing `CLAUDE.md` mid-session |
| Changing effort on most models | Changing permission mode |
| Connecting an MCP server with Tool Search off | Changing output style |
| Denying a whole tool, such as `Bash` | Invoking a skill, `/rewind`, a subagent |
| Compaction, and a Claude Code upgrade | `/advisor` |

Editing `CLAUDE.md` mid-session doesn't break the cache, because the file is read at the start of the session. The change takes effect only after `/clear`, `/compact` or a restart.

The docs' advice: pick model, effort and fast mode at the start of the session, and compact at natural breaks. `/usage` shows the cache state, and after a miss it names the likely cause.
