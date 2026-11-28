---
title: "settings.json and permission rules in Claude Code"
summary: "Where the settings files live and which wins, and how to write allow, ask and deny rules: Bash syntax with wildcards and compound commands, Read and Edit paths, domains, MCP and subagents."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 14 }
---

Checked against [Settings](https://code.claude.com/docs/en/settings) and [Configure permissions](https://code.claude.com/docs/en/permissions) on Claude Code 2.1.329.

## The files

| File | Scope | In git? |
|---|---|---|
| Managed settings (MDM or server) | The organization. Wins over everything | — |
| `--settings` on the command line | This session | — |
| `.claude/settings.local.json` | You, in this repo | No. Added to excludes automatically |
| `.claude/settings.json` | Everyone working on the repo | Yes |
| `~/.claude/settings.json` | You, in every project | — |

The table's order is the priority order, highest first. A single value, such as `model`, comes from the highest file that sets it. Lists, such as `permissions.allow`, merge across all the files. `~/.claude.json` is a different file: account, MCP servers and internal state.

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm run lint)", "Bash(npm run test *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

The `$schema` gives autocomplete in the editor. The file is plain JSON, no comments and no trailing commas. `/config` changes most settings from inside the session, `/status` shows which file each setting came from, and `claude doctor` lists rejected values.

## Evaluation order

`deny`, then `ask`, then `allow`. The first matching rule decides, however specific it is. `Bash(aws *)` in `deny` beats `Bash(aws s3 ls)` in `allow`, and an `ask` rule asks even if there's a more specific `allow`.

Claude Code itself enforces the rules, not the model. A bare tool name in `deny`, such as `"WebFetch"`, removes the tool entirely.

## Bash

| Rule | Matches | Doesn't match |
|---|---|---|
| `Bash(npm run build)` | Exactly this command | `npm run build --watch` |
| `Bash(npm run *)` | `npm run test --watch`, `npm run` | `npm install` |
| `Bash(ls *)` | `ls -la`, `ls` | `lsof` |
| `Bash(* --version)` | Any program with `--version` | |

- **Compound commands** split on `&&`, `||`, `;`, `|` and newlines, and each part needs its own approval. `Bash(npm test)` doesn't approve `npm test && rm -rf build`.
- **Wrappers** such as `timeout`, `nice` and `nohup` are stripped before matching. `npx` and `docker exec` are not.
- **Read-only commands** such as `ls`, `cat`, `grep` and `git log` run without asking even with no rule.

A Bash rule is not a firewall. `Bash(curl *)` in `deny` doesn't stop `/usr/bin/curl` or `sh -c 'curl ...'`. For real enforcement there's the sandbox, the subject of the next post.

## Files

`Read` and `Edit` take `.gitignore`-style paths:

| Written as | What it refers to |
|---|---|
| `Read(.env)` | `.env` at any depth, like `**/.env` |
| `Read(./src/**)` | Relative to the current folder |
| `Read(/docs/**)` | Relative to the project root, in a project settings file |
| `Read(~/.ssh/**)` | Relative to the home folder |
| `Read(//etc/hosts)` | An absolute path |

`Edit` covers every editing tool, and a `deny` on `Read` also blocks editing that path. But a `deny` on `Read` doesn't stop a `grep -r` from Bash or a script that opens the file. `.claudeignore` does nothing.

## Other kinds

- **`WebFetch(domain:docs.python.org)`**: a domain it may fetch from.
- **`mcp__github__*`**: every tool of one MCP server. `"mcp__*"` in `deny` removes every MCP tool.
- **`Agent(Explore)`** in `deny`: disables a subagent.
- **`Skill(deploy)`**: approves or blocks a skill.

## Approving as you work

When a permission prompt appears, "Yes, and don't ask again" saves a rule in `.claude/settings.local.json`. `/permissions` lists every rule and which file it came from, and lets you add and delete. `/fewer-permission-prompts` suggests an `allow` list based on the commands you ran before.

`additionalDirectories` (or `--add-dir`) grants file access to another folder, without loading skills or `CLAUDE.md` from it. `allow` rules from a project file take effect only after you confirm you trust the folder. `deny` and `ask` apply at once.
