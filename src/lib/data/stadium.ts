import syntheticState from "../../data/synthetic-stadium.json";
import type { StadiumState } from "../../types/stadium";
import type { DemoUser } from "../../types/users";
import type { Incident } from "../../types/incidents";
import type { Alert } from "../../types/alerts";

export const stadiumState = syntheticState as StadiumState;

export const demoUsers: DemoUser[] = [
  { id: "vol-2", name: "Sam Volunteer", role: "volunteer", assignedZoneId: "zone-plaza-east" },
  { id: "org-1", name: "Control Room", role: "organizer" },
  { id: "staff-med-1", name: "Medical Team 1", role: "staff", staffGroup: "medical" },
  { id: "staff-clean-1", name: "Cleaning Team 1", role: "staff", staffGroup: "cleaning" }
];

export const demoIncidents: Incident[] = [
  {
    id: "inc-1",
    type: "overcrowding",
    locationId: "zone-plaza-east",
    severity: "high",
    description: "Queue from Verizon Gate is backing into the East Plaza before match entry.",
    reporterId: "vol-2",
    createdAt: new Date("2026-07-14T14:20:00.000Z").toISOString(),
    status: "acknowledged",
    aiSummary: "Verizon Gate congestion is affecting East Plaza movement. Redirect fans toward MetLife Gate and assign support near the outer concourse walkway."
  }
];

export const demoAlerts: Alert[] = [
  {
    id: "alert-1",
    targetRole: "volunteer",
    targetZoneId: "zone-plaza-east",
    priority: "critical",
    title: "Verizon Gate crowd risk",
    message: "Redirect incoming fans from Verizon Gate toward MetLife Gate for the next 10 minutes.",
    reason: "Verizon Gate is above 85% capacity and MetLife Gate has a shorter queue.",
    acknowledgedBy: [],
    createdAt: new Date("2026-07-14T14:22:00.000Z").toISOString()
  }
];

export function getZone(id: string) {
  return stadiumState.zones.find((zone) => zone.id === id);
}

export function getGate(id: string) {
  return stadiumState.gates.find((gate) => gate.id === id);
}