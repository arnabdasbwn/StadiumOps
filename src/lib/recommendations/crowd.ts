import type { DensityState, Gate, StadiumState, Zone } from "../../types/stadium";
import type { AIInstruction } from "../../types/ai";
function densityPercent(currentCrowd: number, capacity: number): number {
  if (capacity <= 0) return 100;
  return Math.round((currentCrowd / capacity) * 100);
}

function densityState(percent: number): DensityState {
  if (percent <= 50) return "low";
  if (percent <= 70) return "moderate";
  if (percent <= 85) return "high";
  return "critical";
}

export function zoneRisk(zone: Zone) {
  const percent = densityPercent(zone.currentCrowd, zone.capacity);
  return { percent, state: densityState(percent) };
}

export function gateRisk(gate: Gate) {
  const percent = densityPercent(gate.currentCrowd, gate.capacity);
  return { percent, state: densityState(percent) };
}

export function recommendCrowdAction(state: StadiumState, focusGateId = "gate-verizon"): AIInstruction {
  // Guard: nothing to do if stadium has no gates loaded yet
  if (!state.gates || state.gates.length === 0) {
    return {
      situation: "Stadium gate data is not loaded.",
      recommendedAction: "Contact the control room for current gate status.",
      reason: "No gate data available in the current stadium state.",
      fanFacingMessage: "Please follow nearby staff for directions.",
      escalationStatus: "required",
      confidence: "needs-review"
    };
  }

  const gate = state.gates.find((item) => item.id === focusGateId) ?? state.gates[0];
  const gatePercent = densityPercent(gate.currentCrowd, gate.capacity);
  const saferGate = state.gates
    .filter((item) => item.id !== gate.id && item.status !== "closed")
    .sort((a, b) => {
      const diff = densityPercent(a.currentCrowd, a.capacity) - densityPercent(b.currentCrowd, b.capacity);
      // Tie-break on queue time for predictable ordering
      return diff !== 0 ? diff : a.queueMinutes - b.queueMinutes;
    })[0];

  if (!saferGate) {
    return {
      situation: `${gate.name} is ${densityState(gatePercent)} at ${gatePercent}% capacity.`,
      recommendedAction: "Hold fan movement and escalate to the control room.",
      reason: "No lower-density open gate is available in the current stadium data.",
      fanFacingMessage: "Please wait calmly and follow staff instructions. We are checking the safest route.",
      escalationStatus: "required",
      confidence: "medium"
    };
  }

  return {
    situation: `${gate.name} is ${densityState(gatePercent)} at ${gatePercent}% capacity with a ${gate.queueMinutes} minute queue.`,
    recommendedAction: `Redirect fans to ${saferGate.name} for the next 10 minutes.`,
    reason: `${saferGate.name} is open with a shorter ${saferGate.queueMinutes} minute queue and lower density.`,
    fanFacingMessage: `Please follow staff guidance to ${saferGate.name}. It is less crowded and should get you moving faster.`,
    escalationStatus: gatePercent > 95 ? "recommended" : "not-needed",
    confidence: gatePercent >= 86 ? "high" : "medium"
  };
}


export function recommendAccessibleRoute(state: StadiumState, startId: string, endId: string): AIInstruction {
  const route = state.routes
    .filter((item) => item.startId === startId && item.endId === endId && item.stepFree && item.accessibilitySupport && !item.blocked)
    .sort((a, b) => b.safetyScore - a.safetyScore)[0];

  if (!route) {
    return {
      situation: "No verified step-free route is available in the current stadium data.",
      recommendedAction: "Escalate to accessibility staff before moving the fan.",
      reason: "The system cannot confirm a safe accessible route.",
      fanFacingMessage: "Please wait here. Accessibility staff are being contacted to guide you safely.",
      escalationStatus: "required",
      confidence: "needs-review"
    };
  }

  return {
    situation: `A verified step-free route is available and takes about ${route.estimatedMinutes} minutes.`,
    recommendedAction: `Guide the fan using landmarks: ${route.landmarks.join(", ")}.`,
    reason: `The route is step-free, unblocked, and has a safety score of ${route.safetyScore}.`,
    fanFacingMessage: `Please follow me toward ${route.landmarks.join(", then ")}.`,
    escalationStatus: "not-needed",
    confidence: "high"
  };
}
