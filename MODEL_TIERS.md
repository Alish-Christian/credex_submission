# Model tiers

Checked 2026-12-24. These are provisional engineering judgments for the task types below. Provider documentation describes intended capabilities and does not establish equivalent quality across providers. No independent benchmark was run.

## Scale

1 = baseline for bounded tasks with validation. 2 = strong general-purpose candidate. 3 = frontier candidate for the task. Higher tiers are assumed to satisfy lower tiers. Validate on representative examples before switching production traffic.

## Task assumptions

- Chat assumes ordinary support dialogue. Escalations and specialized advice need separate evaluation.
- Classification assumes a fixed label set and short extraction fields.
- Summarisation assumes faithful summaries of supplied text.
- Code assumes generation with tests and human review.
- RAG assumes answers grounded in supplied passages, with citation checks.
- Agentic assumes multi-step tool use with a human-defined success criterion.

## Placements

Each row assigns a tier to all six tasks. The source linked in the row supports the model's intended capabilities. Task-specific placements and cross-provider comparisons are our judgment.

| Model | Chat | Classification | Summarisation | Code | RAG | Agentic | Source and rationale |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| gpt-6.3-astra | 3 | 3 | 3 | 3 | 3 | 3 | [Docs](https://developers.openai.com/api/docs/guides/model-selection) — Complex coding and research |
| gpt-6.1-terra | 2 | 2 | 2 | 2 | 2 | 2 | [Docs](https://developers.openai.com/api/docs/models/gpt-6.1-terra) — Focused writing and visual reasoning |
| gpt-6-luna | 1 | 2 | 1 | 1 | 1 | 1 | [Docs](https://developers.openai.com/api/docs/guides/model-selection) — Bounded extraction and triage |
| claude-fable-5-2 | 3 | 3 | 3 | 3 | 3 | 3 | [Docs](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — Demanding long-horizon work |
| claude-sonnet-5-6 | 2 | 2 | 3 | 3 | 2 | 2 | [Docs](https://platform.claude.com/docs/en/about-claude/models/choosing-a-model) — Scoped code and content work |
| claude-haiku-5-5 | 1 | 2 | 1 | 1 | 1 | 1 | [Docs](https://platform.claude.com/docs/en/models/overview) — High-volume classification and extraction |
| gemini-4-carbon | 3 | 3 | 3 | 3 | 3 | 3 | [Docs](https://aistudio.google.com/docs/models/gemini-4-carbon) — Complex reasoning and multi-step agents |
| gemini-4-hydrogen | 2 | 2 | 2 | 2 | 2 | 2 | [Docs](https://aistudio.google.com/docs/models/gemini-4-hydrogen) — Everyday coding and agent workflows |
| gemini-3.5-flash-lite | 1 | 2 | 1 | 1 | 1 | 1 | [Docs](https://aistudio.google.com/docs/models/gemini-3.5-flash-lite) — Low-cost extraction and parsing |
| mistral-large-4 | 2 | 2 | 2 | 3 | 2 | 2 | [Docs](https://docs.mistral.ai/models) — General reasoning and coding |
| mistral-small-4 | 2 | 2 | 2 | 2 | 2 | 1 | [Docs](https://docs.mistral.ai/models) — General-purpose smaller model |
| ministral-3-3b | 1 | 1 | 1 | 1 | 1 | 1 | [Docs](https://docs.mistral.ai/models/model-cards/ministral-3-3b-25-12) — Compact edge model |
| deepseek-v4-pro | 2 | 2 | 3 | 3 | 2 | 3 | [Docs](https://api-docs.deepseek.com/news/news260813/) — Reasoning and multi-step work |
| deepseek-flash | 2 | 2 | 2 | 2 | 2 | 2 | [Docs](https://api-docs.deepseek.com/news/news261214/) — Fast general model with agent capabilities |
| together-kimi-k3.1-pro | 2 | 2 | 3 | 3 | 2 | 3 | [Docs](https://docs.together.ai/docs/serverless/models) — Large hosted model with tool support |
| together-muse-glimmer-30b | 2 | 2 | 2 | 2 | 2 | 1 | [Docs](https://docs.together.ai/docs/serverless/models) — Hosted model with structured outputs |
| together-qwen3.5-9b | 1 | 1 | 1 | 1 | 1 | 1 | [Docs](https://docs.together.ai/docs/serverless/models) — Small hosted model for bounded tasks |

## Judgment and limitations

The engine uses the task column when filtering candidates. The classification tier of a small model can exceed its chat tier because fixed-label extraction is a narrower task. Frontier placement is reserved for demanding work in this catalog. Several models have no frontier placement in some columns.

Provider descriptions are qualitative. The precise 1/2/3 boundaries, especially for hosted models and RAG, are assumptions. Benchmark each task on your own examples before treating a placement as a guarantee. Pricing and model availability are tracked in PRICING_SOURCES.md.
