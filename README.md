# Tokentrim

Tokentrim is a free LLM cost estimator for engineers and founders. It compares model prices and pricing levers to produce a shareable savings report.

## Screenshots and demo

TODO: Add three genuine screenshots and the demo video link after running the app.

## Quick start

Use Node 22 and a Postgres database.

    npm ci
    cp .env.example .env
    npm run dev

Open http://localhost:5173. Set DATABASE_URL to your development database. For AI intake, configure LLM_API_URL, LLM_API_KEY, LLM_MODEL and LLM_COST_PER_CALL. Manual entry remains available when intake is off. For report email, configure RESEND_API_KEY, EMAIL_FROM and PUBLIC_URL. PORT optionally changes the server port. Keep environment values out of source control.

## Deployment

    npm run build
    npm start

Configure the environment variables on the hosting service. PUBLIC_URL must be the deployed origin, for example `https://credex-submission-lyart.vercel.app`. For Gemini, set `LLM_API_URL=https://generativelanguage.googleapis.com/v1beta/interactions`, `LLM_MODEL=gemini-4-hydrogen`, and provide `LLM_API_KEY`.

## Decisions

1. React supports editable workload forms and results in one interface. The trade-off is a client bundle and an additional build step.
2. Express keeps the API and static production server together. A single process simplifies local development and deployment.
3. TypeScript and Zod provide shared workload types and runtime parsing. Schema changes still need tests across the client and server.
4. Deterministic cost calculations make estimates reproducible. Quality placement and cache-hit assumptions require validation.
5. Postgres stores report inputs and lead records. The server recalculates reports from the catalog when they are loaded.
