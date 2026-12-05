---
title: "Gemini Nano 4: Google's on-device model, built on Gemma 4"
summary: "Previewed in April on top of Gemma 4, shipped in August on seven phones. What it is, who can run it, and which numbers are about Gemma, not Nano."
date: 2026-12-05
tags: [ai, llm, android]
draft: true
---

**Gemini Nano** is the model Google runs on the phone itself, through Android's AICore. Nano 4 was previewed on April 2, 2026 together with Gemma 4 ([Android Developers Blog](https://developer.android.com/blog/posts/announcing-gemma-4-in-the-ai-core-developer-preview), [9to5Google](https://9to5google.com/2026/04/02/gemini-nano-4/)).

## What it is

- Google calls Gemma 4 "the foundation for the next generation of Gemini Nano": code written for Gemma 4 should work unchanged on Nano 4 devices (both sources).
- Two variants were announced in the preview: **Fast**, based on Gemma 4 E2B and built for speed, and **Full**, based on E4B for stronger reasoning. Google says E2B is 3x faster than E4B (Android Developers Blog, 9to5Google). The names Fast and Full appear only in 9to5Google; Google's ML Kit page does not mention them. Parameter counts and download sizes were not published.
- It understands text, images and audio, in 140+ languages (both sources).
- Developers use the ML Kit Prompt API. Tool calling, structured output, system prompts and thinking mode were promised during the preview (both sources).

## Who can run it

- The first Nano 4 devices were the Pixel 11, 11 Pro, 11 Pro XL and 11 Pro Fold, and the Galaxy Z Flip8, Z Fold8 and Z Fold8 Ultra. In August [Android Authority](https://androidauthority.com/gemini-nano-4-supported-devices-3704226) reported that Google said Nano 4 was supported on only these seven phones, and [9to5Google](https://9to5google.com/2026/08/27/gemini-intelligence-nano-4/) listed the same devices. The current [ML Kit GenAI device table](https://developers.google.com/ml-kit/genai) lists many more devices under Gemini Nano 4, including the Pixel 10 and the Galaxy S25 and S26, so check it for your phone.
- Gemini Intelligence needs 12 GB or more of RAM and a qualified chip (both articles). Google says availability also depends on RAM, OS version and AICore updates (ML Kit page).
- Some features are Pixel-only for now: the Samsung foldables run Nano 4 without Rambler or Create My Widget (Android Authority).

## What not to conflate

The "up to 4x faster and up to 60% less battery" figures in Google's announcement are about **Gemma 4 on Android compared with earlier versions**, not about Nano 4 specifically (Android Developers Blog; 9to5Google notes the same). Google gave no benchmark numbers for the reasoning, math and OCR improvements, and the April preview ran on a CPU path that "is not representative of final production performance" on non-AICore devices (Android Developers Blog).
