---
title: "Amazon Ergo: an open-weights model for coding agents"
summary: "Amazon's first open-weights model: 1.1T parameters, 55B active, text only, $1/$3 per million tokens. What is confirmed, and what is Amazon's own claim."
date: 2026-12-05
tags: [ai, llm, aws]
draft: true
---

Amazon unveiled **Ergo** on December 1, 2026 at AWS re:Invent ([GeekWire](https://geekwire.com/2026/amazon-shifts-ai-strategy-with-new-open-weights-ergo-model-and-faster-trainium3sr-system)). It is aimed at software engineering and agent workflows, and it is Amazon's first open-weights model ([Amazon](https://www.aboutamazon.com/md/amazon-ergo)).

## What it is

- A mixture-of-experts transformer with **1.1 trillion parameters, 55 billion active** per token ([Amazon](https://www.aboutamazon.com/md/amazon-ergo), [AWS service card](https://docs.aws.amazon.com/ai/responsible-ai/amazon-ergo/overview.html)).
- **Text in, text out.** It cannot read images, screenshots or diagrams (service card).
- The weights are on Hugging Face, with vLLM and SGLang support from day one. The license permits running, fine-tuning and redistributing it, including in commercial products, subject to an acceptable use policy. A separate written agreement is needed only if you offer Ergo as a model-as-a-service business with more than US$20 million in combined annual revenue, and you may not remove its safety behavior ([license summary](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0-license.html), Amazon, GeekWire).
- The service card lists Claude Code, Codex, Kiro and OpenCode as compatible harnesses. The [Hugging Face model card](https://huggingface.co/Amazon-FMR/Ergo) lists a 1M-token context and 128K maximum output; the service card does not state them.

## Price, speed and claims

- On Amazon Bedrock: **$1 per million input tokens and $3 per million output tokens**, at over 400 output tokens per second on Trainium3 (Amazon, GeekWire, service card).
- A "Turbo" mode on the new Trainium3SR system reaches 2,200 tokens per second. It is in limited preview and has no price yet (Amazon, GeekWire).
- Amazon reports 74.2% on DeepSWE and 46.2% on Terminal-Bench 4.0 (service card, Hugging Face). Kimi K3.1 Pro scores higher on both, 77.9 and 63.3 (Hugging Face). Amazon says Ergo ranks first among U.S. open-weights models on the seven coding benchmarks it chose to report, which is a U.S.-only ranking.
- Amazon says that against Kimi K3.1 Pro it finishes tasks about 50% faster at about 10% lower cost.

## How to read it

Every performance number here comes from Amazon. No independent evaluation was found for this article, and Amazon's own pages differ slightly (FrontierSWE v2: 32.0 in the service card, 31.5 on Hugging Face). Amazon itself says the model trails the newest closed models from OpenAI and Anthropic, and its own page says it beats GPT-5.5 and Opus 4.8 only on Amazon's internal held-out tasks, so the two statements are not directly comparable.

The strategy matters as much as the model: Amazon says Nova stays available but is no longer its frontier model (GeekWire, single source). Before adopting Ergo, test it on your own code, as the service card itself recommends.
