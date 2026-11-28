---
title: "The Claude Code extensions map: what to pick for which problem"
summary: "CLAUDE.md, rules, skills, subagents, hooks, MCP and plugins: what each is, when it loads, how much context it costs, and how to choose between them. An introduction to the next posts in the series."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 16 }
---

Checked against [Extend Claude Code](https://code.claude.com/docs/en/features-overview) on Claude Code 2.1.329.

## What there is

| Extension | What it is | Fits |
|---|---|---|
| `CLAUDE.md` | Context loaded in every conversation | Conventions, "always do X" |
| `.claude/rules/` | Like `CLAUDE.md`, scoped by path | Instructions for part of the code |
| Skill | Instructions or a workflow loaded when needed, or with `/name` | Reusable content, a recurring task |
| Subagent | Another Claude in its own context window, returning a summary | Isolation, parallel work |
| Hook | A script, HTTP request or prompt that runs on an event | An action that must happen every time |
| MCP | A connection to an outside service | A database, Slack, a browser |
| Plugin | A bundle of skills, hooks, subagents and MCP | Sharing across repos and people |
| Output style | Tone, format and role | Answer length, a non-engineering role |

## What it costs in context

| Extension | When it loads | Cost |
|---|---|---|
| `CLAUDE.md` | Session start, every request | The whole file, always |
| Skill | Description at session start, full content when used | Low. A skill only the user invokes costs nothing until invoked |
| MCP | Tool names at the start, schemas when needed | Low with Tool Search, on by default |
| Subagent | When it starts | In its own window. Only the summary comes back |
| Hook | When the event happens | Zero, unless it returns output |

The upshot: what's always needed goes in `CLAUDE.md`, and what's needed sometimes goes in a skill.

## How to decide

- **Guidance or a guarantee?** An instruction in `CLAUDE.md` or a skill is a request, not a guarantee. What must happen every time, such as formatting after an edit or blocking a file, goes in a hook or a `deny` rule.
- **Always or sometimes?** A rule true in every conversation goes in `CLAUDE.md`. A workflow you run now and then, or long reference material, goes in a skill.
- **Knowledge or access?** MCP gives access to an outside system. A skill teaches how to use it. They work together.
- **Context clogging up?** A task that reads many files goes to a subagent, and only the summary comes back.

The docs also give signs for when to move to the next tool:

| Sign | Step |
|---|---|
| Claude got the same convention wrong twice | Write it in `CLAUDE.md` |
| You type the same prompt again and again | A skill |
| You want something to happen every time | A hook |
| You need the same thing in a second repo | A plugin |

## When there are several of a kind

- **`CLAUDE.md`**: additive. All the files load together.
- **Skills**: by name. Organization beats user, which beats project.
- **Subagents**: organization, CLI flag, project, user, plugin.
- **MCP**: local beats project, which beats user.
- **Hooks**: they all run.

## Combinations

- **Skill and MCP**: an MCP server for the database, and a skill that explains the schema and which queries are allowed.
- **Hook and MCP**: after every edit, a hook sends a message to Slack through MCP.
- **`CLAUDE.md` and skills**: a short `CLAUDE.md` with the rules, and skills for the long workflows.

The next two posts: skills and MCP. After them, hooks, plugins and subagents. To change Claude Code itself, interface included, see the [mods series](en/posts/claude-code-mods/).
