---
title: "Claude Duet: safety, privacy and what it is not allowed to do"
summary: "How Claude Duet handles approvals, passwords, its cloud browser, sensitive data and prompt injection, what stays off-limits, and how to pause it or delete its data."
date: 2026-12-15
tags: [ai, agents, security]
series: { key: claude-duet, order: 3 }
---

Duet reads your email and acts in your name, so it is worth knowing what it can and cannot do. This post follows Anthropic's [safety, privacy and security article](https://claude.com/resources/articles/claude-duet-safety-privacy-and-security) (published October 23, updated December 10, 2026) and the [Help Center](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet). It is Anthropic's description, not an independent test.

## Approvals

Duet reads, searches and drafts without asking. Before it sends a sensitive message, pays or deletes something, it shows the action, the destination and the content, including every recipient, and waits. Small changes such as saving a draft or adding a calendar event with no guests may go ahead without a prompt.

A separate check, built on the auto mode classifier from Claude Code, reviews important actions. Anthropic notes that hidden text on a page can try to sway it, so it is one safeguard among several.

You can set standing rules in **Settings, Rules**. Some steps ignore a "don't ask me again" rule: paying or sending money, deleting an order and creating an account. Scheduled routines "won't always ask first", so read what you schedule.

## Off-limits even with approval

- Trading securities.
- Moving money between accounts.
- Accessing someone else's account.

## Passwords and sign-in tokens

- Duet is designed never to see your passwords, browser cookies or the sign-in tokens of connected apps.
- When its browser needs a password, you type it into a form inside the Claude app. The form encrypts it with a single-use key that exists only on the cloud browser machine. The form never arrives as a link, a text or an email, so be suspicious of any that does.
- Tokens stay outside the agent's machine: a placeholder sits there and a proxy swaps in the real value when a request is made.

## The cloud browser

The browser runs on its own virtual machine, apart from the model, and the model drives it with fixed commands such as open, click and type. Page text, screenshots and downloads do return to the model. Duet sends a distinct User-Agent and publishes its IP addresses, and some large sites chose to block it.

You can take over the browser, for example to sign in or pay. While you control it, Claude does not see the page. When you hand it back, Claude sees whatever is on the page, including anything left in a form, so submit or clear sensitive forms first.

## What it will share

- **Never shared:** sign-in credentials, full card and bank account numbers, government ID numbers.
- **Only with consent:** other private information such as health or finances. Your own request counts as consent.

A classifier checks drafted outgoing messages. If it blocks one, Duet may rewrite it without the sensitive part and show you the new version. Anthropic admits it will sometimes miss something or flag a harmless message.

## Prompt injection

Email and web pages can contain instructions aimed at the agent. Anthropic says it tested against injected instructions with red teams, that an outside firm penetration tested the source code, and that a second review of the browser and sign-in form was still running at the time. The practical defense is yours: read each approval request and draft before you confirm it.

## Data, memory and deletion

- History and memory are kept until you delete your Duet data. Disconnecting an app deletes Claude's copy of its sign-in token, but what Duet already learned stays until you delete the data. Remove access at the source in that service's own settings as well.
- **Pause:** Settings, "Pause all scheduled tasks". Check-ins, the morning brief and scheduled Duet tasks stop. Data stays.
- **Delete:** Settings, Turn off Claude Duet, then Delete data (Settings, Privacy and data on Mac). It is irreversible. Connectors and Claude memory are kept, and 1Password, Link and Shop Pay disconnect. Team owners can delete organization data from Organization settings; it starts after seven days and needs Duet off for 30 days.

Anthropic's pages did not say whether Duet conversations are used for model training. Read the [privacy policy](https://www.anthropic.com/legal/privacy) before connecting sensitive accounts.
