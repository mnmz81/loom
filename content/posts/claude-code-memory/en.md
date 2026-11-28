---
title: "CLAUDE.md and memory: what Claude Code knows at the start of every session"
summary: "Where CLAUDE.md goes and in what order it loads, importing files with @, path-scoped rules in .claude/rules/, AGENTS.md, auto memory, and what belongs in the file and what doesn't."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 10 }
---

Checked against [How Claude remembers your project](https://code.claude.com/docs/en/memory) and [Explore the .claude directory](https://code.claude.com/docs/en/claude-directory) on Claude Code 2.1.329.

Every session starts with no memory of earlier sessions. What carries over is files: the `CLAUDE.md` you write, and the auto memory Claude writes.

## Where and in what order

| Level | Location | For whom |
|---|---|---|
| Organization | `/Library/Application Support/ClaudeCode/CLAUDE.md` on macOS | Every user on the machine |
| User | `~/.claude/CLAUDE.md` | All your projects |
| Project | `./CLAUDE.md` or `./.claude/CLAUDE.md` | Everyone working on the repo |
| Local | `./CLAUDE.local.md` | Only you. Add it to `.gitignore` |

At launch, Claude Code loads `CLAUDE.md` from the current folder and every folder above it and joins them, root first. A `CLAUDE.md` in a subfolder loads only when Claude reads, writes or edits a file in that folder. That way a monorepo can hold instructions per package without loading them all.

`/context all` shows which files loaded, under Memory files.

## What to write

`/init` scans the project and writes a starter file with build commands and conventions. If a `CLAUDE.md` exists, it suggests improvements instead of overwriting. From there, edit by hand.

Worth writing:

- Commands for checking: how to run tests, lint and the build.
- Misleading spots in the code: "the `legacy/` folder is unused, don't touch it".
- Decisions you can't see in the code: "no new dependencies without asking".

Not worth writing:

- What Claude finds by reading the code, such as the folder layout or the language.
- Rules that must never be broken. The file is guidance, not enforcement. Hooks and `deny` rules are for that.

The docs recommend under 200 lines per file. A long file takes more context, and Claude follows it less well. `/doctor prompt-audit` looks for outdated or conflicting content in instruction files.

## Importing with @

```markdown
See @README.md for the overview and @docs/api-conventions.md for API rules.

- Personal preferences: @~/.claude/my-project-notes.md
```

A relative path resolves from the importing file. Imports go up to four levels deep. An import inside a code span or code block is not loaded. Importing saves no context: the imported file loads in full, as if it were written in place.

## Path-scoped rules

Markdown files in `.claude/rules/` load like `CLAUDE.md`. With `paths` in the frontmatter, a rule loads only when Claude touches a matching file:

```markdown
---
paths: ["src/api/**/*.ts"]
---

Every handler validates input with the schema in src/api/schemas/.
```

`paths` is the only frontmatter field read. Personal rules for every project live in `~/.claude/rules/`.

## AGENTS.md

When the project has no `CLAUDE.md`, Claude Code reads `AGENTS.md`, the file other tools use. To keep one file for every tool, write a `CLAUDE.md` with a single line: `@AGENTS.md`. In `/config` → Project instructions you can load both, or just one.

## Auto memory

Claude saves things it learned on its own: your preferences, corrections you gave, facts about the project. It's on by default and stored in `~/.claude/projects/<project>/memory/`, with `MEMORY.md` as the index and topic files next to it.

- The first 200 lines or 25KB of `MEMORY.md` load at the start of every session. Topic files load when needed.
- `/memory` turns it on and off, opens the folder and lists the files.
- For one project: `"autoMemoryEnabled": false` in its settings.
- Memory is local to the machine. It doesn't go to the cloud, and subagents don't get it.

The files are plain Markdown. If Claude remembered something wrong, open it and fix it.

## What else is in .claude/

| Location | What's in it |
|---|---|
| `.claude/settings.json` | Settings and permissions shared with the repo |
| `.claude/settings.local.json` | Personal settings for the repo, outside git |
| `.claude/skills/`, `.claude/agents/` | The project's skills and subagents |
| `.mcp.json` (at the root) | Shared MCP servers |
| `~/.claude/` | The same at user level, plus `keybindings.json` and `projects/` |

Each has its own post later in the series.
