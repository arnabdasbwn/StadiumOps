export type AlertPriority = "info" | "warning" | "high" | "critical";

export interface Alert {
  id: string;
  targetRole: "volunteer" | "organizer" | "staff";
  targetZoneId?: string;
  priority: AlertPriority;
  title: string;
  message: string;
  reason: string;
  acknowledgedBy: string[];
  createdAt: string;
}
