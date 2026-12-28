# Architecture

```mermaid
flowchart LR
  Browser[React workload form] --> Intake[Express intake]
  Intake --> LLM[LLM]
  LLM --> Parse[Zod parsing]
  Parse --> Browser
  Browser --> Reports[Report API]
  Reports --> DB[(Postgres)]
  Browser --> View[Report page]
  View --> Reports
  Reports --> Engine[Deterministic cost engine]
  View --> Leads[Lead API]
  Leads --> DB
  Leads --> Email[Resend]
  View --> Preview[OG image route]
```

## Data flow

The visitor can describe a workload in plain English or enter it manually. The intake endpoint requests structured JSON and parses the response with Zod. The form displays inferred fields for review. If intake fails, the existing manual form remains available. Submitting the form stores workload lines in Postgres and returns a report ID. Loading the report calculates costs from the shared pricing and quality tables. The lead form stores contact details and attempts to email the report link when email is configured.

## Stack

React and Vite provide the interactive form and production assets. Express serves the API and built frontend. Shared TypeScript keeps the workload schema and cost logic consistent across the application. Postgres stores reports and leads. The OG route renders an SVG into PNG.

## LLM cost and latency

The LLM is used only for intake. The request has a 15-second timeout and a bounded completion length. Cost calculation remains local deterministic code. The configured per-call reservation needs to reflect the actual maximum provider cost. TODO: Verify the configured amount and operational behavior before deployment.

## Scaling to 10,000 reports per day

Measure request volume, database latency, and compute usage first. Consider a managed connection pool, separate email jobs with retries, and caching immutable report calculations by catalog version. Version pricing snapshots so old shared reports remain reproducible. Scale API instances based on observed traffic and review the database capacity against the expected peak rate.
