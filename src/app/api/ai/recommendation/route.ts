import { NextResponse } from "next/server";
import { CHAT_SYSTEM_PROMPT, buildChatUserPrompt } from "@/lib/ai/prompts";
import { callGroq } from "@/lib/ai/groq";
import { stadiumState as defaultStadiumState } from "@/lib/data/stadium";
import { recommendCrowdAction } from "@/lib/recommendations/crowd";
import { coerceAIInstruction, safeJsonParse, sanitizeUserText } from "@/lib/safety/guardrails";
import { isValidStadiumState } from "@/lib/validation/upload";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";
import type { StadiumState } from "@/types/stadium";

function resolveState(value: unknown): StadiumState {
  return isValidStadiumState(value) ? value : defaultStadiumState;
}

async function getRecommendation(clientState: StadiumState, focusGateId: string) {
  const safeGateId = sanitizeUserText(focusGateId).slice(0, 80) || "gate-verizon";
  const fallback = recommendCrowdAction(clientState, safeGateId);
  const promptPreview = buildChatUserPrompt(`What is the crowd recommendation for ${safeGateId}?`, clientState);
  const aiResponse = await callGroq(CHAT_SYSTEM_PROMPT, promptPreview, true);
  const parsed = aiResponse ? safeJsonParse(aiResponse) : null;

  return {
    ...coerceAIInstruction(parsed, fallback),
    aiProvider: parsed ? "groq" : "fallback-template"
  };
}

export async function GET() {
  const result = await getRecommendation(defaultStadiumState, "gate-verizon");
  return NextResponse.json(result);
}

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "ai-recommend", { limit: 20, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const clientState = resolveState((body as { stadiumState?: unknown }).stadiumState);
  const focusGateId = String((body as { focusGateId?: unknown }).focusGateId ?? "gate-verizon");
  const result = await getRecommendation(clientState, focusGateId);
  return NextResponse.json(result);
}