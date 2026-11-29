---
title: "Plugins in Claude Code: install, build and share"
summary: "A plugin bundles skills, subagents, hooks and MCP servers into one installable unit. Marketplaces, scopes, updates, a first plugin, converting .claude/, and what to check before installing."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 20 }
---

Checked against [Plugins overview](https://code.claude.com/docs/en/plugins/overview), [Install plugins](https://code.claude.com/docs/en/plugins/install), [Create a plugin](https://code.claude.com/docs/en/plugins/create) and [Security and trust](https://code.claude.com/docs/en/plugins/security) on Claude Code 2.1.329.

## What's in a plugin

```text
my-plugin/
├── .claude-plugin/plugin.json   # name, description, version
├── skills/<name>/SKILL.md       # runs as /my-plugin:<name>
├── agents/reviewer.md           # subagent my-plugin:reviewer
├── hooks/hooks.json             # same shape as "hooks" in settings
├── .mcp.json                    # MCP servers
└── bin/                         # added to the Bash tool's PATH
```

Only `plugin.json` sits inside `.claude-plugin/`. Components placed there don't load. The only required field in `plugin.json` is `name`, which becomes the prefix of the skills and subagents.

## Installing

Plugins come from a marketplace: a repo or folder with `.claude-plugin/marketplace.json`. The official marketplace, `claude-plugins-official`, is added automatically the first time you open a session in the terminal.

```bash
claude plugin install commit-commands@claude-plugins-official
claude plugin marketplace add your-org/plugins
claude plugin install formatter@your-org --scope project
```

Inside a session, `/plugin` opens the Discover, Installed and Marketplaces tabs. `/plugin install <name>@<marketplace>` shows the details and lets you pick a scope before installing.

| Scope | Where it's recorded | For whom |
|---|---|---|
| `user` (default) | `~/.claude/settings.json` | All your projects |
| `project` | `.claude/settings.json` | Everyone working on the repo |
| `local` | `.claude/settings.local.json` | Only you, in this repo |

## Managing

| Command | What it does |
|---|---|
| `claude plugin list` | Version, scope and status of every plugin |
| `claude plugin details <name>` | The components, and how many tokens they always take |
| `claude plugin disable <name>` | Turns it off without removing it |
| `claude plugin update <name>` | Updates one plugin |
| `claude plugin uninstall <name>` | Removes it |

Plugins from the official marketplace update themselves. Community and third-party ones don't. After a background update a notice appears, and `/reload-plugins` applies it without a restart.

## Building a first plugin

```bash
mkdir -p my-first-plugin/.claude-plugin my-first-plugin/skills/hello
claude plugin validate ./my-first-plugin
claude --plugin-dir ./my-first-plugin
```

A minimal `plugin.json`: `{"name": "my-first-plugin", "description": "...", "version": "1.0.0"}`. In `skills/hello/SKILL.md` write a regular skill, and in the session run `/my-first-plugin:hello`. `--plugin-dir` loads a plugin for one session without installing it, and `/reload-plugins` reloads after an edit. `claude plugin validate` prints `✔ Validation passed`, or a line per problem.

## Converting an existing .claude/

To move one repo's skills, subagents and hooks to another repo:

1. Copy `.claude/skills`, `.claude/agents` and `.claude/commands` into the plugin folder.
2. Move the `hooks` object from settings into `hooks/hooks.json`.
3. Test with `--plugin-dir`, then delete the originals.

Names change: `/deploy` becomes `/my-plugin:deploy`. A hook that exists both in settings and in the plugin runs twice, so delete the old copy.

To share, create a marketplace: a repo with a `marketplace.json` listing the plugins. Anyone who runs `marketplace add` on the repo can install from it.

## Before installing

A plugin runs code on your machine with your permissions, and Anthropic doesn't check the contents of plugins that aren't its own. What it can run:

- Hooks, which are shell commands on events.
- Local MCP servers and files in `bin/`.
- Mods, which are JavaScript inside Claude Code.
- Skills and subagents, which enter Claude's context as instructions.

Permission rules and the sandbox apply to Claude's tools, not to processes the plugin starts. Before installing, read `hooks/hooks.json`, `.mcp.json` and everything in `bin/`, and run `claude plugin details`. An auto-update can change files after you reviewed them. Remove a marketplace from someone you don't trust with `claude plugin marketplace remove`.
