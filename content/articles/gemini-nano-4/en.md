---
title: "Gemini Nano 4: Google's on-device model, built on Gemma 4"
summary: "Gemma 4 on the phone: previewed in April, launched in August on seven phones, now listed for many more. Which numbers are about Gemma, not Nano."
date: 2026-12-05
updated: 2026-12-08
tags: [ai, llm, android]
---

Gemini Nano 4 is Gemma 4 running on the phone through Android's AICore. Google previewed it on April 2, 2026 together with Gemma 4 ([Android Developers Blog](https://developer.android.com/blog/posts/announcing-gemma-4-in-the-ai-core-developer-preview), [9to5Google](https://9to5google.com/2026/04/02/gemini-nano-4/)). It launched on seven phones in August, and Google's device table now lists many more, including phones that shipped with Nano 3.

## What not to conflate

The "up to 4x faster and up to 60% less battery" figures come right after the E2B and E4B list in Google's blog, worded as "the new model" against "previous versions". 9to5Google reads them as Gemma 4 on Android. Neither source ties them to Nano 4 on a specific phone. Google gave no benchmark numbers for the reasoning, math and OCR improvements. On devices without AICore support, the April preview ran on a CPU path that "is not representative of final production performance" (Android Developers Blog).

## What it is

- Google calls Gemma 4 "the foundation for the next generation of Gemini Nano": code written for Gemma 4 should work unchanged on Nano 4 devices (both sources).
- Two variants: **Fast**, based on Gemma 4 E2B, and **Full**, based on E4B. Google says E2B is 3x faster than E4B (both sources). Google's ML Kit page does not use the Fast and Full names. Parameter counts and download sizes were not published.
- Gemma 4 handles text, images and audio, in 140+ languages (both sources).
- Developers use the ML Kit Prompt API. Tool calling, structured output, system prompts and thinking mode were promised during the preview (both sources). ML Kit blocks most GenAI APIs when the app runs in the background (`BACKGROUND_USE_BLOCKED`) and sets a per-app quota ([ML Kit GenAI](https://developers.google.com/ml-kit/genai)).

## Who can run it

- The first Nano 4 devices were the Pixel 11, 11 Pro, 11 Pro XL and 11 Pro Fold, and the Galaxy Z Flip8, Z Fold8 and Z Fold8 Ultra ([9to5Google](https://9to5google.com/2026/08/27/gemini-intelligence-nano-4/)). In August [Android Authority](https://androidauthority.com/gemini-nano-4-supported-devices-3704226) reported that Google said Nano 4 was supported on only these seven.
- The [ML Kit GenAI device table](https://developers.google.com/ml-kit/genai) now lists many more devices under Gemini Nano 4, including the Pixel 10 and the Galaxy S25 and S26. In April, 9to5Google listed the Pixel 10 and Galaxy S26 as nano-v3 devices. Google says availability also depends on RAM, OS version and AICore updates, so check the table for your phone.
- Gemini Intelligence, Google's set of on-device features, needs Nano 3 or later, 12 GB or more of RAM and a flagship chip (9to5Google). It does not require Nano 4.
- Rambler debuted on the Pixel 11 series, and Create My Widget was still pending in late August (9to5Google). Android Authority reported that the Samsung foldables run Nano 4 without either.
