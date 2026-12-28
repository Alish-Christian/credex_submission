# Retro

Draft based on the work visible in this session. TODO: Confirm these examples reflect your own experience and revise the wording before submission.

## 1. Hardest bug
the routing test initially expected a frontier workload to produce routing savings. Once the catalog contained real model prices, that test failed because the chosen model was not the least expensive frontier candidate under the test's assumptions. The first useful clue was the zero routing saving in the test output. The test depended on the catalog's ordering, which had changed with the pricing data. The fix at that stage was to use a fixture that exercised the intended condition. Later, the routing policy itself changed so frontier-only requests remain on frontier models. The current tests cover that constraint and check that savings add up across levers. This example shows why tests should state the assumptions they depend on. TODO: Confirm whether this was your hardest bug and describe what you personally suspected and tried.

## 2. Decision reversed
routing originally ran only for frontier-quality lines when the selected model remained unchanged. That made the implementation easy to demonstrate, but it conflicted with the meaning of a frontier-only requirement. The revised policy keeps those requests on frontier models and considers routing for bounded, non-agentic work when the main workload meets its requested tier. Model selection now happens first, followed by routing, caching and batching. The calculation records each step's difference so that overlapping discounts are not counted twice. The 40% easy-traffic split remains an assumption that needs measurement on a real workload. This change makes the quality constraint more explicit and gives the user a clearer explanation of the estimate. TODO: Confirm the decision and what changed your mind.

## 3. Intake prompt evolution

The current prompt specifies monthly request counts, token counts, task and quality values, repeated-prefix share, batch share and inferred fields. The server supplies the catalog IDs and validates the returned JSON. The manual form remains available when intake fails. TODO: Add a real early input, the observed failing output and the prompt change that fixed it. No failed prompt experiment has been recorded here.

## 4. AI coding tools

Codex assisted with implementation, documentation and running the local checks in this session. The generated changes still require review against the assignment. One concrete check was the failing routing test after the model catalog changed. TODO: Describe your own use of AI coding tools, what you checked independently and a specific mistake you caught. Confirm whether any other tools were used.

## 5. Self-rating

- Discipline — TODO: rating and reason.
- Code quality — TODO: rating and reason.
- Design sense — TODO: rating and reason.
- Problem-solving — TODO: rating and reason.
- Product thinking — TODO: rating and reason.
