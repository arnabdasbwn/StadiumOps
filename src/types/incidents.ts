export type IncidentType =
  | "medical"
  | "security"
  | "lost-child"
  | "overcrowding"
  | "blocked-route"
  | "cleaning-required"
  | "spill"
  | "broken-facility"
  | "accessibility-assistance"
  | "other";

export type Severity = "low" | "medium" | "high" | "critical";
export type IncidentStatus = "new" | "acknowledged" | "assigned" | "in-progress" | "resolved" | "escalated";

export interface Incident {
  id: string;
  type: IncidentType;
  locationId: string;
  severity: Severity;
  description: string;
  reporterId: string;
  createdAt: string;
  status: IncidentStatus;
  aiSummary?: string;
  assignedToId?: string;
}
