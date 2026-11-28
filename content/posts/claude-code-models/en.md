---
title: "Model, effort and speed in Claude Code"
summary: "Picking a model in Claude Code and what each alias means, effort levels and ultrathink, fast mode and when it's worth the price, an advisor model with /advisor, and output styles."
date: 2026-11-28
tags: [claude-code, dev-tools]
series: { key: claude-code, order: 12 }
---

Checked against [Model configuration](https://code.claude.com/docs/en/model-config), [Fast mode](https://code.claude.com/docs/en/fast-mode), [Advisor](https://code.claude.com/docs/en/advisor) and [Output styles](https://code.claude.com/docs/en/output-styles) on Claude Code 2.1.329. Models, prices and availability change often, so check the docs before relying on a specific detail.

## Aliases

| Alias | What it is |
|---|---|
| `sonnet` | The latest Sonnet, for everyday work |
| `opus` (or `best`) | The latest Opus, for complex decisions |
| `haiku` | Fast and cheap, for simple tasks |
| `fable` | A Fable model. Not a default on any account, and on some plans it bills to usage credits |
| `opusplan` | Opus in plan mode, Sonnet when executing |
| `opus[1m]`, `sonnet[1m]` | With a million-token window, on models where that isn't the default |
| `default` | Clears the choice and goes back to the account default |

An alias always points to the latest version at your provider. To pin a version, use the full name, for example `claude-opus-5-5`.

## Where to choose

In priority order, highest first:

1. **`/model`** inside the session. `Enter` in the picker saves it as the default, and `s` applies it to this session only.
2. **`claude --model sonnet`** at launch.
3. **`ANTHROPIC_MODEL`** in the environment.
4. **`"model"`** in `settings.json`.

`Option+P` (or `Alt+P`) opens the picker without erasing what you typed. Switching model mid-session breaks the cache, so pick at the start.

## Effort

Effort sets how much the model thinks before answering. On current models the levels are `low`, `medium`, `high`, `xhigh` and `max`, and their default is `medium`.

```text
/effort high
```

`/effort` with no argument opens a slider, and `/effort auto` goes back to the default. There's also `--effort` at launch or `effortLevel` in settings. To go deeper for a single turn, write `ultrathink` in the prompt. "think hard" and the like aren't recognized; they stay plain text.

High effort costs more tokens and takes longer. Raise it for a stubborn bug or for planning, and keep the default for regular work.

## Fast mode

The same model, same quality, up to 2.5 times faster, at a higher price per token. It's available for Opus and Fable, not Sonnet or Haiku, and on the Anthropic API only.

- **Turning it on**: `/fast` or `Option+O`. While it's on, ↯ shows next to the prompt.
- **Billing**: on subscriptions it bills only to usage credits, and on Team and Enterprise an admin has to enable it.
- **Cache**: fast mode has its own cache. Turning it on mid-session resends the whole conversation, uncached and at the fast price. Turn it on at the start of a session.

It fits when you're waiting on the answer and working closely with it. A long task running in the background doesn't need it.

## Advisor model

`/advisor opus` adds a second, usually stronger, model that Claude consults at key moments: before committing to an approach, when it's stuck on the same error, and before declaring it's done. The advisor sees the whole conversation. It must rank at or above the main model, for example Sonnet with an Opus advisor.

- `/advisor off` turns it off, and toggling it doesn't break the cache.
- The advisor's tokens are billed at its own model's rates.
- The feature is experimental, and available only on the Anthropic API and a few providers.

## Output styles

The style of the answers, without changing what Claude can do:

| Style | What it changes |
|---|---|
| Default | The default |
| Concise | Short answers |
| Explanatory | Explains its choices as it works |
| Learning | Leaves parts for you to write yourself |

There is also a built-in style called Proactive. `/output-style Explanatory` switches style, and `/output-style` with no argument lists them all with a description of each. A style of your own is a Markdown file with frontmatter in `~/.claude/output-styles/` or `.claude/output-styles/`. With `keep-coding-instructions: true` Claude Code's instructions for working on code are kept. Without it, the style replaces them too. After editing a style file, restart.
