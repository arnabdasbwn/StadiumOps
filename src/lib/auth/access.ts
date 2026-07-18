import type { UserRole } from "../../types/users";

const permissions: Record<string, UserRole[]> = {
  uploadData: ["organizer"],
  simulateCrowd: ["organizer"],
  reviewAIRecommendation: ["organizer"],
  reportIncident: ["volunteer", "organizer"],
  updateAssignedTask: ["staff", "organizer"],
  viewOrganizerDashboard: ["organizer"],
  viewVolunteerDashboard: ["volunteer"],
  viewStaffDashboard: ["staff"]
};

export type Permission = keyof typeof permissions;

export function can(role: UserRole, permission: Permission): boolean {
  return permissions[permission].includes(role);
}
