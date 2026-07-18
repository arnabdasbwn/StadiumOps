import { NextResponse } from "next/server";
import { CHAT_SYSTEM_PROMPT, buildChatUserPrompt } from "@/lib/ai/prompts";
import { callGroq } from "@/lib/ai/groq";
import { unavailableAIResponse } from "@/lib/ai/fallback";
import { stadiumState as defaultStadiumState } from "@/lib/data/stadium";
import { recommendAccessibleRoute, recommendCrowdAction } from "@/lib/recommendations/crowd";
import { coerceAIInstruction, safeJsonParse, sanitizeUserText } from "@/lib/safety/guardrails";
import { isValidStadiumState } from "@/lib/validation/upload";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";
import type { StadiumState } from "@/types/stadium";

function resolveState(value: unknown): StadiumState {
  return isValidStadiumState(value) ? value : defaultStadiumState;
}

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "ai-chat", { limit: 30, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const question = sanitizeUserText(String((body as { question?: unknown }).question ?? ""));
  const clientState = resolveState((body as { stadiumState?: unknown }).stadiumState);

  if (!question) {
    return NextResponse.json(unavailableAIResponse("an empty volunteer question"), { status: 400 });
  }

  const lower = question.toLowerCase();
  const fallback = lower.includes("wheelchair") || lower.includes("step-free")
    ? recommendAccessibleRoute(clientState, "zone-plaza-east", "zone-upper-family")
    : recommendCrowdAction(clientState, "gate-verizon");

  const promptPreview = buildChatUserPrompt(question, clientState);
  const aiResponse = await callGroq(CHAT_SYSTEM_PROMPT, promptPreview, true);

  if (aiResponse) {
    const parsed = safeJsonParse(aiResponse);
    return NextResponse.json({
      ...coerceAIInstruction(parsed, fallback),
      promptPreview: promptPreview.slice(0, 900),
      aiProvider: parsed ? "groq" : "fallback-template"
    });
  }

  return NextResponse.json({
    ...coerceAIInstruction(fallback, fallback),
    promptPreview: promptPreview.slice(0, 900),
    aiProvider: "fallback-template"
  });
}