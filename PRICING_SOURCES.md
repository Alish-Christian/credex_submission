# Pricing sources

Checked 2026-12-24. USD per 1 million text tokens, standard paid API rates. These are list-price estimates. Your account, region, tokenization and context length may change actual charges. VERIFIED remains false pending your review.

## Official sources

- OpenAI — https://developers.openai.com/api/docs/pricing — checked 2026-12-24
- Anthropic — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-24
- Google — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-24
- Mistral — https://docs.mistral.ai/inference/pricing — checked 2026-12-24
- DeepSeek — https://api-docs.deepseek.com/quick_start/pricing/ — checked 2026-12-24
- Together — https://www.together.ai/pricing — checked 2026-12-24

## Rates

| Provider | Model | Input | Output | Cache read | Cache write | Batch input | Batch output | Batch read | Batch write |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| OpenAI | gpt-6.3-astra | 8 | 40 | 0.4 | 10 | 4 | 20 | 0.2 | 5 |
| OpenAI | gpt-6.1-terra | 1 | 5 | 0.05 | 1.25 | 0.5 | 2.5 | 0.025 | 0.625 |
| OpenAI | gpt-6-luna | 0.1 | 0.5 | 0.01 | 0.125 | 0.05 | 0.25 | 0.005 | 0.0625 |
| Anthropic | claude-fable-5-2 | 8 | 40 | 0.2 | 10 | 4 | 20 | 0.1 | 5 |
| Anthropic | claude-sonnet-5-6 | 2 | 10 | 0.1 | 2.5 | 1 | 5 | 0.05 | 1.25 |
| Anthropic | claude-haiku-5-5 | 0.1 | 0.5 | 0.01 | 0.125 | 0.05 | 0.25 | 0.005 | 0.0625 |
| Google | gemini-4-carbon | 4 | 20 | 0.2 | — | 2 | 10 | 0.1 | — |
| Google | gemini-4-hydrogen | 1.5 | 7.5 | 0.075 | — | 0.75 | 3.75 | 0.0375 | — |
| Google | gemini-3.5-flash-lite | 0.3 | 2.5 | 0.03 | — | 0.15 | 1.25 | 0.015 | — |
| Mistral | mistral-large-4 | 0.7 | 2.1 | 0.07 | — | 0.35 | 1.05 | — | — |
| Mistral | mistral-small-4 | 0.15 | 0.6 | 0.015 | — | 0.075 | 0.3 | — | — |
| Mistral | ministral-3-3b | 0.1 | 0.1 | 0.01 | — | 0.05 | 0.05 | — | — |
| DeepSeek | deepseek-v4-pro | 1.32 | 3.96 | 0.044 | — | — | — | — | — |
| DeepSeek | deepseek-flash | 0.3 | 1.2 | 0.006 | — | — | — | — | — |
| Together | together-kimi-k3.1-pro | 2 | 10 | 0.2 | — | 2 | 10 | 0.2 | — |
| Together | together-muse-glimmer-30b | 0.35 | 1.5 | 0.04 | — | — | — | — | — |
| Together | together-qwen3.5-9b | 0.17 | 0.25 | — | — | — | — | — | — |

## Context and discount rules

- OpenAI uses short-context standard and 30-minute write rates. Above 272,000 input tokens the listed long-context rates apply to the whole request. Batch uses published batch token and cache rates. Regional processing and other service tiers are excluded.
- Anthropic uses five-minute writes and global rates. Cache and batch discounts stack. Haiku 5.5 above 100,000 input tokens uses input $0.50, output $2.50, read $0.05 and write $0.625; batch halves these rates.
- Google models shown use implicit cache reads. Batch uses the published half-price token and cache rates. Actual implicit hits are not guaranteed. Explicit cache storage fees are excluded. Google announces a cache-write pricing change for Gemini 4 on January 12, 2027. Recheck before that date.
- Mistral batch requests receive a 50% discount (https://docs.mistral.ai/inference/batch-processing, checked 2026-12-24). Combined cache and batch rates were not verified, so the engine uses uncached batch rates for batched traffic.
- DeepSeek lists only two distinct direct API models. Legacy aliases resolve to current Flash and do not supply a third tier. Peak rates are used conservatively. Off-peak rates are half, with peak windows and Chinese holidays defined on the pricing page. No batch rate was verified, so batch savings are disabled.
- Together uses serverless pricing. The Kimi batch rates shown on the pricing page match standard rates. Other batch rates are left unavailable pending verification. Cache writes have no separate charge. See https://docs.together.ai/docs/inference/chat/prompt-caching (checked 2026-12-24).

## Estimation assumptions

The engine assumes 90% of repeated-prefix tokens hit cache. On a miss, explicit-write models use the write price and other models use standard input pricing. This is a scenario assumption, not a measured hit rate. Batch eligibility follows the user's share of requests. The engine applies explicit batch rates to that share. Storage, tool calls, taxes and negotiated rates are excluded.

TODO: Review all rates and model availability before setting VERIFIED=true. Confirm a third direct DeepSeek model if one becomes available. Confirm unverified batch/cache combinations.
