export type DensityState = "low" | "moderate" | "high" | "critical";
export type RiskStatus = "normal" | "watch" | "elevated" | "critical";
export type GateStatus = "open" | "crowded" | "restricted" | "closed";
export type AmenityType =
  | "restroom"
  | "water"
  | "food"
  | "vegetarian-food"
  | "vegan-food"
  | "medical"
  | "accessibility-help"
  | "lost-found"
  | "merchandise"
  | "transport";

export interface Zone {
  id: string;
  name: string;
  capacity: number;
  currentCrowd: number;
  nearestGateIds: string[];
  nearestAmenityIds: string[];
  accessibilityRouteAvailable: boolean;
  riskStatus: RiskStatus;
  assignedVolunteerIds: string[];
}

export interface Gate {
  id: string;
  name: string;
  entryExitType: "entry" | "exit" | "both";
  capacity: number;
  currentCrowd: number;
  queueMinutes: number;
  status: GateStatus;
  nearbyZoneIds: string[];
}

export interface Amenity {
  id: string;
  name: string;
  type: AmenityType;
  zoneId: string;
  status: "open" | "busy" | "closed";
}

export interface Route {
  id: string;
  startId: string;
  endId: string;
  estimatedMinutes: number;
  crowdLevel: DensityState;
  accessibilitySupport: boolean;
  stepFree: boolean;
  blocked: boolean;
  safetyScore: number;
  landmarks: string[];
}

export interface StadiumState {
  name: string;
  zones: Zone[];
  gates: Gate[];
  amenities: Amenity[];
  routes: Route[];
}

export function densityPercent(currentCrowd: number, capacity: number): number {
  if (capacity <= 0) return 100;
  const safeCrowd = Math.max(0, currentCrowd); // guard against negative values from corrupt data
  return Math.round((safeCrowd / capacity) * 100);
}

export function densityState(percent: number): DensityState {
  if (percent <= 50) return "low";
  if (percent <= 70) return "moderate";
  if (percent <= 85) return "high";
  return "critical";
}
