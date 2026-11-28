---
title: "Subagents and worktrees in Claude Code"
summary: "A subagent is another Claude in its own context window that returns a summary. Built-in subagents, writing one in .claude/agents/, and worktrees that give each task its own copy of the repo."
date: 2026-11-28
tags: [claude-code, agents]
series: { key: claude-code, order: 21 }
---

Checked against [Custom subagents](https://code.claude.com/docs/en/sub-agents) and [Worktrees](https://code.claude.com/docs/en/worktrees) on Claude Code 2.1.329. The general idea of an agent that starts agents: [the post on agents](en/posts/ai-agents/).

## Why a subagent

A task that reads dozens of files fills the main context window. A subagent does it in its own window and returns only the summary, so the main conversation stays short. It doesn't see your conversation. It gets a system prompt, the delegation message, `CLAUDE.md` and a git status snapshot.

## The built-ins

| Name | What it does |
|---|---|
| Explore | Fast searching and reading, no edits. Levels: `quick`, `medium`, `very thorough` |
| Plan | Research for plan mode, read-only |
| general-purpose | Every tool, for complex tasks |

Claude picks a subagent by its `description`. You can also ask outright: "use a subagent to investigate how our auth system handles token refresh".

## A subagent of your own

A Markdown file in `.claude/agents/` (for the project) or `~/.claude/agents/` (for every project):

```markdown
---
name: code-reviewer
description: Reviews code for quality and best practices. Use after code changes.
tools: Read, Glob, Grep
model: sonnet
---

You are a code reviewer. When invoked, analyze the code and provide
specific, actionable feedback on quality, security, and best practices.
```

| Field | What it does |
|---|---|
| `name`, `description` | Required. Claude decides from `description` when to delegate |
| `tools` | The tool list. Without it, every tool |
| `model` | `sonnet`, `opus`, `haiku`, `fable`, a full name, or `inherit` |
| `permissionMode` | Its own permission mode |
| `skills` | Skills preloaded at start |
| `isolation: worktree` | Runs in its own temporary worktree |
| `memory` | Its own memory folder, at `user`, `project` or `local` level |
| `background: true` | Always runs in the background |

`model: haiku` saves money on simple tasks, and `tools: Read, Glob, Grep` makes a reviewer read-only. Changes to the file take effect within seconds. `claude plugin validate .claude/agents` checks the files.

## Starting one

- **Automatically**: Claude matches the task to the `description`.
- **In words**: "Use the code-reviewer subagent on the last commit".
- **With `@`**: `@agent-code-reviewer` in the prompt.
- **The whole session**: `claude --agent code-reviewer`.

Custom subagents that Claude starts run in the background by default, and their permission prompts show in the main session with their name. `/tasks` shows what's running. They nest up to three levels, with up to 20 subagents running at once.

To disable a subagent: `"deny": ["Agent(Explore)"]`.

## Worktrees

A worktree is another working copy of the same repo, on its own branch. Two tasks in parallel don't overwrite each other.

```bash
claude -w feature-auth
claude -w "#1234"
```

The first creates `.claude/worktrees/feature-auth/` on a branch called `worktree-feature-auth`. The second opens a worktree from PR 1234. Add `.claude/worktrees/` to `.gitignore`.

A new worktree doesn't include files in `.gitignore`, such as `.env`. `.worktreeinclude`, in `.gitignore` syntax, copies them:

```text
.env
.env.local
config/secrets.json
```

`node_modules` and other dependencies need installing again in each worktree.

By default the branch starts from the remote's up-to-date default branch. `{"worktree": {"baseRef": "head"}}` starts from the local HEAD, unpushed commits included.

## Cleanup

When you leave a worktree session, Claude Code checks for changes or new commits. A clean, unnamed worktree is deleted on its own. With a name, or when it holds work, it asks whether to keep it. `claude -p` does no cleanup; delete with `git worktree remove`.

`/batch` combines both: it splits a big change into 5 to 30 subagents, each in its own worktree. Parallel work at a larger scale is the next post.
