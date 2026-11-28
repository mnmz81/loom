---
title: "The keyboard in Claude Code: shortcuts, input modes and vim"
summary: "Shortcuts worth knowing in a Claude Code session: stop, switch mode and model, history. ! for shell, @ for files, multiline, images, background tasks, vim and keybindings."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 5 }
---

Checked against [Interactive mode](https://code.claude.com/docs/en/interactive-mode), [Terminal configuration](https://code.claude.com/docs/en/terminal-config) and [Keyboard shortcuts](https://code.claude.com/docs/en/keybindings) on Claude Code 2.1.329. `?` on an empty prompt shows every shortcut inside the session.

## Controlling a run

| Key | What it does |
|---|---|
| `Esc` | Stops Claude mid-turn and keeps what's done. Also closes a dialog and declines a permission prompt |
| `Esc` `Esc` | With text in the prompt: clears it (`↑` brings it back). With an empty prompt: opens `/rewind` |
| `Ctrl+C` | Stops a running operation. When nothing runs, the first press clears the prompt and the second quits |
| `Ctrl+D` twice | Quits |
| `Ctrl+B` | Moves a running Bash command or subagent to the background. In tmux, press it twice |
| `Ctrl+O` | Shows the full transcript: tool details, timestamps, the model of each message |
| `Ctrl+T` | Shows or hides Claude's task list |

## Switching mode and model

| Key | What it does |
|---|---|
| `Shift+Tab` | Switches permission mode: Manual, acceptEdits, plan, and auto where available |
| `Option+P` / `Alt+P` | Switches model without erasing what you typed |
| `Option+O` / `Alt+O` | Turns fast mode on or off |
| `Option+T` / `Alt+T` | Turns extended thinking on or off. No effect on the generation 5 models, which always think |

On macOS the Option shortcuts work only with Option set as Meta: in iTerm2 Left Option = `Esc+`, in Apple's Terminal "Use Option as Meta Key" under Profiles → Keyboard.

## Editing the prompt

- **`↑` / `↓`**: history. `Ctrl+R` searches it.
- **`Ctrl+G`**: opens the prompt in your text editor, for a long prompt.
- **`Ctrl+S`**: stashes what you typed. Pressing it again on an empty prompt brings it back.
- **`Ctrl+Enter`**: sends a message that was queued while Claude worked, right away.

A new line without sending:

| Way | Where it works |
|---|---|
| `\` then `Enter` | Every terminal |
| `Ctrl+J` | Every terminal |
| `Shift+Enter` | iTerm2, Ghostty, Kitty, WezTerm, Warp, Windows Terminal 1.25 or later. In VS Code and Cursor after `/terminal-setup` |

A paste of more than 800 characters or more than three lines collapses to `[Pasted text #1 +120 lines]`. Paste an image with `Ctrl+V` (`Cmd+V` in iTerm2), and it shows as `[Image #1]`.

## Characters at the start of the line

| Character | What happens |
|---|---|
| `/` | A command or skill |
| `!` | Shell mode: the command runs directly, and its output goes into Claude's context |
| `@` | Autocomplete for a file path |
| `?` | Help with every shortcut |

```text
! npm test
```

That runs a command you know, without waiting for Claude to decide to run it, and Claude sees the output and replies to it. Shell-mode commands run outside the sandbox. To stop Claude from replying to the output automatically, set `respondToBashCommands` to `false`.

## Background tasks

`Ctrl+B` moves a long command, such as a dev server or a build, to the background, and Claude keeps working. A command that runs past its timeout also moves to the background by itself. `/tasks` shows what's running in the background, and everything closes when you quit Claude Code.

## vim

Turn it on in `/config` → Editor mode, or in `~/.claude/settings.json`:

```json
{ "editorMode": "vim", "vimInsertModeRemaps": { "jj": "<Esc>" } }
```

`Esc` goes to NORMAL, `i`/`a`/`o` back to INSERT, and there are motions, `dd`, `ciw`, `.` and visual mode. `Enter` submits even in INSERT; open a new line with `o` or `Ctrl+J`.

## Changing shortcuts

`/keybindings` creates `~/.claude/keybindings.json`. Changes apply without a restart:

```json
{
  "bindings": [
    {
      "context": "Chat",
      "bindings": { "ctrl+e": "chat:externalEditor", "ctrl+s": null, "meta+g": "command:compact" }
    }
  ]
}
```

`null` removes an existing shortcut, and `command:<name>` runs a slash command. `Ctrl+C`, `Ctrl+D` and `Ctrl+M` are reserved and can't be changed. `claude --debug` shows warnings if the file is wrong. The slash commands themselves are in the [cheat sheet](en/posts/claude-code-commands/).
