# Tests
Run all: `npm test`. File: `tests/all.test.ts`

| Test | Covers |
|---|---|
| computes list cost | Cost engine |
| does not double-count levers | Cost engine |
| applies batch only to the waiting share | Cost engine |
| keeps frontier requests on frontier models | Cost engine |
| routes bounded easy traffic after a downgrade | Cost engine |
| does not route agentic workloads without an evaluation | Cost engine |
| keeps every lever nonnegative across catalog and quality combinations | Cost engine |
| invents no savings for an empty workload | Cost engine |
| uses long-context rates for the entire request | Cost engine |
| does not assume cache and batch stack when rates are unavailable | Cost engine |
| does not discount unsupported batches | Cost engine |
| accepts valid output | LLM output validation |
| rejects non-JSON | LLM output validation |
| rejects out-of-range share | LLM output validation |
| rejects unknown model | LLM output validation |
| covers every catalog model and task | Quality placements |
| uses task-specific tiers for recommendations | Quality placements |

Run `npm test` for all tests. In `tests/results.test.ts` the tests cover
threshold boundaries, editing inferred values, and PNG preview rendering.


`tests/imports.test.ts`: checks server imports use `.js` extensions (deployment crash). Run with `npm test`.
