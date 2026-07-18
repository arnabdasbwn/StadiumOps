# StadiumOps Resume Context

## Project

StadiumOps Volunteer Copilot is a Next.js + TypeScript web app for stadium volunteers and organizers. It is targeted to the planned FIFA World Cup final at MetLife Stadium and is intended for competition judging by AI/automated software.

The app focuses on one primary persona: stadium volunteers. It supports organizer and staff views enough to demonstrate operational coordination.

## Core Requirements Source

The original SRS requested:

- Volunteer mobile interface
- Organizer dashboard
- Venue staff task view
- Synthetic stadium data
- CSV/JSON upload validation
- Crowd density by zone/gate
- Crowd threshold alerts
- GenAI volunteer assistant
- AI-generated recommendations with reasoning
- Multilingual fan-facing instructions
- Accessibility route support
- Incident reporting and AI summaries
- Role-based demo login
- Vercel deployment
- Documentation, README, test plan, security review, code quality review, competition-readiness review

## Current Stack

- Next.js App Router
- TypeScript strict mode
- React 19
- Vercel deployment target
- Node built-in test runner for smoke tests
- Server-side API routes for AI/fallback logic

## Important Commands

```powershell
npm install
npm run dev
npm run typecheck
npm run test
npm run build
```

Local dev URL:

```text
http://localhost:3000
```

MetLife map route:

```text
http://localhost:3000/map
```

## Verification Status

The following checks and builds pass successfully:

```text
npm run typecheck
npm run test
npm run build
```

`npm audit` reports moderate vulnerabilities through Next/PostCSS. Do not run `npm audit fix --force` blindly because npm suggests breaking dependencies.

## Key Fixes & Layout Upgrades

- **Demo User Profile Cleanup:** Removed "Ava Volunteer" from the mock dataset and added active session validation in `StadiumContext.tsx` to automatically redirect users signed in with stale credentials.
- **Header Top Menu Redesign:** Removed the active user name/role badge from the topbar menu to align with a sleeker interface layout.
- **Local Setup Issue Fixed:**
  - `package.json` was rewritten as BOM-free UTF-8 (previously had a UTF-8 BOM causing build failures).
  - `src/lib/auth/access.ts` was corrected by typing the permission map as `Record<string, UserRole[]>` to resolve TypeScript tuple inference warnings.

## Main Routes

- `/` landing page
- `/login` demo role selection
- `/volunteer` volunteer copilot screen
- `/organizer` organizer dashboard
- `/staff` venue staff tasks
- `/map` MetLife Stadium interactive operations map

## API Routes

- `/api/ai/chat`
- `/api/ai/recommendation`
- `/api/ai/incident-summary`
- `/api/ai/brief`
- `/api/upload`
- `/api/simulate`

AI routes query GroqCloud via `GROQ_API_KEY` for active live completions, defaulting to robust grounded templates if the API key is not configured.

## Key Files

### Config

- `package.json`
- `next.config.ts`
- `tsconfig.json`
- `vercel.json`
- `.env.example`
- `.env.local`

### App Pages

- `src/app/layout.tsx`
- `src/app/page.tsx`
- `src/app/login/page.tsx`
- `src/app/volunteer/page.tsx`
- `src/app/organizer/page.tsx`
- `src/app/staff/page.tsx`
- `src/app/map/page.tsx`
- `src/app/globals.css`

### Data

- `src/data/synthetic-stadium.json`
- `src/data/demo-scenarios.json`
- `src/data/emergency-phrases.json`
- `src/data/metlife-map.ts`

### Domain Logic

- `src/lib/data/stadium.ts`
- `src/lib/auth/access.ts`
- `src/lib/validation/upload.ts`
- `src/lib/recommendations/crowd.ts`
- `src/lib/safety/guardrails.ts`
- `src/lib/ai/fallback.ts`
- `src/lib/ai/prompts.ts`
- `src/lib/ai/groq.ts` (Active GroqCloud Llama client)
- `src/lib/ai/openai.ts` (Legacy compatibility wrapper)
- `src/lib/i18n/translations.ts` (Global UI translation dictionary)
- `src/lib/simulation/scenarios.ts`

### Types

- `src/types/stadium.ts`
- `src/types/users.ts`
- `src/types/incidents.ts`
- `src/types/alerts.ts`
- `src/types/ai.ts`

### Components

- `src/components/metlife/MetLifeInteractiveMap.tsx`
- `src/components/common/StatusBadge.tsx`
- `src/components/ai/AIResponseCard.tsx`
- `src/components/alerts/CrowdAlertPanel.tsx`
- `src/components/volunteer/VolunteerShell.tsx`
- `src/components/organizer/ZoneDensityGrid.tsx`
- `src/components/staff/StaffTaskBoard.tsx`
- `src/components/data-upload/UploadValidationReport.tsx`
- `src/components/incidents/IncidentReportForm.tsx` (Interactive incident reporting panel)
- `src/components/accessibility/AccessibleRouteCard.tsx`
- `src/components/multilingual/LanguageSelector.tsx` (Global language dropdown selector)

### Tests

- `tests/smoke.test.mjs` (Critical file & env smoke tests)
- `tests/access-control/access.test.ts` (Role-based access validation unit tests)
- `tests/ai-fallback/fallback.test.ts` (AI grounding & translation fallbacks unit tests)
- `tests/recommendations/recommendations.test.ts` (Crowd redirect & accessibility route unit tests)
- `tests/validation/upload.test.ts` (JSON validation & CSV parser unit tests)
- `tests/multilingual/i18n.test.ts` (UI translation keys complete verification)

## Documentation Files

- `README.md`
- `docs/architecture.md`
- `docs/data-model.md`
- `docs/ai-design.md`
- `docs/prompt-history.md`
- `docs/demo-script.md`
- `docs/upload-format.md`
- `docs/test-plan.md`
- `docs/security-review.md`
- `docs/code-quality-review.md`
- `docs/accessibility-review.md`
- `docs/competition-readiness.md`
- `docs/deployment-vercel.md`
- `docs/environment-variables.md`
- `docs/known-limitations.md`
- `docs/linkedin-post-notes.md`

## MetLife Stadium Context

User added local map assets in `maps/`. These were copied into `public/maps/` so Next can serve them.

### Public Map Assets

- `public/maps/MetLife-Stadium-Plaza-Level-3-2-26-43215441dc.jpg`
- `public/maps/MetLife-Stadium-Map_Level-100-3-2-26.pdf-8a8319124c.jpg`
- `public/maps/MetLife-Stadium-Map_Level-200-3-2-26-140d982a62.png`
- `public/maps/MetLife-Stadium-Map_Level-300-3-2-26-4e54cfabd3.png`
- `public/maps/MetLife-Stadium-Seating-Map-3-2-26-a168abb39c.jpg`
- `public/maps/MetLife-Stadium-Parking-Map_2026-3-2-26-21906c0f8b.pdf`
- `public/maps/Giants-Parking-2025-e972e58c51.png`

### MetLife Map Implementation

`src/data/metlife-map.ts` defines:

- Map levels: Plaza, 100, 200, 300, Parking/Transit
- POI types: gate, guest services, food, accessibility, transport, parking, restroom, store
- POIs with approximate x/y marker positions over local maps
- Volunteer operational notes/actions per POI

`src/components/metlife/MetLifeInteractiveMap.tsx` renders:

- Level selector
- POI filters
- Map image
- Clickable pins
- Detail panel with operational guidance

### MetLife Locations Included

- MetLife Gate
- Verizon Gate
- HCLTech Entrance
- Moody's Entrance
- AMEX Entrance
- Guest Services near Sections 124, 149, 227, 249, 303, 324, 328, 349
- Shah's Halal near Section 126
- Vegetarian option reference near Section 117
- Kosher option reference near Section 144
- Meadowlands Rail Service
- Coach USA / Lot K Bus Area

### Official Sources Consulted

- MetLife Interactive Concourse Map: https://www.metlifestadium.com/plan-your-visit/interactive-concourse-map
- MetLife Public Transportation: https://www.metlifestadium.com/plan-your-visit/public-transportation
- MetLife Accessibility: https://www.metlifestadium.com/plan-your-visit/accessibility
- MetLife Dining Options: https://www.metlifestadium.com/plan-your-visit/dining-options-locations

The interactive concourse map page did not expose all POI data in server-rendered HTML, so local user-provided map assets are the primary visual source, supplemented by official named locations from MetLife pages.

## Current Stadium Seed State

`src/data/synthetic-stadium.json` now targets MetLife Stadium.

Main zones:

- `zone-plaza-east`: Verizon Gate / East Plaza, critical density
- `zone-plaza-south`: MetLife Gate / South Plaza, normal density
- `zone-upper-family`: Upper Concourse Family Support near Sections 324-328

Main gates:

- `gate-verizon`: crowded, high queue
- `gate-metlife`: open, lower queue
- `gate-hcltech`: open
- `gate-moodys`: open

Main route scenario:

- Redirect from Verizon Gate to MetLife Gate.
- Accessible step-free route from East Plaza to upper family support area.

## Known Limitations

- Real-time updates depend on local client-side event notifications and context triggers; no WebSockets or database persistence layer is implemented.
- Secure API key administration relies on environment variables (`GROQ_API_KEY` on server endpoints).

## Suggested Next Steps

1. Configure Vercel serverless environment variables with the `GROQ_API_KEY` for deployment.
2. Incorporate additional synthetic incident types to model transit delays, parking queues, or tickets issues.
3. Integrate end-to-end integration tests using Playwright.

## Important Instruction Carryover

The user wants implementation to strictly follow the approved plan and competition-readiness focus. The project should stay pragmatic, deployable to Vercel, safe for AI judging, and centered on MetLife Stadium volunteer operations rather than becoming a generic stadium chatbot.