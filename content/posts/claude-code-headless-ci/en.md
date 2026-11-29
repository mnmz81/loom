---
title: "Claude Code without a terminal: claude -p, GitHub Actions and the Agent SDK"
summary: "Run Claude Code from a script with claude -p: JSON output, a schema, CI permissions and --bare. GitHub Actions with @claude and automatic PR review, and the Agent SDK in TypeScript and Python."
date: 2026-11-28
tags: [claude-code, ci-cd]
series: { key: claude-code, order: 24 }
---

Checked against [Programmatic use](https://code.claude.com/docs/en/headless), [GitHub Actions](https://code.claude.com/docs/en/github-actions) and the [Agent SDK overview](https://code.claude.com/docs/en/agent-sdk/overview) on Claude Code 2.1.329.

## claude -p

```bash
claude -p "What does the auth module do?"
cat build-error.txt | claude -p "concisely explain the root cause of this build error"
claude -p "Summarize this project" --output-format json | jq -r '.result'
```

`-p` runs to the end, prints and exits, with exit code 0 on success. `json` output includes `result`, `session_id` and `total_cost_usd`. `stream-json` with `--verbose` prints each event as it happens.

For output with a fixed shape:

```bash
claude -p "Extract function names from auth.py" \
  --output-format json \
  --json-schema '{"type":"object","properties":{"functions":{"type":"array","items":{"type":"string"}}},"required":["functions"]}' \
  | jq '.structured_output'
```

To continue a conversation across calls: take `session_id` from the output and pass `--resume "$session_id"`, or `--continue` for the last conversation.

## Permissions in CI

In `-p` nobody is there to answer a permission prompt, so whatever isn't pre-approved is denied. Approve exactly what's needed:

```bash
claude -p "Look at my staged changes and create an appropriate commit" \
  --allowedTools "Bash(git diff *),Bash(git log *),Bash(git status *),Bash(git commit *)"
```

The space before `*` matters: `Bash(git diff*)` would also match `git diff-index`. Other options: `--permission-mode acceptEdits` for edits, or `--permission-mode auto`, where the classifier decides. Denials show in `permission_denials` in the result.

## --bare

```bash
claude --bare -p "Summarize README.md" --allowedTools "Read"
```

`--bare` loads no hooks, skills, plugins, MCP servers, memory or `CLAUDE.md`. The run is the same on every machine, and nothing from the repo runs unless you asked. That matters in CI: without `--bare`, `-p` runs the project's hooks and connects its MCP servers even in a folder you never approved. In this mode the login is `ANTHROPIC_API_KEY` only. According to the docs, `--bare` will become the default for `-p` in the future.

## GitHub Actions

The quick way: `claude` in the repo, then `/install-github-app`. The command installs the GitHub App, saves a secret and opens a PR with the workflow. The quick install gives the app broad permissions. If you want only the action, install manually with just Contents, Issues and Pull requests.

A workflow that responds to `@claude` in comments:

```yaml
name: Claude Code
on:
  issue_comment:
    types: [created]
  pull_request_review_comment:
    types: [created]
jobs:
  claude:
    if: contains(github.event.comment.body, '@claude')
    runs-on: ubuntu-latest
    permissions:
      contents: write
      pull-requests: write
      issues: write
      id-token: write
      actions: read
    steps:
      - uses: actions/checkout@v6
        with:
          fetch-depth: 1
      - uses: anthropics/claude-code-action@v1
        with:
          anthropic_api_key: ${{ secrets.ANTHROPIC_API_KEY }}
```

Without a `prompt`, the action responds to `@claude`. With a `prompt` it runs on any event, cron included, for example an automatic review of every PR. `claude_args` passes flags such as `--max-turns 5` and `--model`. Instead of an API key you can use `claude_code_oauth_token` from `claude setup-token`, which uses the subscription.

- **Secrets**: always in secrets, never in a file. A PR from a fork in a public repo gets no secrets.
- **Cost**: Actions minutes plus tokens. `--max-turns` and a timeout cap it.

## The Agent SDK

The same engine, as a library: `@anthropic-ai/claude-agent-sdk` on npm, and `claude-agent-sdk` on pip. Shortened from the quickstart:

```typescript
import { query } from "@anthropic-ai/claude-agent-sdk";

for await (const message of query({
  prompt: "Review utils.py for bugs that would cause crashes. Fix any issues you find.",
  options: { allowedTools: ["Read", "Edit", "Glob"], permissionMode: "acceptEdits" },
})) {
  if (message.type === "result") console.log(`Done: ${message.subtype}`);
}
```

Compared with `claude -p`, the SDK gives messages as objects instead of text output to parse, hooks and permission decisions as callbacks in code, your own tools, and session handling (resume and fork). It needs Node 18.14 or later or Python 3.10 or later, and logs in with `ANTHROPIC_API_KEY`. A product built on it can't present itself as Claude Code. On the harness around an agent: [the post on the harness](en/posts/ai-agent-harness/).
