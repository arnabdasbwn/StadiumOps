import { NextResponse } from "next/server";
import { BRIEF_SYSTEM_PROMPT, buildBriefUserPrompt } from "@/lib/ai/prompts";
import { callGroq } from "@/lib/ai/groq";
import { demoIncidents, stadiumState as defaultStadiumState } from "@/lib/data/stadium";
import { recommendCrowdAction } from "@/lib/recommendations/crowd";
import { coerceOperationalBrief, safeJsonParse } from "@/lib/safety/guardrails";
import { isValidStadiumState } from "@/lib/validation/upload";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";
import type { StadiumState } from "@/types/stadium";

function resolveState(value: unknown): StadiumState {
  return isValidStadiumState(value) ? value : defaultStadiumState;
}

async function getBrief(clientState: StadiumState, incidentsCount: number) {
  const safeIncidentsCount = Number.isFinite(incidentsCount) ? Math.max(0, Math.min(incidentsCount, 500)) : 0;
  const recommendation = recommendCrowdAction(clientState, "gate-verizon");
  const fallback = {
    brief: `${recommendation.situation} ${recommendation.recommendedAction} ${safeIncidentsCount} active incident requires control-room monitoring.`,
    recommendedActions: [recommendation.recommendedAction, "Keep critical volunteer alert visible until acknowledged."],
    reason: recommendation.reason
  };
  const promptPreview = buildBriefUserPrompt(clientState, safeIncidentsCount);
  const aiResponse = await callGroq(BRIEF_SYSTEM_PROMPT, promptPreview, true);
  const parsed = aiResponse ? safeJsonParse(aiResponse) : null;

  return {
    ...coerceOperationalBrief(parsed, fallback),
    aiProvider: parsed ? "groq" : "fallback-template"
  };
}

export async function GET(request: Request) {
  if (isRateLimited(getClientIp(request), "ai-brief", { limit: 20, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const result = await getBrief(defaultStadiumState, demoIncidents.length);
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "ai-brief", { limit: 20, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const clientState = resolveState((body as { stadiumState?: unknown }).stadiumState);
  const incidentsCount = typeof (body as { incidentsCount?: unknown }).incidentsCount === "number" ? (body as { incidentsCount: number }).incidentsCount : 0;
  const result = await getBrief(clientState, incidentsCount);
  return NextResponse.json(result);
}