# Security Review

- API keys must be stored only in environment variables.
- AI routes must remain server-side.
- Uploads validate type and schema before use.
- Admin actions are role-gated.
- User text is sanitized before prompt or display usage.
- Prompt injection attempts should not override system behavior.
- Incident reports should avoid unnecessary personal information.
- Error messages should not leak stack traces or secrets.
- Run dependency audit before final submission.

## Security QA Pass - 2026-07-17

Completed fixes:

- Added `.gitignore` entries for `.env`, `.env*.local`, `node_modules`, `.next`, build outputs, logs, editor folders, and TypeScript build info.
- Added deployment security headers in `next.config.ts`:
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `X-Frame-Options: SAMEORIGIN`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- Disabled the `X-Powered-By` header.
- Hardened upload validation with content-size limits, record limits, ID format checks, enum allowlists, realistic numeric bounds, and cross-reference checks between zones, gates, amenities, and routes.
- Added CSV quote handling and per-line limits for CSV uploads.
- Hardened `/api/upload` with content-length checks, generic error messages, and JSON/CSV content-type enforcement.
- Hardened AI routes so client-supplied stadium state is only used after validation; otherwise the server falls back to trusted demo state.
- Added AI response coercion for chat/recommendations, incident summaries, and operational briefs before returning model output to the UI.
- Added safe JSON parsing and bounded text sanitation for user/model text.
- Removed verbose provider response-body logging from Groq errors and added request timeout handling.
- Hardened simulation API to accept only known scenario IDs.
- Hardened client `localStorage` restore so corrupted or oversized stored data cannot crash the app or bypass stadium-state validation.
- Sanitized incident descriptions, broadcast messages, custom demo names, location IDs, and reporter IDs before storage or API submission.
- Updated smoke tests to check server-side secret handling, validation hardening, AI output coercion, and ignored local env files.

Verification completed:

```text
npm run typecheck
npm run test
npm run build
```

## Security Review Update - 2026-07-18

Completed:

- Replaced interval-based in-memory rate-limit cleanup with lazy pruning to avoid background timers in serverless execution.
- Added IP normalization tests for forwarded headers and bounded limiter behavior.
- Removed raw provider error logging from the Groq wrapper; provider failures now return `null` and use existing fallback responses.
- Confirmed `.env.local` remains ignored and API secrets are only referenced from server-side code.
- Confirmed client upload validation rejects malformed references and unrealistic numeric data before replacing stadium state.
- Added a narrow `postcss@8.5.10` npm override to address the moderate PostCSS advisory through Next.js without using `npm audit fix --force`.

Current dependency audit:

```text
npm audit --audit-level=moderate
found 0 vulnerabilities
```

Residual risk:

- This remains a competition MVP without production identity, CSRF protection, persistent database authorization, or distributed rate limiting. Add those before any real event operations deployment.
- npm reports that `sharp` has an install script pending `allowScripts` approval. Review and approve it only if local image optimization requires the native sharp install path.