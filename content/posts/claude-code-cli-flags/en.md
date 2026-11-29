---
title: "claude on the command line: commands and flags"
summary: "What you can run with claude from the shell before a session opens: subcommands such as update, auth, doctor and purge, and flags for model, permissions, folders, tools, system prompt and -p."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 9 }
---

Checked against the [CLI reference](https://code.claude.com/docs/en/cli-reference) and `claude --help` on Claude Code 2.1.329. The slash commands inside a session are in the [cheat sheet](en/posts/claude-code-commands/). This post is about what you type in the shell.

## Ways to start

| Command | What it does |
|---|---|
| `claude` | Interactive session |
| `claude "explain this project"` | A session that starts with this prompt |
| `claude -p "query"` | Answers and exits, no session |
| `cat log \| claude -p "query"` | The command's output goes into the prompt |
| `claude -c` | Continues the last conversation in the folder |
| `claude -r name "query"` | Resumes a session by name or ID |

## Subcommands

| Command | What it does |
|---|---|
| `claude update` | Updates to the latest version |
| `claude install stable` | Reinstalls the native binary, from a channel or at a version |
| `claude auth status --text` | Who is logged in. Exit code 0 if logged in, 1 if not |
| `claude doctor` | Checks the install and settings, without opening a session |
| `claude mcp` | Manages MCP servers |
| `claude plugin` | Manages plugins |
| `claude agents` | A view of sessions running in the background |
| `claude purge` | Deletes a project's local state. `--dry-run` shows what would go |
| `claude setup-token` | A one-year token, for CI |
| `claude remote-control` | A Remote Control server |

## Session flags

| Flag | What it does |
|---|---|
| `--model sonnet` | Model for the session: `sonnet`, `opus`, `haiku`, `fable` or a full name |
| `--effort high` | Thinking level: `low` to `max` |
| `--permission-mode plan` | Starting mode: `manual`, `acceptEdits`, `plan`, `auto`, `dontAsk`, `bypassPermissions` |
| `--add-dir ../lib` | Another folder Claude can read and edit |
| `-w feature-auth` | Opens in an isolated git worktree |
| `-n auth-refactor` | A name for the session |
| `--chrome` | Connects to the Chrome browser |
| `--advisor opus` | An advisor model for this session |

`--add-dir` grants file access only. `CLAUDE.md` and most settings in the extra folder are not loaded.

## Flags for tools and instructions

| Flag | What it does |
|---|---|
| `--allowedTools "Bash(git log *)" "Read"` | Tools that run without asking |
| `--disallowedTools "Bash(rm *)"` | Blocks matching calls. A bare name removes the tool entirely |
| `--tools "Bash,Edit,Read"` | Limits the built-in tools to this list |
| `--append-system-prompt "..."` | Adds text to the end of the system prompt |
| `--system-prompt "..."` | Replaces the whole system prompt |
| `--mcp-config servers.json` | Loads MCP servers from a file |
| `--settings settings.json` | An extra settings file, or inline JSON |
| `--agents '{...}'` | Defines subagents in JSON |

`--append-system-prompt` almost always beats `--system-prompt`: replacing it also deletes Claude Code's instructions for working with its tools.

## Flags for `-p`

These work only in non-interactive mode:

| Flag | What it does |
|---|---|
| `--output-format json` | Output as `text`, `json` or `stream-json` |
| `--json-schema '{...}'` | JSON output that matches a schema |
| `--max-turns 5` | A limit on the number of steps |
| `--max-budget-usd 2` | Stops when estimated spend reaches the amount |
| `--fallback-model sonnet,haiku` | Models to try when the main one is overloaded |
| `--bare` | No hooks, skills, plugins, MCP, memory or `CLAUDE.md` |

```bash
git log --oneline -20 | claude -p "summarize these commits" --output-format json --max-turns 3
```

`--bare` helps in a script that has to behave the same on every machine, independent of personal settings. `--max-budget-usd` is a client-side estimate, not a billing cap. `-p` in CI has a post at the end of the series.

## Flags for problems

- **`--debug`**: a detailed log. `--debug='mcp,startup'` filters by category.
- **`--verbose`**: full output of every step.
- **`--safe-mode`**: starts without your customizations, to check whether one of them causes the problem.

## One flag to handle with care

`--dangerously-skip-permissions` equals `--permission-mode bypassPermissions`: Claude runs any command and edits any file without asking. `deny` rules still apply, but nothing else stops it. Use it only inside an isolated container or VM. Anywhere else, `auto` does most of the work without asking, with a classifier blocking the risky actions.
