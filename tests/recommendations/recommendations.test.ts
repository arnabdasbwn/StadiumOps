import test from "node:test";
import assert from "node:assert/strict";
import { recommendCrowdAction, recommendAccessibleRoute } from "../../src/lib/recommendations/crowd.ts";
import type { StadiumState } from "../../src/types/stadium.ts";

const mockStadiumState: StadiumState = {
  name: "MetLife Stadium",
  zones: [
    {
      id: "zone-1",
      name: "Zone 1",
      capacity: 1000,
      currentCrowd: 200,
      nearestGateIds: ["gate-1"],
      nearestAmenityIds: [],
      accessibilityRouteAvailable: true,
      riskStatus: "normal",
      assignedVolunteerIds: []
    }
  ],
  gates: [
    {
      id: "gate-1",
      name: "Gate 1",
      entryExitType: "both",
      capacity: 500,
      currentCrowd: 490, // crowded: 98%
      queueMinutes: 30,
      status: "crowded",
      nearbyZoneIds: ["zone-1"]
    },
    {
      id: "gate-2",
      name: "Gate 2",
      entryExitType: "both",
      capacity: 500,
      currentCrowd: 100, // low: 20%
      queueMinutes: 2,
      status: "open",
      nearbyZoneIds: ["zone-1"]
    }
  ],
  amenities: [],
  routes: [
    {
      id: "route-1",
      startId: "zone-1",
      endId: "zone-2",
      estimatedMinutes: 5,
      crowdLevel: "low",
      accessibilitySupport: true,
      stepFree: true,
      blocked: false,
      safetyScore: 95,
      landmarks: ["Elevator A", "Lobby"]
    }
  ]
};

test("recommendCrowdAction redirects to a safer gate", () => {
  const recommendation = recommendCrowdAction(mockStadiumState, "gate-1");
  assert.match(recommendation.recommendedAction, /Redirect fans to Gate 2/);
  assert.equal(recommendation.escalationStatus, "recommended");
});

test("recommendAccessibleRoute returns route landmarks", () => {
  const routeRec = recommendAccessibleRoute(mockStadiumState, "zone-1", "zone-2");
  assert.match(routeRec.recommendedAction, /Elevator A/);
  assert.equal(routeRec.escalationStatus, "not-needed");
  assert.equal(routeRec.confidence, "high");
});
