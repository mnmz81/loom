---
title: "Permission modes in Claude Code: when it asks and when it doesn't"
summary: "Six permission modes: Manual, acceptEdits, plan, auto, dontAsk and bypassPermissions. What each approves on its own, switching between them, how plan mode works, and what auto blocks."
date: 2026-11-28
tags: [claude-code, security]
series: { key: claude-code, order: 13 }
---

Checked against [Permission modes](https://code.claude.com/docs/en/permission-modes) and [Configure auto mode](https://code.claude.com/docs/en/auto-mode-config) on Claude Code 2.1.329.

## The six modes

| Mode | What runs without asking |
|---|---|
| `default` (shown as Manual) | Reading files in the working folders. Edits, shell and network ask |
| `acceptEdits` | Edits too, and `mkdir`, `touch`, `rm`, `mv`, `cp`, `sed` on paths inside the working folders |
| `plan` | Reading and exploring only. No source edits until you approve a plan |
| `auto` | A classifier checks every action before it runs and blocks the risky ones |
| `dontAsk` | Only pre-approved tools. Anything that would ask is denied |
| `bypassPermissions` | Everything, except `deny` rules and actions no mode approves on its own |

`Shift+Tab` cycles through `default`, `acceptEdits` and `plan`, plus `auto` when it's available. `dontAsk` isn't in the cycle; you get there only through a flag or settings.

```bash
claude --permission-mode plan
```

In settings: `{"permissions": {"defaultMode": "acceptEdits"}}`. The flag wins over the setting. A project settings file can't set `auto` or `bypassPermissions`, so a repo you clone can't turn them on for you.

## Plan mode

Claude reads, searches and asks questions, and at the end shows a plan. The approval options:

- **Yes, and use auto mode**: carries out the plan in auto mode.
- **Yes, manually approve edits**: carries it out, asking about each edit.
- **No, keep planning**: keep planning, with your comments.

`Ctrl+G` opens the plan in your editor, to fix it before approving. Plans are saved in `~/.claude/plans/`. Ways in: `Shift+Tab`, `--permission-mode plan`, or `/plan` at the start of the prompt.

Plan mode fits when many files change, when the requirement is unclear, or when you want to see the approach before anything changes.

## Auto

Since version 2.1.283, `auto` is the starting mode in the terminal and VS Code. `claude -p` and the Agent SDK start in `default`.

According to the docs, the classifier blocks by default:

- Download-and-run, such as `curl ... | bash`
- Production deploys and migrations
- `git push --force`, `git reset --hard`, `git clean -fd`
- `terraform destroy`
- Merging an unapproved PR, and writing to a secrets manager

And allows by default:

- Local file operations in the working folder
- Installing dependencies from a lock file
- Read-only HTTP requests
- Pushing to the repo's branches, except names that look like deploys

A broad rule like `Bash(*)` doesn't apply in auto, but narrow rules do. After 3 blocks in a row or 20 in total, auto pauses and goes back to asking. Recent blocks show in `/permissions`, where you can also approve them.

The docs say outright that auto doesn't guarantee safety. For points where you want to approve yourself, such as a push or opening a PR, add an `ask` rule:

```json
{ "permissions": { "ask": ["Bash(git push *)", "Bash(gh pr create *)"] } }
```

## Tuning auto

The classifier takes a prose description of your environment, in `~/.claude/settings.json` only (it ignores a project file):

```json
{
  "autoMode": {
    "environment": ["$defaults", "Source control: github.example.com/acme-corp and all repos under it"]
  }
}
```

`$defaults` keeps the built-in rules. There are also `allow`, `soft_deny` and `hard_deny`. `hard_deny` beats everything, and an explicit request from you can override only `soft_deny`. `claude auto-mode defaults` prints the defaults, and `/auto-mode-setup` helps draft the environment description.

## The two extremes

- **`dontAsk`** fits a script: whatever isn't pre-approved is denied, instead of waiting for an answer that won't come.

```bash
claude -p "run the test suite" --permission-mode dontAsk --allowedTools "Bash(npm test)" "Read"
```

- **`bypassPermissions`** (or `--dangerously-skip-permissions`) only inside a container or VM. On Linux and macOS it doesn't run as root.

In every mode, bypass included, `deny` rules apply. The `.git` and `.claude` folders are protected too: editing them asks, even in `acceptEdits`. The permission rules themselves are the subject of the next post.
