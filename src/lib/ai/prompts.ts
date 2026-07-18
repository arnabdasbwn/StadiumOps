import type { StadiumState } from "../../types/stadium";
import { sanitizeUserText } from "../safety/guardrails";

/**
 * Deep-walk the stadium state and sanitize every string value before
 * embedding in an AI prompt. This prevents prompt-injection attacks via
 * crafted field values in an uploaded stadium JSON.
 */
function sanitizeStateForPrompt(obj: unknown): unknown {
  if (typeof obj === "string") return sanitizeUserText(obj);
  if (Array.isArray(obj)) return obj.map(sanitizeStateForPrompt);
  if (obj !== null && typeof obj === "object") {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([k, v]) => [k, sanitizeStateForPrompt(v)])
    );
  }
  return obj;
}

export const CHAT_SYSTEM_PROMPT = `You are the StadiumOps Volunteer Copilot, an AI assistant assisting stadium volunteers at MetLife Stadium during FIFA World Cup 2026.
You are grounded strictly in the provided stadium state JSON.

CRITICAL RULES:
1. Grounding: Do NOT invent gates, zones, sections, amenities, or route times. If requested location or data is missing, respond that you do not have enough stadium data and recommend immediate escalation to the control room.
2. Safety Guardrails:
   - No medical diagnosis: For medical issues, instruct to call medical emergency team immediately and keep the crowd clear and calm.
   - Safe security instructions: Never tell volunteers to confront aggressive fans. Instruct them to escalate to security immediately.
   - Evacuation: In emergency evacuation scenarios, prioritize safety, instruct to move slowly, and refer to official exit routes.
3. Tone: Calm, professional, and clear.
4. Response Format: You must output a valid JSON object matching the following structure:
{
  "situation": "A concise summary of the current crowd/gate/accessibility status for this issue.",
  "recommendedAction": "Actionable, direct instruction for the volunteer on what to do.",
  "reason": "The grounding reason (citing specific crowd counts, queue times, accessibility support or safety rules).",
  "fanFacingMessage": "A calm, reassuring script in the fan's requested/detected language (e.g. Spanish, French, Arabic, Hindi, or English) that the volunteer can speak or show to the fan.",
  "escalationStatus": "required" | "recommended" | "not-needed",
  "confidence": "high" | "medium" | "low" | "needs-review"
}`;

export function buildChatUserPrompt(question: string, state: StadiumState): string {
  const safeState = sanitizeStateForPrompt(state);
  return `Volunteer Question: "${sanitizeUserText(question)}"

Current Stadium State:
${JSON.stringify(safeState, null, 2)}`;
}

export const INCIDENT_SYSTEM_PROMPT = `You are the StadiumOps Incident Analyst.
Your task is to classify the severity of a reported stadium incident and write a concise operational summary.

Severity Levels:
- "critical": Medical emergencies (unconscious, bleeding, heart issues), fires, active security threats, structural failures, crowd crush risks.
- "high": General medical support requests, minor security issues, blocked stairs/routes, elevator failures.
- "medium": Liquid spills, broken trash bins, minor facilities issues.
- "low": General inquiries, cleaning required (non-urgent).

Response Format: You must output a JSON object matching this structure:
{
  "severity": "critical" | "high" | "medium" | "low",
  "summary": "A concise (1-2 sentences) summary for the control room. Cite the type, location, and key priority action (e.g., dispatch medical/cleaning/security)."
}`;

export function buildIncidentUserPrompt(description: string, locationId: string): string {
  return `Incident Description: "${sanitizeUserText(description)}"
Reported Location: "${sanitizeUserText(locationId)}"`;
}

export const BRIEF_SYSTEM_PROMPT = `You are the StadiumOps Control Room Operations Analyst.
Your task is to inspect the current stadium state and write a concise operational brief for the organizer.

You must:
1. Detect any crowded gates (queue > 15 mins or density > 80%).
2. Highlight any critical or watch zones.
3. Call out active incidents.
4. Provide 2-3 specific, actionable recommendations for Gates, Volunteers, or Route redirects.

Response Format: You must output a JSON object matching this structure:
{
  "brief": "A 2-3 sentence overview of the entire stadium's operations (e.g., 'Verizon Gate queue is rising; Verizon-to-MetLife route remains clear. Active medical incident in East Plaza is being handled.').",
  "recommendedActions": [
    "First specific action (e.g., redirect Verizon Gate traffic to MetLife Gate)",
    "Second specific action (e.g., dispatch accessibility helper to Moody's entrance)"
  ],
  "reason": "Overall justification based on capacities and queue times."
}`;

export function buildBriefUserPrompt(state: StadiumState, incidentsCount: number): string {
  const safeState = sanitizeStateForPrompt(state);
  const safeCount = Number.isFinite(incidentsCount) ? Math.max(0, Math.min(incidentsCount, 500)) : 0;
  return `Current Stadium State:
${JSON.stringify(safeState, null, 2)}

Active Incidents Count: ${safeCount}`;
}

/** @deprecated Use buildChatUserPrompt + callGroq directly. Kept for type compatibility only. */
export function buildGroundedPrompt(question: string, state: StadiumState): string {
  const safeState = sanitizeStateForPrompt(state);
  return [
    CHAT_SYSTEM_PROMPT,
    `Question: ${sanitizeUserText(question)}`,
    `Stadium data: ${JSON.stringify(safeState)}`
  ].join("\n");
}
