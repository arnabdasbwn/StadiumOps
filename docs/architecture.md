# Architecture

The app separates UI, data, validation, recommendations, AI prompting, safety guardrails, and API routes.

- `src/app`: Next.js pages and backend API routes.
- `src/components`: reusable UI components grouped by domain.
- `src/lib/data`: synthetic state and demo users.
- `src/lib/validation`: upload schema validation.
- `src/lib/recommendations`: deterministic crowd and accessibility recommendations.
- `src/lib/ai`: fallback responses and prompt builders.
- `src/lib/safety`: input sanitization and response guardrails.
- `src/types`: domain contracts.

AI routes are server-side only so keys stay out of the browser bundle and Vercel can store secrets safely.


MetLife map implementation:
- `src/data/metlife-map.ts` stores stadium-specific levels, gates, guest-services booths, food locations, and transit points.
- `src/components/metlife/MetLifeInteractiveMap.tsx` renders the layer selector, POI filters, image map, and volunteer guidance panel.
- `public/maps` contains the local MetLife Stadium map assets used by the app.
