---
title: "How Anthropic made claude.ai about 3x faster in two weeks, with Claude"
summary: "Anthropic's performance sprint on claude.ai and the desktop app: the real numbers, the benchmark-driven loop, the guardrails, and what the 3x does and does not mean."
date: 2026-12-17
tags: [ai, agents, dev-tools]
draft: true
---

In August 2026 Anthropic ran a two-week sprint to speed up claude.ai and the Claude desktop app, and Claude did most of the work. The engineers Raymond Wang, Sam Attard and Issac G. described it on September 23 in [How we made claude.ai 3x faster in two weeks](https://claude.dev/blog/how-we-made-claude-ai-faster/). Every figure below comes from that post unless noted. It is Anthropic's own account, and the numbers are from its field telemetry (RUM, August 13 against August 27).

## What got faster

The "3x" is the geometric mean of 13 measurements across four journeys: launching the app, starting a conversation, loading one, and sending a message. It is not 3x everywhere.

- Fresh claude.ai load, p75 time to a typeable page: 3,085 ms to 550 ms.
- Desktop cold start: 6,310 ms to 3,328 ms (1.9x).
- Starting a Chat conversation on the web: 416 ms to 273 ms (1.5x).
- Loading a Cowork cloud session: 2,566 ms to 728 ms.
- Sending a message in Cowork, client side: 928 ms to 48 ms (19x), the biggest gain.

[Help Net Security](https://www.helpnetsecurity.com/2026/09/24/anthropic-claude-ai-faster/) independently confirms the headline, the 3,000+ merged changes and the main technical details, but none of the per-journey timings. Those rest on Anthropic's post alone.

## How the work ran

The team set up one Slack channel with [Claude Tag](https://claude.com/product/tag) and standing instructions for Claude to own performance: watch deploys, read telemetry, maintain dashboards, open fixes, propose projects. Anthropic says the model was an internal research model "roughly comparable to Opus 5.5". Over 150 threads ran at once, each with a named human owner.

The loop for each slow spot:

1. A person opens a thread, often with a screen recording.
2. Claude traces the flow and builds or finds a benchmark.
3. Claude opens PRs sized for review, with user-visible changes behind a flag.
4. After shipping, Claude reads the field data.
5. If it improved, the benchmark ceiling is lowered. If not, the flag goes off and Claude iterates.

The benchmarks were the key. Wall-clock time was too noisy to gate code, so Claude measured deterministic proxies: CPU instruction counts under Valgrind for pure JavaScript, and React commits, V8 call counts and layout recalculations for browser paths. Each benchmark was also a CI check that could only ratchet down. One example: assembling the message tree dropped 48% in instructions and 78% in wall-clock time, because a quarter of the instructions were repeated lookups of the same message ID.

Some of what it found:

- About 6,900 React hooks and 900 store subscriptions sat in the typing path of the composer.
- A single `:root:has()` selector added 24 ms to every DOM change.
- A leftover `location.reload()` caused about half a million hidden reloads a day.
- Code block highlighting froze the page for about a second. One non-Latin-1 character, such as an em dash, makes V8 store the whole string as UTF-16, which slowed the highlighting regexes. A 20-line change that copies each block into a one-byte string cut the first block's main-thread blocking from 1.0 s to 0.35 s.

## Guardrails

More than 3,000 changes merged, with no customer-facing incident or rollback, according to Anthropic.

- Every PR had automated review and at least one human approval.
- Nearly 200 feature flags were added, and over half were cleaned up by the end.
- Rollouts went to employees, then 1% of users, then everyone.
- The static composer in the HTML, which lets people type before React loads, was "brittle by design", so it got a drift test, a 14-viewport comparison and a keystroke handoff test.
- Humans steered taste and scope: one 900-line PR was rejected because saving 2 ms per send was not worth a build plugin.

## What to take from it

Claude is only as effective as the signal you give it. Once something had a metric, a benchmark and a rollback switch, it became tractable, and the people's job became deciding what was worth shipping. The post says its team wanted Claude to be "as autonomous as possible" and that this was not yet fully possible.

Caveats: the post is first-party, the remaining slow spots (p95, very long conversations) are still open, and the measurements cover Anthropic's own apps, not yours.
