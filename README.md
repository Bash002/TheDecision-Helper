# The Decision-Helper: Structured Decision Journal

A web app built in Google AI Studio using the Gemini API to help people think through hard choices with clarity. Describe a dilemma once, and the app breaks down trade-offs into structured decision frameworks.

## What It Does
- Single-entry dilemma intake: describe a decision once instead of re-explaining context across separate prompts.
- Pros & Cons breakdown: surfaces upside, downside, and practical friction points side by side.
- Weighted Comparison Table: scores options against custom criteria so priorities stay visible.
- SWOT analysis: maps internal strengths and weaknesses alongside external opportunities and threats.

## Setup & Running Locally
1. Clone this repository.
2. Add your own `GEMINI_API_KEY` to your environment (never hardcode keys in source files).
3. Install dependencies and start the app using the project scripts (for example, `npm install` and `npm run dev` if it is a Node or Vite export).

## Evaluation & QA Workflow
Before sharing this build, I reviewed outputs across:
- Baseline prompts: everyday career, financial, and project dilemmas to check clarity, balance, and tone.
- Edge cases: one-sided dilemmas, missing weights, ambiguous wording, and tight output limits.
- Schema and instruction adherence: checking that Pros & Cons, the weighted Comparison Table, and the SWOT analysis stay distinct and actually reflect the user's dilemma.

Findings from those runs: tightened prompt instructions so weights are applied consistently in the comparison table and reduced overlap between the Pros & Cons list and SWOT sections.

## Known Limits
- Client-side API key handling and browser rate limits depend on your local or AI Studio setup.
- Automated regression tests are not wired up yet, so major prompt edits still need manual spot checks.
