---
title: "What Claude Code is and how it works"
summary: "Claude Code is an agent that reads your project, runs commands and edits files itself. The loop it works in, its tools, what it can reach, how to stop and steer it, and when another tool fits better."
date: 2026-11-28
tags: [claude-code, agents]
series: { key: claude-code, order: 1 }
---

Claude Code is an [agent](en/posts/ai-agents/): a model with tools, running in a loop until the task is done. Ask it to fix a failing test and it finds the files, reads them, edits, runs the tests and fixes again if needed, without you copying code back and forth into a chat.

Checked against [How Claude Code works](https://code.claude.com/docs/en/how-claude-code-works) and the [Overview](https://code.claude.com/docs/en/overview) on Claude Code 2.1.329.

## The loop: gather context, act, verify

The docs describe three phases that blend into each other:

1. **Gather context**: search for files, read code, check git state.
2. **Take action**: edit files, run commands.
3. **Verify results**: run tests or the build and see whether it worked.

![The Claude Code loop: gather context, take action and verify, and around again until the task is done](/images/claude-code-how-it-works/agentic-loop.svg)

There is no fixed script. Each step is chosen from what the previous one found. A question about the code may end after gathering context, while a bug fix goes through all three phases several times. The docs split it in two: a model that reasons, and tools that act. The layer that connects them is the harness (covered in depth in the [post on the harness](en/posts/ai-agent-harness/)).

## Its tools

| Category | What it does |
|---|---|
| Files | Read, edit, create and rename |
| Search | Find files by pattern, search content with regex |
| Execution | Shell commands, servers, tests, git |
| Web | Search the web, read docs and error messages |
| Code intelligence | Type errors after edits, jump to definition, find references. Needs a code intelligence plugin |

It also has tools to start [subagents](https://code.claude.com/docs/en/sub-agents) and to ask you questions. On top of the built-in tools you can add skills, MCP servers, hooks and plugins. Each gets its own post later in the series.

## What it can reach

When you run `claude` in a folder, it gets access to:

- **The project**: files in the folder and its subfolders. Files outside it only with your permission.
- **The terminal**: anything you can run from the command line, including build tools, `gh` and Docker.
- **Git state**: the branch, uncommitted changes and recent history. It commits only when asked.
- **`CLAUDE.md`** and auto memory: standing instructions for the project, loaded at the start of every session.
- **Extensions** you set up: MCP servers, skills, subagents.

That is the difference from editor autocomplete, which mostly sees the open file: Claude Code sees the whole project and can change several files at once.

## Stopping and steering

The loop is not closed to you:

- **`Esc`** stops at once. The running tool is cancelled and Claude waits for your next instruction.
- **Typing while it works**: the message is read as soon as the running tools finish, without stopping it.
- **`Esc` twice** opens `/rewind`: back to an earlier point in the conversation and in the files it edited.

Rewinding covers only files Claude edited. Actions on outside systems, such as a database, an API or a deploy, cannot be undone, which is why it asks before commands like that.

## Permission modes

What it does without asking is set by the permission mode, and `Shift+Tab` switches modes:

| Mode | What happens |
|---|---|
| Auto | A classifier reviews most actions in the background and blocks the risky ones instead of asking |
| Manual | Asks before editing files and before shell commands |
| Accept edits | Edits files and runs common file commands such as `mkdir` and `mv` without asking |
| Plan | Explores and proposes a plan, without editing source files |

Since version 2.1.283, Auto is the starting mode in the terminal and VS Code. On earlier versions it depends on the plan. Full details in the post on permission modes.

## Session and context

Every session starts with a clean context window. The window holds the conversation, the files read, command output, `CLAUDE.md` and the skills loaded. When it fills up, Claude Code compacts the conversation automatically, and instructions from early on can get lost. So standing rules go in `CLAUDE.md`, not into a chat message said once.

Sessions are saved locally in `~/.claude/projects/`, and you pick one up again with `claude --continue` or `claude --resume`.

## Where it runs

The same engine runs in the terminal, in VS Code and JetBrains, in the desktop app, in the browser at claude.ai/code, in the phone app and in CI. Settings, `CLAUDE.md` and MCP servers are shared by everything that runs on your machine. The differences between these places are the subject of post 3.

## When not to

- **A general question or prose**: a plain chat on claude.ai is cheaper and faster. Claude Code pays off when there is a project to read and commands to run.
- **A one-line change you already know**: faster to make it yourself.
- **A decision you need to understand**: you can ask it to explore and explain, but the decision and the code review are yours. Reviewing what it wrote has its own post.

Two tips from the docs: work with it as a conversation, and correct what you got instead of starting over. And give direction and context without dictating every step. The commands themselves are in the [slash commands cheat sheet](en/posts/claude-code-commands/). To change Claude Code from the inside, there is the [mods series](en/posts/claude-code-mods/).
