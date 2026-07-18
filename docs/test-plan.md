# Test Plan

## Unit Tests

- Upload validation rejects malformed data.
- Crowd density thresholds handle boundary values.
- Accessible route recommendation avoids blocked or stairs-only routes.
- Role access prevents volunteer use of organizer actions.
- AI fallback returns structured instructions.

## Integration Tests

- Volunteer incident is visible to organizer.
- Simulation creates changed crowd state.
- Upload validation reports errors without replacing state.
- Organizer recommendation remains reviewable before broadcast.

## Deployment Smoke Tests

- Vercel production URL loads.
- `/volunteer`, `/organizer`, and `/staff` load.
- API routes return JSON.
- Missing AI key does not crash the app.
- No secrets are visible in browser output.

## Automated Evaluation Coverage - 2026-07-18

Current automated checks cover:

- Required competition files and documentation are present.
- Vercel deployment and AI fallback behavior are documented.
- AI routes stay server-side and avoid public secret exposure.
- MetLife map data includes stadium gates and transit points.
- Upload validation rejects malformed structure, unknown cross references, unrealistic numeric values, and parses quoted CSV fields.
- Crowd and accessibility recommendations stay deterministic and state driven.
- Role permissions block unauthorized organizer/staff/volunteer actions.
- Multilingual translation dictionaries remain complete across supported languages.
- Rate limiting blocks repeated requests and normalizes forwarded client IP headers.

Before submission, run:

```text
npm run typecheck
npm run test
npm run build
```