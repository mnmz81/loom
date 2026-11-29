---
title: "Sessions in Claude Code: continue, name, branch and export"
summary: "Every Claude Code conversation is a saved session. Continue the last one or pick from a list, name it, branch it with /branch, find it by PR, export it, and where transcripts live."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 7 }
---

Checked against [Manage sessions](https://code.claude.com/docs/en/sessions) on Claude Code 2.1.329.

## Continuing

| Command | What it opens |
|---|---|
| `claude --continue` (or `-c`) | The last session in the current folder |
| `claude --resume` (or `-r`) | A list to pick from |
| `claude --resume auth-refactor` | A session by name or ID |
| `claude --from-pr 123` | Sessions linked to that PR |
| `/resume` | Switch to another session from an open one |

A session gets linked to a PR when Claude opens it with `gh pr create` or `glab mr create`. In the list you can also paste a PR link to find its session.

Some flags aren't kept on resume, among them `--add-dir`, `--settings`, `--mcp-config` and `--allowedTools`. Pass them again.

## Naming

A fixed name lets you return to a session without searching:

```bash
claude -n auth-refactor
claude --resume auth-refactor
```

Inside a session: `/rename auth-refactor`. `/clear release-prep` names the session you leave and opens a new one. Without a name, a small model writes a title from the first prompt, but the default display name, something like `my-app-3f`, doesn't work with `--resume`.

## The list

| Key | What it does |
|---|---|
| `Enter` | Opens the session |
| `Space` | Preview |
| `Ctrl+R` | Rename |
| `/` or just type | Search |
| `Ctrl+A` | Every project on the machine |
| `Ctrl+B` | Only the current branch |
| `Ctrl+W` | Every worktree of the repo |

## Branching

To try another approach without losing the current one:

```text
/branch try-streaming-approach
```

The new session starts with the whole conversation so far, and the original stays. Go back to it with `/resume` and its name. From the shell, `claude --continue --fork-session` does the same. Permissions you approved carry over with `/branch`, but a new process with `--fork-session` asks again.

Don't open the same session in two terminals at once: both would write to the same conversation. Add `--fork-session` to each.

## Exporting

`/export` opens a menu that copies the conversation to the clipboard or saves it as text. `/export notes.txt` writes straight to a file, and since version 2.1.327 the file must not exist yet.

For scripts there is JSON output:

```bash
claude -p --resume auth-refactor --output-format json "summarize what we changed" | jq -r '.result'
```

## Where it's stored

Each session is a file `~/.claude/projects/<project>/<session-id>.jsonl`. The `<project>` name is the folder path with every character that isn't a letter or digit replaced by `-`. The format is internal and changes between versions, so the docs advise against parsing it. Hooks and the status line get a `transcript_path` field that points to the file.

- **Keeping**: `cleanupPeriodDays` in `settings.json`, 30 days by default.
- **Deleting**: `claude purge` deletes a project's transcripts and state.
- **Not saving at all**: `--no-session-persistence` with `claude -p`.
- **Another folder**: `CLAUDE_CONFIG_DIR` moves all of `~/.claude` elsewhere.

Transcripts are plain text, and everything that went through the conversation is in them, command output included. Anyone who pastes secrets into a conversation will find them there.

Sessions from `claude -p` and the Agent SDK don't show in the list or in `--continue`, but you can open them by ID. Background sessions and `claude agents` are the subject of a later post in the series.
