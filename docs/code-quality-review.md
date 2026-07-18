# Code Quality Review

- TypeScript strict mode is enabled.
- Domain types are centralized under `src/types`.
- Business logic is separated from UI.
- AI fallback behavior is deterministic and testable.
- Visible UI actions are represented in the demo screens.
- Avoid hard-coded final answers by deriving recommendations from stadium state.
- Keep README and docs aligned with implemented behavior.
- Run typecheck, tests, and production build before submission.

## QA Pass - 2026-07-17

Completed:

- TypeScript strict check passes.
- Smoke test suite passes with checks for critical files, server-side AI secrets, MetLife map data, upload hardening, AI output validation, and `.gitignore` coverage.
- Production build passes.
- Removed stale OpenAI-specific smoke assertions after Groq became the active provider wrapper.
- Reduced unchecked `any` usage in API routes and validation paths.
## Metric Improvement Pass - 2026-07-18

Completed:

- Memoized Stadium context actions and provider value to reduce unnecessary consumer re-renders.
- Memoized volunteer page derived state for current zone, risk, active alerts, and multilingual phrases.
- Memoized MetLife map level, POI, live telemetry, and active-incident lookups.
- Removed unused imports, unused context values, stale derived variables, and noisy comments.
- Normalized `package.json` formatting and kept it UTF-8 without BOM for Next.js compatibility.
- Added `type: module` so Node test execution does not emit module type warnings.
- Removed malformed mojibake from visible UI strings while preserving intentional localized translations.

Verification target:

```text
npm run typecheck
npm run test
npm run build
```