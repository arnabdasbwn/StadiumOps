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
