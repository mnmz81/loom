---
title: "Skills in Claude Code: teaching it how you work"
summary: "A skill is a folder with SKILL.md that loads when needed or with /name. Where it goes, the key frontmatter fields, arguments, injecting a command's output, supporting files, and the built-in skills."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 17 }
---

Checked against [Extend Claude with skills](https://code.claude.com/docs/en/skills) on Claude Code 2.1.329. The general idea, and how skills work outside Claude Code too, is in the post [Computer use and Agent Skills](en/posts/ai-computer-use-skills/).

## Where

| Level | Location | For whom |
|---|---|---|
| Personal | `~/.claude/skills/<name>/SKILL.md` | All your projects |
| Project | `.claude/skills/<name>/SKILL.md` | This repo, through git |
| Subfolder | `<dir>/.claude/skills/<name>/SKILL.md` | Loads when Claude touches the folder |
| Plugin | `<plugin>/skills/<name>/SKILL.md` | Invoked as `/plugin-name:skill-name` |

The folder name is the command name: `.claude/skills/deploy/SKILL.md` gives `/deploy`. Old files in `.claude/commands/<name>.md` still work, with the same frontmatter.

## A first skill

`~/.claude/skills/summarize-changes/SKILL.md`, from the docs:

```markdown
---
description: Summarizes uncommitted changes and flags anything risky. Use when the user asks what changed, wants a commit message, or asks to review their diff.
---

## Current changes

!`git diff HEAD`

## Instructions

Summarize the changes above in two or three bullet points, then list any risks you notice such as missing error handling, hardcoded values, or tests that need updating. If the diff is empty, say there are no uncommitted changes.
```

`/summarize-changes` runs it. Because of the `description`, Claude can also load it on its own when someone asks "what did I change?". The line `` !`git diff HEAD` `` runs before Claude sees the file, and its output replaces it. So the skill starts with the diff already in, with no extra step.

## The key frontmatter fields

| Field | What it does |
|---|---|
| `description` | When to use it. Claude decides from it whether to load the skill |
| `disable-model-invocation: true` | Only `/name` runs it. For skills with side effects, such as deploy |
| `user-invocable: false` | Hidden from the `/` menu. Only Claude loads it |
| `allowed-tools` | Tools that run without asking, in the turn the skill was invoked |
| `argument-hint` | A hint for arguments in autocomplete |
| `context: fork` | Runs the skill in a subagent, in a separate context window |
| `model`, `effort` | Model and thinking level for this skill |
| `paths` | Loads automatically only when working on matching files |

`description` is the most important field. It loads in every session, and it's what Claude sees when deciding. Write what the skill does and when to use it, in words a user would actually say.

## Arguments

`/fix-issue 123` passes `123` to `$ARGUMENTS`. `$0`, `$1` and so on are positional arguments. If the file has no placeholder, the arguments are appended at the end. `${CLAUDE_SKILL_DIR}` is the skill folder's path, for example to run a script that sits next to it.

## Supporting files

`SKILL.md` stays short, under 500 lines, and points to files next to it: `reference.md` for long material, `examples.md` for examples, `scripts/` for scripts. Claude reads them only when needed, so long reference material costs no context until it's needed.

## Built-in skills

Some Claude Code commands are skills that ship with it, among them `/code-review`, `/simplify`, `/batch`, `/loop`, `/debug`, `/verify`, `/run` and `/claude-api`. `skillOverrides` in settings changes how each skill behaves:

```json
{ "skillOverrides": { "code-review": "user-invocable-only", "auto-mode-setup": "off" } }
```

The values are `on`, `name-only`, `user-invocable-only` and `off`.

## When a skill

When the same prompt keeps coming back, when there's a workflow with a few fixed steps, or when there's reference material needed only sometimes. What's true in every conversation belongs in `CLAUDE.md`, and what must happen every time belongs in a hook. To share skills across repos, package them in a plugin.
