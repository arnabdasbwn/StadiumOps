import type { AIInstruction } from "../../types/ai";

export function unavailableAIResponse(context = "that request"): AIInstruction {
  return {
    situation: `AI assistance is unavailable for ${context}.`,
    recommendedAction: "Use verified stadium data and escalate to the control room if unsure.",
    reason: "The system could not get a grounded AI response.",
    fanFacingMessage: "Please wait while stadium staff confirm the safest instruction.",
    escalationStatus: "recommended",
    confidence: "needs-review"
  };
}

export function templateTranslation(message: string, language: string): string {
  const prefix = language === "Spanish" ? "ES" : language === "French" ? "FR" : language === "Arabic" ? "AR" : language === "Hindi" ? "HI" : "EN";
  return `[${prefix}] ${message}`;
}
