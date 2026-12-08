---
title: "Amazon Ergo: an open-weights model for coding agents"
summary: "Amazon's open-weights coding model: 1.1T parameters, 55B active, text only, $1/$3 per million tokens. Every benchmark number so far is Amazon's own."
date: 2026-12-05
updated: 2026-12-08
tags: [ai, llm, aws]
---

Amazon released **Ergo** on December 1, 2026, a fully open-weights model for software engineering and agent workflows ([Amazon](https://www.aboutamazon.com/md/amazon-ergo)). GeekWire covered the launch at AWS re:Invent ([GeekWire](https://geekwire.com/2026/amazon-shifts-ai-strategy-with-new-open-weights-ergo-model-and-faster-trainium3sr-system)).

Every performance number published so far comes from Amazon. No independent evaluation was found for this article, and Amazon's own pages differ: FrontierSWE v2 is 32.0 in the [AWS service card](https://docs.aws.amazon.com/ai/responsible-ai/amazon-ergo/overview.html) and 31.5 on the [Hugging Face model card](https://huggingface.co/Amazon-FMR/Ergo).

## What you get

- A mixture-of-experts transformer with **1.1 trillion parameters, 55 billion active** per token.
- **Text in, text out.** It cannot read images, screenshots or diagrams (service card).
- It always reasons at a fixed effort, so even simple tasks spend output tokens on reasoning (Hugging Face).
- A 1M-token context and 128K maximum output, per the Hugging Face card; the service card does not state them.
- Weights on Hugging Face, with vLLM and SGLang support from day one. The default MXFP4 checkpoint is 626 GB and BF16 is 2.22 TB, so this is not a workstation model (on what quantization trades away, see [Running models locally: Ollama and quantization](en/posts/ai-local-models/)).
- The license permits running, fine-tuning and redistributing it, including commercially, under an acceptable use policy. A separate written agreement is needed only to offer Ergo as a model-as-a-service business whose combined gross revenue, with affiliates, exceeds US$20 million in any 12-month period. You may fine-tune its safety behavior, but not to circumvent safety alignment and enable functionality Amazon disabled ([license FAQ](https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0-license.html)).
- The service card names Claude Code, Codex, Kiro and OpenCode as examples of compatible harnesses (on how a harness drives a model, see [What Claude Code is and how it works](en/posts/claude-code-how-it-works/)).

## Price and speed

- On Amazon Bedrock: **$1 per million input tokens and $3 per million output tokens**, $0.03 per million cached input tokens, and over 400 output tokens per second on Trainium3 (Amazon, Hugging Face).
- A "Turbo" mode on the new Trainium3SR system reaches 2,200 output tokens per second. It is in limited preview, and its price will be announced later (Amazon).

## Kimi K3.1 Pro still leads most public benchmarks

Amazon reports 74.2% on DeepSWE and 46.2% on Terminal-Bench 4.0. In Amazon's own Hugging Face table, Kimi K3.1 Pro scores higher on both, 77.9 and 63.3, and on six more benchmarks, including ProgramBench and GDPval-AA. Ergo leads only on FrontierSWE v2 and on AI SWE, Amazon's internal benchmark. That is why Amazon's headline ranking is "first among U.S. open-weights models" on the seven coding benchmarks it reports: the U.S. qualifier leaves Kimi out.

The speed claim also comes from AI SWE. There Ergo averages 14.3 minutes and $1.41 per task, which Amazon says is 50% faster than Kimi K3.1 Pro at about 10% lower cost.

Against closed models, the service card says Ergo trails the strongest ones. Amazon's page says it beats GPT-5.5 and Opus 4.8, which Amazon calls the previous generation, on its internal held-out tasks.

## Nova steps back

According to GeekWire, Amazon says Nova stays available but is no longer its frontier model. None of Amazon's Ergo pages mention Nova.
