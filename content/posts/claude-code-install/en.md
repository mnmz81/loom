---
title: "Installing Claude Code and the first session"
summary: "Install Claude Code, log in, check that everything works and open a first session in a project. Update channels, several accounts, uninstalling, and the common install problems."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 2 }
---

Checked against the [Quickstart](https://code.claude.com/docs/en/quickstart), [Advanced setup](https://code.claude.com/docs/en/setup) and [Authentication](https://code.claude.com/docs/en/authentication) on Claude Code 2.1.329.

## Requirements

- macOS 13 or later, Windows 10 (1809) or later, Ubuntu 20.04, Debian 10 or Alpine 3.19 or later.
- At least 4GB of memory, an x64 or ARM64 CPU, and an internet connection.
- On Windows, Git for Windows is recommended: without it Claude runs commands in PowerShell instead of Bash. WSL 2 also gets the sandbox; native Windows does not.
- A paid account: Pro, Max, Ultra, Team or Enterprise, a Console account with API billing, or a cloud provider. The free claude.ai plan does not include Claude Code.

## Installing

The recommended install is the native installer, which updates itself in the background:

```bash
curl -fsSL https://claude.ai/install.sh | bash
```

In PowerShell: `irm https://claude.ai/install.ps1 | iex`. The binary lands in `~/.local/bin/claude`.

Other ways:

| Tool | Command | Updates itself? |
|---|---|---|
| Homebrew | `brew install --cask claude-code` | No |
| WinGet | `winget install Anthropic.ClaudeCode` | No |
| apt / dnf / apk | `sudo apt install claude-code` | No |
| npm (Node 22 or later) | `npm install -g @anthropic-ai/claude-code@latest` | No |

Don't use `sudo` with npm. Homebrew and WinGet can opt in to auto-updates with `CLAUDE_CODE_PACKAGE_MANAGER_AUTO_UPDATE=1`.

## Checking that it works

```bash
claude --version
claude doctor
```

The first prints a version, for example `2.1.329 (Claude Code)`. The second checks the install and the settings files and suggests fixes, without opening a session. Inside a session, `/doctor` does the same.

## Logging in

Run `claude` in the project folder and a browser opens to log in. If it doesn't, press `c` to copy the link. Inside a session, `/login` switches account and `/logout` logs out. From the shell: `claude auth status --text`.

On macOS the credentials go in the Keychain. On Linux and Windows they go in `~/.claude/.credentials.json`.

Two traps:

- **`ANTHROPIC_API_KEY` set in the environment**: it wins over the subscription, and usage is billed per API call. `unset ANTHROPIC_API_KEY` goes back to the subscription, and `/status` shows which one is active.
- **Two accounts, say work and home**: a separate config folder for each.

```bash
alias claude-work='CLAUDE_CONFIG_DIR=~/.claude-work claude'
```

## The first session

```bash
cd ~/code/my-project
claude
```

Start with questions that change nothing: "what does this project do?", "where is the entry point?", "explain the folder structure". Then `/init` creates a starter `CLAUDE.md` with the commands and conventions it found. Once per project is enough, and the file itself has its own post later in the series.

A few things that help from day one:

- `/` lists every command and skill, and Tab completes.
- `Shift+Tab` switches permission mode.
- `/clear` starts a new conversation, and `/resume` goes back to an old one.
- `claude -c` from the shell continues the last conversation in the folder.
- `/exit` or `Ctrl+D` twice quits.

## Updates

The native install checks for updates at startup and periodically, and the new version loads on the next start. `claude update` updates now.

The `autoUpdatesChannel` setting in `settings.json` takes two values: `latest` (the default), or `stable`, which runs about a week behind and skips releases with major regressions. You can also pick the channel in `/config`. To stop background updates, set `DISABLE_AUTOUPDATER=1`.

## Common problems

- **`command not found: claude`**: `~/.local/bin` is not on PATH. In zsh, add `export PATH="$HOME/.local/bin:$PATH"` to `~/.zshrc` and open a new terminal. The VS Code extension does not put `claude` on PATH.
- **`irm` not recognized or `'&&' is not a valid statement separator`**: you ran the PowerShell command in CMD, or the other way round.
- **`syntax error near unexpected token '<'`**: you downloaded HTML instead of the script, usually because of a proxy or an unsupported region. Homebrew or WinGet get around it.
- **Several installs**: `which -a claude` shows them all. Keep the native one and remove the rest.

## Uninstalling

```bash
rm -f ~/.local/bin/claude
rm -rf ~/.local/share/claude
```

That removes only the program. `~/.claude` and `~/.claude.json` hold settings, permissions, MCP servers and session history; delete them only to start from scratch.
