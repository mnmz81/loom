---
title: "Checking what Claude Code wrote: /code-review, git and /ship"
summary: "Claude writes fast; the code is still yours. Review with /code-review at different levels, automatic fixes, git and PRs, and /ship, which commits, pushes, opens a PR and watches CI."
date: 2026-11-28
tags: [claude-code, dev-tools, git]
series: { key: claude-code, order: 8 }
---

Checked against [Local code review](https://code.claude.com/docs/en/code-review-local) and [/ship and /steward](https://code.claude.com/docs/en/ship-command) on Claude Code 2.1.329.

## First: read the diff

Claude stops when the code looks right to it, so its "done" is not a review. Three simple habits:

- **`git diff`** (or `! git diff` from inside the session) before every commit. The desktop app and VS Code show the diff visually.
- **Ask for evidence**: the test output, not the sentence "the tests pass".
- **Commit before a big task**. Then `git diff` shows exactly what it changed, and `git restore` undoes what you don't want.

Claude commits only when asked. It can write a commit message, create a branch and open a PR with `gh`:

```text
commit my changes with a descriptive message, then create a pr
```

## /code-review

A review of the changes, in a separate context window. It works on every plan and counts against usage. `/review` is another name for the same command.

| What | Command |
|---|---|
| The branch against upstream, uncommitted changes included | `/code-review` |
| A range of commits | `/code-review main...my-feature` |
| A PR by number | `/code-review 1234` |
| A folder | `/code-review src/auth` |
| More coverage | `/code-review high` |
| Apply the fixes | `/code-review --fix` |
| Post comments on the PR | `/code-review 1234 --comment` |

The levels are `low`, `medium`, `high`, `xhigh` and `max`. At `low` it reports only the findings the reviewer is sure of, and higher levels cover more. Claude Code remembers the last level you typed. `ultra` is not a level: it runs a multi-agent review in the cloud and needs a claude.ai login.

In the terminal the review runs in the background as a subagent, and the findings arrive when it finishes. Background `--fix` edits are outside `/rewind` checkpoints, so undo them with git.

`/simplify` does something else: it looks only for code that can be simplified, and applies the fixes. For bugs, use `/code-review`.

## /ship and /steward

`/ship` goes all the way: commit, push, open a PR, review it with `/code-review`, then a "watch" that handles review comments and failing CI checks until the PR is ready. You do the merge.

```text
/ship
/ship low 41
/steward
```

- `/ship low 41` works on existing PR 41 at a low review level.
- `/steward` skips the commit and review and starts only the watch, for example on an open PR of yours.
- `/ship stop` stops the watch.

Requirements: Claude Code 2.1.330 or later, GitHub CLI 2.63 or later after `gh auth login`, and the local CLI. The commands don't exist in the cloud. The watch doesn't start on native Windows, in a background session or under `bypassPermissions`.

A few things worth knowing:

- `/ship` runs without asking for confirmation. Before the commit and before the push it shows an "Esc to cancel" line. A commit you cancelled before the push is undone with `git reset HEAD~1`.
- In a public repo it doesn't commit uncommitted changes. It looks for secrets by file name only, such as `.env`, so a secret-blocking hook is still needed.
- The watch blocks merge, approve, auto-merge and force-push when Claude acts without a message from you.
- The watch runs your tests, and code from the base branch, with your credentials.

Repo-specific instructions, such as which checks to run, go in `.claude/skills/steward/SKILL.md`.

## Attribution in commits

Claude Code adds a `Co-Authored-By` line to commits and a line to PRs saying it was generated with Claude Code. The `attribution` setting in `settings.json` changes or hides them, with `attribution.commit` and `attribution.pr`. `includeGitInstructions: false` removes the built-in commit and PR instructions from the context, if you have your own in `CLAUDE.md`.
