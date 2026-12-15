---
title: "Claude Duet: an agent that reaches out first"
summary: "Claude Duet is an Anthropic agent that works in the cloud on your connected apps and asks approval before sending, paying or deleting. Since December 10 it is available in Israel."
date: 2026-10-23
updated: 2026-12-15
tags: [ai, agents]
series: { key: claude-duet, order: 1 }
---

A chat waits for you to write. [Claude Duet](https://claude.com/product/claude-duet) works the other way: it goes through the apps you connected, decides what needs your attention and reaches out to you. Anthropic announced it on October 21, 2026 as a research preview and ended the preview, with no waitlist, on December 10 ([announcement](https://claude.com/resources/articles/claude-duet)). **Israel is on the list of supported countries** ([Help Center](https://support.claude.com/en/articles/17631495-get-started-with-claude-duet)).

The facts here follow Anthropic's pages, not hands-on use, and the details change often.

## What it does

- **Morning brief.** Every morning Duet goes through your email, calendar and other connected apps, flags what is urgent, and can already start the first step, such as drafting replies for you to approve.
- **Check-ins during the day.** Every few hours it checks the accounts again and messages you only when something needs you. You can set what to hear about and how often.
- **One thread.** You type or talk to it in one ongoing thread, whether the request takes a minute or is a weeklong project. You can open channels by topic, and they share the same memory.
- **Bigger jobs.** It picks which apps to use and how much effort to spend. Results come back as editable files: research briefs, financial models, slide decks and dashboards, in the **Make** tab. The **Tasks** tab shows what is in progress and what waits for you. Duet can suggest that a task is done, but only you mark it complete.

It runs on **its own virtual machine in the cloud**, with a browser, so your phone or laptop does not need to stay on. For sites without a connector it uses that browser. Memory, skills and connected apps carry over from your Claude account, so there is no setup from scratch. Anthropic cites more than 6,000 connectors and plugins in its announcement and "15,000+ tools" on the product page, among them Gmail, Google Calendar, Slack, QuickBooks, HubSpot and Docusign. Duet runs on Claude Opus 5.5.

## Approvals and what is always off-limits

Duet reads and drafts on its own. Before it **sends a message, pays, signs a document or deletes anything**, it shows exactly what it is about to do and waits for approval. If you do not approve right away, it finishes the rest of the task and asks later.

Some actions it will not take even with approval: trading securities, moving money between accounts and accessing someone else's account. Purchases go through Stripe's Link, with a one-time card per purchase, or Shopify's Shop Pay, and both are connected only inside Duet.

The other safeguards, per the announcement:

- **Passwords.** Duet does not see passwords or sign-in tokens. When its browser needs a password, you type it into a separate form on your device, outside the chat.
- **Sensitive data.** A dedicated classifier and system prompt check every message. Credit card numbers and government IDs are blocked, and personal health or financial information is shared only when you explicitly ask.
- **Prompt injection.** Content from emails and web pages counts as information, not instructions. The Help Center admits such attacks are still possible, which is why approvals matter: read every draft and approval request before you confirm.

You can disconnect any app at any time. Disconnecting stops future access, but the memory of what it already saw stays.

## Limits

- Pro and Team Standard have no model choice: Duet runs on Opus 5.5 and sets the effort. Max, Ultra and most Team Premium seats can switch to Claude Fable 5.2 and pick the effort.
- Check-ins run at intervals, so something urgent that arrives between them may wait.
- It does not make calls or send texts. It cannot see files on your computer unless you attach them or, in the Mac app, allow a folder.
- Slack works with limited features, and Personal Finance is not available.
- Link and Shop Pay purchases are US-only, on Pro, Max and Ultra. In Israel you can use Duet for everything else.
- It may misread a thread or misjudge urgency, and personal tasks such as booking tickets are weaker than work tasks.

## How to start in Israel

1. **Plan.** Pro, Max, Ultra or Team, at no extra charge. Free is not eligible, and Enterprise is in private beta through sales. Eligibility follows the country your plan is billed in, which must be a supported country. Plans billed in the UK, Switzerland and the EEA are not yet included.
2. **Team.** Duet turns on for Team plans in supported countries on December 17, 2026. An owner can choose "Enable now" or "Keep disabled" under Organization settings, then Products, then Claude Duet.
3. **App.** [claude.ai/duet](https://claude.ai/duet) in a browser, or the iPhone and Android apps from the [product page](https://claude.com/product/claude-duet). The Mac app needs Apple silicon and macOS 26.5 or later ([guide](https://support.claude.com/en/articles/18942477-install-and-use-claude-duet-for-mac)).
4. **Connect.** Sign in with your Claude account. Apps you already connected carry over. Add email and calendar, then tell Duet what you need or ask what it can do.
5. **Rules.** Under Settings, Rules, set what it may do without asking. Paying always asks, even with a rule.

Duet uses your plan's five-hour and weekly limits. Background work, such as the morning brief and check-ins, counts toward the weekly limit only. When a limit runs out, the brief and check-ins pause until the reset. To use less, turn them off or choose "Pause all scheduled tasks" in Settings.

## Leaving and deleting data

Turning Duet off and deleting its data is in Settings (Account on the web, Privacy and data on Mac). Deletion stops its scheduled tasks and disconnects 1Password, Link and Shop Pay, but does not delete your connectors or your Claude memory. Disconnecting an app deletes Claude's copy of its sign-in token. What Duet already learned stays in its memory until you delete the data, and access at the source must be removed in the other service's own settings.

I could not find in Anthropic's pages whether Duet conversations are used to train models. Check the [privacy policy](https://www.anthropic.com/legal/privacy) before connecting sensitive accounts.
