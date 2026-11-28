---
title: "Scheduling Claude Code: /loop, reminders, /goal and cloud tasks"
summary: "Repeat a prompt with /loop, a one-time reminder, /goal that works until a condition holds, cloud tasks with /schedule, and channels that bring Telegram or Discord into a session."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 23 }
---

Checked against [Scheduled prompts](https://code.claude.com/docs/en/scheduled-tasks), [Goals](https://code.claude.com/docs/en/goal), [Scheduled tasks](https://code.claude.com/docs/en/routines) and [Channels](https://code.claude.com/docs/en/channels) on Claude Code 2.1.329.

## Three ways to schedule

| Where | Runs on | Minimum interval | Needs |
|---|---|---|---|
| `/loop` | Your machine | A minute | An open session |
| Desktop tasks | Your machine | A minute | The app open |
| Cloud tasks | An Anthropic VM | An hour | Nothing. Runs with your machine off |

## /loop

```text
/loop 5m check the deploy and tell me when it's done
/loop check CI on this branch, and if it's red, fix it and push
/loop
```

- **With an interval**: runs every 5 minutes. Units: `s`, `m`, `h`, `d`.
- **Without an interval**: Claude picks each time when to check again, between a minute and an hour.
- **With nothing**: a built-in maintenance task that finishes open work, tends the branch's PR and cleans up. `.claude/loop.md` replaces it with your own instructions.

Stop a loop without an interval with `Esc` on an empty prompt. Stop a loop with an interval by asking Claude to cancel it. A recurring task expires after 30 days.

Tasks run only while Claude Code is open and idle, between turns. A missed run fires once when it's free, without catching up on everything it missed. `--resume` restores tasks with an interval, but not loops where Claude picks the timing.

## A one-time reminder

```text
remind me at 3pm to push the release branch
```

Claude creates a task that runs once and deletes itself. Behind it is a cron tool with a five-field expression, in local time. A task on `:00` or `:30` can run up to 90 seconds early, so for precision pick a minute such as `9:03`.

## /goal

`/goal` doesn't schedule; it keeps going: after each turn, a small model checks whether the condition holds, and if not, Claude keeps working.

```text
/goal all tests in test/auth pass and the lint step is clean, or stop after 20 turns
```

- A good condition is one measurable end state, with the check ("`npm test` exits 0") and the constraints ("no other test file is modified").
- The checker sees only what's in the conversation. It doesn't run commands.
- `/goal` with no argument shows the state, and `/goal clear` cancels.
- `/goal` doesn't change the permission mode. To run unattended, use auto.

It's built as a session-level Stop hook, so it isn't available when `disableAllHooks` is on. It also works without a session: `claude -p "/goal CHANGELOG.md has an entry for every PR merged this week"`.

## Cloud tasks

A saved setup of prompt, repos and connectors, running on Anthropic's infrastructure. Created at claude.ai/code/routines, in the Scheduled tab of the desktop app, or from the CLI:

```text
/schedule daily PR review at 9am
/schedule tomorrow at 9am, summarize yesterday's merged PRs
/schedule list
```

Three kinds of trigger, which can be combined:

- **A schedule**: no more than once an hour.
- **API**: a POST request with a token.
- **GitHub**: events such as an opened PR, a release or an issue, with filters.

Each run clones the repo fresh, and the work goes to branches starting with `claude/`. Runs start in auto mode. The feature needs a claude.ai login on Pro or above, and doesn't work with an API key or a cloud provider. It's in research preview.

## Channels

An MCP server that brings messages into an open session and can reply through it. There are official plugins for Telegram, Discord and iMessage. For Telegram:

```bash
claude --channels plugin:telegram@claude-plugins-official
```

Before that, install the plugin, set a bot token with `/telegram:configure`, and pair your account with `/telegram:access pair`. Only senders on the allowlist reach the session. Anyone on the list can also approve permission prompts, so don't add anyone you wouldn't hand the keyboard to. Channels needs Bun, and it's in research preview.
