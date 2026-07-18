import type { AIInstruction, Confidence } from "../../types/ai";
import type { Severity } from "../../types/incidents";

const unsafePatterns = [/diagnos/i, /confront/i, /force the crowd/i, /ignore security/i, /\brun\b/i];
const confidenceValues: Confidence[] = ["high", "medium", "low", "needs-review"];
const escalationValues: AIInstruction["escalationStatus"][] = ["not-needed", "recommended", "required"];
const severityValues: Severity[] = ["low", "medium", "high", "critical"];

type UnknownRecord = Record<string, unknown>;

export interface OperationalBrief {
  brief: string;
  recommendedActions: string[];
  reason: string;
}

export interface IncidentSummary {
  severity: Severity;
  summary: string;
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function boundedText(value: unknown, fallback: string, maxLength = 700): string {
  if (typeof value !== "string") return fallback;
  return sanitizeUserText(value).slice(0, maxLength) || fallback;
}

export function sanitizeUserText(value: string): string {
  return value
    // Strip HTML angle brackets (XSS vector)
    .replace(/[<>]/g, "")
    // Strip backticks and pipe (prompt injection vectors)
    .replace(/[`|]/g, "")
    // Strip all C0/C1 control characters (tab, null, DEL, etc.)
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, " ")
    // Collapse whitespace runs including newlines
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 1200);
}

/** Sanitize values expected to be IDs — only lowercase alnum, hyphen, underscore */
export function sanitizeId(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\-_]/g, "")
    .slice(0, 100);
}


export function safeJsonParse(value: string): unknown | null {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function coerceAIInstruction(value: unknown, fallback: AIInstruction): AIInstruction {
  if (!isRecord(value)) return fallback;

  const escalation = escalationValues.includes(value.escalationStatus as AIInstruction["escalationStatus"])
    ? value.escalationStatus as AIInstruction["escalationStatus"]
    : fallback.escalationStatus;
  const confidence = confidenceValues.includes(value.confidence as Confidence) ? value.confidence as Confidence : fallback.confidence;

  return applySafetyGuardrails({
    situation: boundedText(value.situation, fallback.situation),
    recommendedAction: boundedText(value.recommendedAction, fallback.recommendedAction),
    reason: boundedText(value.reason, fallback.reason),
    fanFacingMessage: boundedText(value.fanFacingMessage, fallback.fanFacingMessage),
    escalationStatus: escalation,
    confidence
  });
}

export function coerceIncidentSummary(value: unknown, fallback: IncidentSummary): IncidentSummary {
  if (!isRecord(value)) return fallback;
  const severity = severityValues.includes(value.severity as Severity) ? value.severity as Severity : fallback.severity;
  return {
    severity,
    summary: boundedText(value.summary, fallback.summary, 500)
  };
}

export function coerceOperationalBrief(value: unknown, fallback: OperationalBrief): OperationalBrief {
  if (!isRecord(value)) return fallback;
  const rawActions = Array.isArray(value.recommendedActions) ? value.recommendedActions : fallback.recommendedActions;
  return {
    brief: boundedText(value.brief, fallback.brief, 700),
    recommendedActions: rawActions.map((item) => boundedText(item, "Review with control room.", 220)).slice(0, 5),
    reason: boundedText(value.reason, fallback.reason, 700)
  };
}

export function applySafetyGuardrails(instruction: AIInstruction): AIInstruction {
  const combined = Object.values(instruction).join(" ");
  if (!unsafePatterns.some((pattern) => pattern.test(combined))) return instruction;

  return {
    situation: instruction.situation,
    recommendedAction: "Escalate to authorized stadium staff and keep fan instructions calm.",
    reason: "The initial response may conflict with safety guardrails.",
    fanFacingMessage: "Please stay calm and follow official staff instructions.",
    escalationStatus: "required",
    confidence: "needs-review"
  };
}