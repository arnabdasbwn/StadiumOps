export type UserRole = "volunteer" | "organizer" | "staff";

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  assignedZoneId?: string;
  staffGroup?: "medical" | "cleaning" | "security" | "accessibility" | "maintenance";
}
