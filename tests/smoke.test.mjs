import { access, readFile } from "node:fs/promises";
import { constants } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const requiredFiles = [
  ".gitignore",
  "src/app/page.tsx",
  "src/app/volunteer/page.tsx",
  "src/app/map/page.tsx",
  "src/components/metlife/MetLifeInteractiveMap.tsx",
  "src/data/metlife-map.ts",
  "public/maps/MetLife-Stadium-Plaza-Level-3-2-26-43215441dc.jpg",
  "src/app/organizer/page.tsx",
  "src/app/staff/page.tsx",
  "src/app/api/ai/chat/route.ts",
  "src/app/api/upload/route.ts",
  "src/lib/validation/upload.ts",
  "src/lib/recommendations/crowd.ts",
  "src/lib/ai/groq.ts",
  "src/lib/safety/guardrails.ts",
  "src/context/StadiumContext.tsx",
  "docs/security-review.md",
  "docs/code-quality-review.md",
  "docs/test-plan.md",
  "docs/deployment-vercel.md",
  "vercel.json"
];

test("competition-critical files exist", async () => {
  await Promise.all(requiredFiles.map((file) => access(file, constants.R_OK)));
});

test("README documents Vercel and AI fallback behavior", async () => {
  const readme = await readFile("README.md", "utf8");
  assert.match(readme, /Vercel/);
  assert.match(readme, /fallback/i);
});

test("AI routes stay server-side and avoid public secret exposure", async () => {
  const route = await readFile("src/app/api/ai/chat/route.ts", "utf8");
  const provider = await readFile("src/lib/ai/groq.ts", "utf8");
  assert.match(provider, /process\.env\.GROQ_API_KEY/);
  assert.doesNotMatch(route, /NEXT_PUBLIC_.*KEY/);
  assert.doesNotMatch(provider, /NEXT_PUBLIC_.*KEY/);
});

test("MetLife map data includes stadium gates and transit points", async () => {
  const data = await readFile("src/data/metlife-map.ts", "utf8");
  assert.match(data, /MetLife Gate/);
  assert.match(data, /Verizon Gate/);
  assert.match(data, /HCLTech Entrance/);
  assert.match(data, /Moody's Entrance/);
  assert.match(data, /Meadowlands Rail Service/);
});

test("CSV parser and validation helpers are hardened and exported", async () => {
  const uploadCode = await readFile("src/lib/validation/upload.ts", "utf8");
  assert.match(uploadCode, /export function parseCSVToStadiumState/);
  assert.match(uploadCode, /export function validateStadiumState/);
  assert.match(uploadCode, /MAX_UPLOAD_BYTES/);
  assert.match(uploadCode, /validateIdList/);
});

test("AI response handling validates provider output", async () => {
  const guardrails = await readFile("src/lib/safety/guardrails.ts", "utf8");
  assert.match(guardrails, /coerceAIInstruction/);
  assert.match(guardrails, /coerceIncidentSummary/);
  assert.match(guardrails, /safeJsonParse/);
});

test("local env files are ignored", async () => {
  const gitignore = await readFile(".gitignore", "utf8");
  assert.match(gitignore, /\.env\*\.local/);
  assert.match(gitignore, /node_modules\//);
  assert.match(gitignore, /\.next\//);
});