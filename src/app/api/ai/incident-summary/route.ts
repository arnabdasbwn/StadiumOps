import { NextResponse } from "next/server";
import { INCIDENT_SYSTEM_PROMPT, buildIncidentUserPrompt } from "@/lib/ai/prompts";
import { callGroq } from "@/lib/ai/groq";
import { coerceIncidentSummary, safeJsonParse, sanitizeUserText } from "@/lib/safety/guardrails";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";
import type { Severity } from "@/types/incidents";

function classify(description: string): Severity {
  const lower = description.toLowerCase();
  if (lower.includes("unconscious") || lower.includes("crush") || lower.includes("fire")) return "critical";
  if (lower.includes("medical") || lower.includes("security") || lower.includes("blocked")) return "high";
  if (lower.includes("spill") || lower.includes("broken")) return "medium";
  return "low";
}

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "ai-incident", { limit: 20, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const description = sanitizeUserText(String((body as { description?: unknown }).description ?? ""));
  const locationId = sanitizeUserText(String((body as { locationId?: unknown }).locationId ?? "unknown location"));

  if (!description) {
    return NextResponse.json({
      severity: "low",
      summary: "Incident details are missing. Ask reporter for location, type, severity, and immediate safety concerns.",
      aiProvider: "fallback-template"
    });
  }

  const severity = classify(description);
  const fallback = {
    severity,
    summary: `${severity.toUpperCase()} incident at ${locationId}: ${description}. Assign the relevant response team and keep volunteer instructions calm.`
  };
  const promptPreview = buildIncidentUserPrompt(description, locationId);
  const aiResponse = await callGroq(INCIDENT_SYSTEM_PROMPT, promptPreview, true);
  const parsed = aiResponse ? safeJsonParse(aiResponse) : null;

  return NextResponse.json({
    ...coerceIncidentSummary(parsed, fallback),
    aiProvider: parsed ? "groq" : "fallback-template"
  });
}