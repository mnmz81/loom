---
title: "Parallel work in Claude Code: agent view, teams and workflows"
summary: "Several Claude Code sessions at once: background sessions with claude agents, agent teams with a shared task list, and workflows that run dozens of subagents. When each fits, and the cost."
date: 2026-11-28
tags: [claude-code, agents]
series: { key: claude-code, order: 22 }
---

Checked against [Run agents in parallel](https://code.claude.com/docs/en/agents), [Agent view](https://code.claude.com/docs/en/agent-view), [Agent teams](https://code.claude.com/docs/en/agent-teams) and [Dynamic workflows](https://code.claude.com/docs/en/workflows) on Claude Code 2.1.329. Some features here are in research preview or experimental, and the commands may change.

## The options

| Way | What it gives you | When |
|---|---|---|
| Subagents | Workers inside one session that return a summary | A side task that would flood the context |
| Agent view | One screen for sessions running in the background | Several independent tasks you handed off |
| Agent teams | Sessions that coordinate, with tasks and messages | A project split into dependent parts |
| Dynamic workflows | A script that runs many subagents and checks results | Work bigger than a few subagents |

Every extra session uses its own tokens, so parallel work multiplies usage.

## Background sessions

```bash
claude --bg "investigate the flaky SettingsChangeDetector test"
claude --bg --name "flaky-test" "investigate the flaky SettingsChangeDetector test"
claude agents
```

`--bg` starts a session in the background and returns to the shell at once. `claude agents` opens a screen listing every session, each with a state: working, needs input, completed or failed. Every line you type at the bottom of the screen starts a new session.

| Key | What it does |
|---|---|
| `Enter` or `→` | Enters the session |
| `Space` | A peek, with a box to reply without entering |
| `←` on an empty prompt | Leaves a session back to the screen, or sends the current session to the background |
| `Ctrl+X` | Stops. Pressing again within two seconds deletes |
| `Ctrl+T` | Pins, so the process isn't stopped while idle |

From the shell: `claude attach <id>`, `claude logs <id>`, `claude stop <id>`, and `claude rm <id>`, which deletes the session and its worktree if it holds no work. Inside a session, `/bg` moves it to the background, and `/fork` opens a copy of it in the background.

Background sessions move into their own worktree under `.claude/worktrees/` before editing, so they don't collide. They run locally: they survive sleep and stop when the machine shuts down.

## Agent teams

Experimental, and off by default:

```json
{ "env": { "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1" } }
```

The main session is the team lead. Teammates are separate instances, each with its own context, sharing a task list and a mailbox. They message each other, and you can write to any of them directly. The docs suggest starting with 3 to 5 teammates, and 5 to 6 tasks each.

- **Display**: by default everything is in one terminal. `↑`/`↓` select a teammate and `Ctrl+T` shows the tasks. With tmux or iTerm2 each can get its own pane: `"teammateMode": "auto"`.
- **Quality gates**: the `TaskCompleted` and `TeammateIdle` hooks with `exit 2` send a task back to work.
- **Limits**: one team per session, no nested teams, and `/resume` and `/rewind` don't restore teammates.

## Workflows

A JavaScript script that Claude writes and runs in the background, starting subagents according to a plan. Intermediate results stay in the script's variables, and Claude's context gets only the final answer. That's how dozens or hundreds of agents can run.

```text
ultracode: audit every API endpoint under src/routes/ for missing auth checks
```

The word `ultracode` in the prompt (or "use a workflow") asks for a workflow. `/effort ultracode` turns it on for the whole session. Before running, Claude shows the script for approval, and `Ctrl+G` opens it to read. `/workflows` shows runs and phases: `p` pauses and resumes, `x` stops an agent or the whole run, `s` saves the script to `.claude/workflows/` as a reusable command.

- **Limits**: up to 16 agents in parallel, and 1,000 per run.
- **Cost**: above 25 agents or 1.5 million projected tokens, a warning appears.
- **Built in**: `/deep-research <question>` searches sources, cross-checks them and returns a cited report.

## How to choose

- **One task that reads a lot**: a subagent.
- **Several tasks that don't depend on each other**: `--bg` and `claude agents`, each in a worktree.
- **Parts that need to talk to each other**: a team.
- **The same action on hundreds of files, or a cross-check**: a workflow, or `/batch` for a mechanical change.
