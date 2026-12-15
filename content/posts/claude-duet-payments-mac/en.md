---
title: "Claude Duet: payments, 1Password and the Mac app"
summary: "What Link and Shop Pay payments need (US-only), what 1Password covers, and how to install the Mac app with folder access and computer use, and what that means in Israel."
date: 2026-12-15
tags: [ai, agents, macos]
series: { key: claude-duet, order: 4 }
---

Three extras around Duet, with an Israeli reader in mind. Sources: Anthropic's help pages for [Link](https://support.claude.com/en/articles/17666484-how-to-use-link-by-stripe-with-claude-duet), [Shop Pay](https://support.claude.com/en/articles/17666489-how-to-use-shop-pay-with-claude-duet), [1Password](https://support.claude.com/en/articles/15936181-get-started-with-1password-for-claude) and the [Mac app](https://support.claude.com/en/articles/18942477-install-and-use-claude-duet-for-mac).

## Payments with Link and Shop Pay: US only for now

Duet can buy things, but only through two wallets that connect inside Duet and are available **only to Pro, Max and Ultra plans in the United States, with a US payment method**. In Israel, plan on Duet without purchases.

How it works for those who have it:

1. Open the Plugins icon in Duet, scroll to **Payments** and pick Link or Shop Pay. Sign in to the wallet and approve access.
2. Ask for a purchase. Anthropic's examples: "Reorder ink for the office printer" and "Order more shipping labels, same as last time."
3. Duet asks you to approve. You confirm in the Link or Shop Pay app.
4. Duet pays with a one-time card limited to the approved amount. It sees the last four digits of saved cards and your billing address, not full numbers.

Limits: no recurring payments, a merchant may decline after approval, some sites block Duet from paying, and a failed purchase may show as pending. Order problems go to the store. These wallets are separate from the Stripe and Shopify connectors.

## 1Password

Anthropic's [1Password guide](https://support.claude.com/en/articles/15936181-get-started-with-1password-for-claude) is written for Claude Desktop and Claude in Chrome, not for Duet. It is a beta for paid plans on macOS and needs the 1Password desktop app and browser extension. Each login request shows the item, and you approve, swap or deny it with biometrics. Claude sees which login it used, not the password or the vault. It supports logins and one-time codes, not cards or identities.

For Duet itself, Anthropic says only that signing in with 1Password logins comes to eligible countries, and the help article lists it as disconnected when you delete Duet data. Check the current state in the app before relying on it.

## The Mac app

**Requirements:** a Mac with Apple silicon and macOS 26.5 or later, a supported plan, and a supported country. Other Macs use [claude.ai/duet](https://claude.ai/duet).

**Install:** download Claude-Duet.dmg from the link in the guide, open it, drag Claude Duet to Applications and sign in with Google, email or your organization's SSO. Sign in with Apple is not available there. Updates install automatically.

**Folders.** In Settings, This Mac, add folders Duet may search and read, even while the Mac is locked. It asks first unless you turn on "Always allow". Adding a folder does not let it change files. System and source-code folders cannot be added. Files it uses are processed on Anthropic's servers.

**Computer use (beta, off by default).** You approve each app, and it needs Accessibility and Screen Recording permissions. Anthropic warns that Claude can do anything the allowed apps can do, including changing or deleting files, and screenshots are saved with the conversation.

**Also in the Mac app:** voice calls with "Talk with Claude" or Control-Command-T, and "Use this Mac from your other devices", which asks you to re-verify every 18 hours. Calendar and Reminders access is US-only for now.
