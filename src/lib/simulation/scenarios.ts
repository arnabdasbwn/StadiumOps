import type { StadiumState } from "../../types/stadium";

export function applyScenario(state: StadiumState, scenarioId: string): StadiumState {
  if (scenarioId === "gate-surge") {
    return {
      ...state,
      gates: state.gates.map((gate) =>
        gate.id === "gate-verizon" ? { ...gate, currentCrowd: Math.max(gate.currentCrowd, 3100), queueMinutes: 24, status: "crowded" } : gate
      ),
      zones: state.zones.map((zone) =>
        zone.id === "zone-plaza-east" ? { ...zone, currentCrowd: Math.max(zone.currentCrowd, 5900), riskStatus: "critical" } : zone
      )
    };
  }

  if (scenarioId === "block-route") {
    return {
      ...state,
      routes: state.routes.map((route) =>
        route.id === "route-east-upper-family" ? { ...route, blocked: true } : route
      )
    };
  }

  console.warn(`[applyScenario] Unrecognized scenario ID: "${scenarioId}". Returning unchanged state.`);
  return state;
}