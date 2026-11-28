---
title: "Checkpoints and /rewind: going back in Claude Code"
summary: "Claude Code saves the files it edits before every prompt, and /rewind restores code, conversation or both. What each option does, what isn't saved, and for how long."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 6 }
---

Checked against [Checkpointing](https://code.claude.com/docs/en/checkpointing) on Claude Code 2.1.329.

## How it works

Every prompt that starts a turn creates a checkpoint: a snapshot of the files Claude edits with its own tools. The last 100 checkpoints of each session are kept. They are saved with the conversation, so `/rewind` works after `claude --resume` too.

Open the menu in one of three ways: `/rewind`, `/undo` (another name for the same command), or `Esc` twice on an empty prompt. Pick the prompt to go back to, then an action.

## The options

| Option | The code | The conversation |
|---|---|---|
| Restore code and conversation | Goes back | Goes back |
| Restore conversation | Stays as is | Goes back |
| Restore code | Goes back | Stays |
| Summarize from here | Unchanged | Messages from this point on are replaced by a summary |
| Summarize up to here | Unchanged | Messages up to this point are replaced by a summary |

The options that restore code appear only when there are saved file changes.

- **Restore conversation** helps when Claude went the wrong way but the code is fine: go back to the point and rephrase. The original prompt returns to the input line for editing.
- **Restore code** helps when the conversation is good but the edits are not: put the files back and keep talking.
- **Summarize** is a targeted `/compact`: it shortens part of the conversation without touching files. You can type guidance for the summary in the "add context (optional)" field. The original messages stay in the transcript.

## What isn't saved

- **Changes from Bash**: `rm`, `mv`, `sed -i` or a script that writes files are not saved. If Claude already edited a file with its tools, `/rewind` also undoes later Bash changes to that file. A file only Bash touched is not saved at all.
- **Subagents**: edits by subagents and by a background `/code-review --fix` usually don't come back.
- **What you, or another session, did**: restoring code can wipe changes you made to files Claude edited after the checkpoint. Commit or copy first.
- **Outside systems**: a database, an API or a deploy.
- **Links**: symlinked and hard-linked files are skipped, with a `Restored the code, but skipped N files` warning.

## For how long

Snapshots are deleted about 30 days after the session saved its last one. `cleanupPeriodDays` in `settings.json` changes that. Going back to a checkpoint whose snapshots are gone fails with `No files were restored`.

## Two traps

- **Quitting right after a rewind**: messages you rewound can return if you quit before the next prompt. Send a prompt before quitting.
- **A message you sent mid-turn**: it can show "No code restore". Go back to the prompt that started the turn.

## And git

Checkpoints are a local undo for the session, not history. They aren't shared, don't last past 30 days and don't see what Bash changed. Git stays the source of truth: commit before a big task, and check `git status` after a rewind. To try another direction without losing the current one, `/branch` opens a copy of the conversation. That's in the next post.
