export type Confidence = "high" | "medium" | "low" | "needs-review";

export interface AIInstruction {
  situation: string;
  recommendedAction: string;
  reason: string;
  fanFacingMessage: string;
  escalationStatus: "not-needed" | "recommended" | "required";
  confidence: Confidence;
}
