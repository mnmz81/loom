---
title: "How to ask Claude Code: context, a check, and correcting early"
summary: "Three rules from the docs: tell Claude what it can't see, give it a check to run, enforce rules in settings. Specific prompts, an interview before a big task, and when to start over."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 4 }
---

Checked against [Best practices](https://code.claude.com/docs/en/best-practices) and [Common workflows](https://code.claude.com/docs/en/common-workflows) on Claude Code 2.1.329.

The docs sum it up in three rules: tell Claude what it can't see, give it a check to run, and enforce in settings whatever must never happen.

## Tell it what it can't see

A vague prompt makes it guess. A good one says where, what the symptom is and how you'll know it works:

| Vague | Specific |
|---|---|
| Fix the login bug | Login fails after the token expires. Look in `src/auth/`, write a failing test first, then fix it |
| Add a calendar widget | Add a calendar widget following the pattern in `HotDogWidget.php`, no new libraries |

Ways to give context:

- **`@` and a path**: `@src/utils/auth.js` puts the file's contents into the prompt.
- **An image**: `Ctrl+V` pastes a screenshot (`Cmd+V` in iTerm2, `Alt+V` on Windows), or drag a file in.
- **A pipe**: a command's output straight into the prompt.

```bash
cat error.log | claude -p "what's going on here"
```

Before writing anything into `CLAUDE.md`, the docs suggest a test: can Claude find it by reading the code, and would it actually look? If both answers are yes, leave it out.

## Give it a way to check itself

A Claude that can run a check fixes itself. Without one, it stops when the code looks right to it. Add how to check to the prompt:

> Run the auth tests after the change, and keep going until they pass.

And ask for evidence: the command's output or a screenshot, not just "it works". For a long task, `/goal` sets a completion condition it keeps working towards until it holds:

```text
/goal all tests in tests/auth pass and lint is clean
```

## Enforce in settings, not prompts

Prompts, `CLAUDE.md` and skills are guidance. The model usually follows them, but nothing guarantees it. Hooks, `deny` rules and managed settings are enforced by Claude Code itself, so use them for anything that must never happen, such as reading `.env` or touching `migrations/`. Each has its own post later in the series.

Thinking depth has its own setting too: `/effort`. Wording like "think step by step" is just text. What does help in a prompt is setting the scope. For example: "Build the settings page from the mockup. Be ambitious: empty and error states, saving wired up, keyboard navigation, not just the layout".

## A big task: an interview before code

When the requirement isn't clear to you yet, ask Claude to interview you:

> I want to add rate limiting to the public API and haven't thought it through yet. Interview me until you could write a spec, then write it to `SPEC.md`.

Then open a new session and build from `SPEC.md`. The new session starts with a clean context window, and the spec gives it everything it needs. To explore before changing anything, turn on plan mode with `Shift+Tab` until `⏸ plan mode on` shows.

## Correct early

- **`Esc`** stops it and keeps what's done. Stopping early beats fixing later.
- **`/rewind`** (or `Esc` twice) goes back to before the mistake.
- **After two corrections that didn't work**: `/clear` and a better prompt. The context is full of failed attempts by then, and Claude keeps getting caught on them.

More patterns the docs warn about:

- Rules in capitals or marked IMPORTANT make Claude over-apply them.
- A `CLAUDE.md` so long that the important instructions get lost.
- A wrong assumption nobody checked. Read the plan before approving it.

## Prompts that work

From the docs, as starting points:

```text
give me an overview of this codebase
trace the login process from front-end to database
run the new tests and fix any failures
use a subagent to investigate how our auth system handles token refresh
```

The subagent in the last prompt reads files in its own context window and returns only a summary, so the main window stays free. Subagents have their own post later in the series.
