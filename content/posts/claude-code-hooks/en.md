---
title: "Hooks in Claude Code: a command that runs every time, unasked"
summary: "A hook runs a command, HTTP request or prompt on a Claude Code event: before a tool, after an edit, at the end of a turn. The key events, settings layout, exit codes, JSON output and three examples."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 19 }
---

Checked against the [Hooks guide](https://code.claude.com/docs/en/hooks-guide) and the [Hooks reference](https://code.claude.com/docs/en/hooks) on Claude Code 2.1.329.

An instruction in `CLAUDE.md` is a request, and Claude can forget it. A hook runs every time the event happens, because Claude Code runs it, not the model. To change Claude Code from the inside, interface included, see the [mods series](en/posts/claude-code-mods/).

## The key events

| Event | When | Can it block? |
|---|---|---|
| `PreToolUse` | Before a tool call | Yes: block, allow or ask |
| `PostToolUse` | After a tool succeeded | The tool already ran. It can send Claude a message |
| `UserPromptSubmit` | When you send a prompt, before it's processed | Yes. It can also add context |
| `Stop` | When Claude finishes answering | Yes: keeps it working |
| `SessionStart` | At session start, on resume and after compaction | No. Its output goes into context |
| `Notification` | When Claude Code sends a notification | No |
| `PreCompact` | Before compaction | Yes. Its output becomes guidance for the summary |

There are more than 30 events, among them `SubagentStop`, `SessionEnd`, `FileChanged` and `ConfigChange`. `/hooks` lists every configured hook and which file it came from.

## The layout

Hooks live in `settings.json`, in the same three places: user, project and local. They can also come from a plugin, or from a skill's or subagent's frontmatter. Three levels: event, groups with a `matcher`, and a list of handlers.

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          { "type": "command", "command": "f=$(jq -r '.tool_input.file_path') && npx prettier --write --ignore-unknown \"$f\"" }
        ]
      }
    ]
  }
}
```

That's the first example in the docs: after every edit, prettier formats the file. A `matcher` of letters and `|` is an exact list of tool names. Any other character turns it into a regex, for example `mcp__memory__.*`. `"*"` or an empty matcher matches everything.

Handler types: `command`, `http`, `mcp_tool`, `prompt`, and `agent` (experimental).

## Input and output

The hook gets JSON on stdin: `session_id`, `cwd`, `permission_mode`, `hook_event_name`, and for tool events also `tool_name` and `tool_input`. The decision goes out through the exit code:

| Code | Meaning |
|---|---|
| `0` | Success. On `UserPromptSubmit` and `SessionStart`, stdout goes into Claude's context |
| `2` | Block. stderr is the reason, and Claude sees it |
| Any other code | A non-blocking error. The action goes ahead |

`exit 1` doesn't block. For policy, always use `exit 2`. And `exit 0` on `PreToolUse` doesn't approve the call: the normal permission prompt still applies.

For finer control, exit 0 and print JSON:

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "Database writes are not allowed"
  }
}
```

`permissionDecision` takes `allow`, `deny` or `ask`. `additionalContext` inside `hookSpecificOutput` adds text to Claude's context.

## Blocking protected files

`.claude/hooks/protect-files.sh`, from the docs, followed by `chmod +x`:

```bash
#!/bin/bash
INPUT=$(cat)
FILE_PATH=$(echo "$INPUT" | jq -r '.tool_input.file_path // empty')

PROTECTED_PATTERNS=(".env" "package-lock.json" ".git/")

for pattern in "${PROTECTED_PATTERNS[@]}"; do
  if [[ "$FILE_PATH" == *"$pattern"* ]]; then
    echo "Blocked: $FILE_PATH matches protected pattern '$pattern'" >&2
    exit 2
  fi
done

exit 0
```

Register it on `PreToolUse` with `"matcher": "Edit|Write"` and the command `"$CLAUDE_PROJECT_DIR"/.claude/hooks/protect-files.sh`. `$CLAUDE_PROJECT_DIR` points to the project root even inside a worktree. The hook sees only the editing tools, and Bash can still change the files. For a full block, add a `deny` rule and the sandbox.

## A notification when Claude is waiting

In `~/.claude/settings.json`, on macOS:

```json
{
  "hooks": {
    "Notification": [
      {
        "matcher": "",
        "hooks": [
          { "type": "command", "command": "osascript -e 'display notification \"Claude Code needs your attention\" with title \"Claude Code\"'" }
        ]
      }
    ]
  }
}
```

On Linux: `notify-send 'Claude Code' 'Claude Code needs your attention'`. A matcher such as `permission_prompt` or `idle_prompt` narrows it to one kind of notification.

## Stop: not done until the check passes

A `Stop` hook that exits 2 keeps Claude working, and stderr tells it what's still wrong. `"command": "npm test 1>&2 || exit 2"` makes it keep going until the tests pass. On re-entry the `stop_hook_active` field is `true`, which lets you avoid an endless loop. `/goal` is built on the same mechanism.

## Limits and security

- **Time**: 600 seconds by default for command, 30 seconds for `UserPromptSubmit`. `timeout` changes it, in seconds.
- **Permissions**: a command hook is a shell command running with all your permissions, outside the sandbox. Read every hook before adding it, especially one from a plugin or someone else's repo.
- **Trust**: project hooks run only after you confirm you trust the folder. In `claude -p` they run even without that confirmation, unless you add `--bare`.
