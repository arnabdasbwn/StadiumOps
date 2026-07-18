import test from "node:test";
import assert from "node:assert/strict";
import { validateStadiumState, parseCSVToStadiumState } from "../../src/lib/validation/upload.ts";

test("validateStadiumState rejects invalid JSON structure", () => {
  const invalidState = { name: "Invalid" }; // Missing zones, gates, etc.
  const result = validateStadiumState(invalidState as any);
  assert.equal(result.valid, false);
  assert.ok(result.errors.length > 0);
});

test("parseCSVToStadiumState correctly parses valid CSV text", () => {
  const csvText = `
# zones
id,name,capacity,currentCrowd,nearestGateIds,nearestAmenityIds,accessibilityRouteAvailable,riskStatus,assignedVolunteerIds
zone-plaza-east,East Plaza,1000,250,gate-verizon,amenity-restroom-1,true,normal,user-sam
# gates
id,name,entryExitType,capacity,currentCrowd,queueMinutes,status,nearbyZoneIds
gate-verizon,Verizon Gate,both,500,100,5,open,zone-plaza-east
# amenities
id,name,type,zoneId,status
amenity-restroom-1,Plaza Restroom East,restroom,zone-plaza-east,open
# routes
id,startId,endId,estimatedMinutes,crowdLevel,accessibilitySupport,stepFree,blocked,safetyScore,landmarks
route-1,zone-plaza-east,zone-upper-family,10,low,true,true,false,100,Elevator B
  `;
  const result = parseCSVToStadiumState(csvText);
  assert.equal(result.name, "Uploaded Stadium State");
  assert.ok(result.zones);
  assert.equal(result.zones!.length, 1);
  assert.equal(result.zones![0].name, "East Plaza");
  assert.ok(result.gates);
  assert.equal(result.gates![0].name, "Verizon Gate");
  assert.ok(result.routes);
  assert.equal(result.routes![0].landmarks[0], "Elevator B");
});

test("applyScenario simulation scenarios correctly update state", async () => {
  const { applyScenario } = await import("../../src/lib/simulation/scenarios.ts");
  const baseState = {
    name: "MetLife Stadium",
    zones: [
      { id: "zone-plaza-east", name: "Verizon Gate / East Plaza", capacity: 6200, currentCrowd: 1000, nearestGateIds: [], nearestAmenityIds: [], accessibilityRouteAvailable: true, riskStatus: "normal" as const, assignedVolunteerIds: [] }
    ],
    gates: [
      { id: "gate-verizon", name: "Verizon Gate", entryExitType: "both" as const, capacity: 3200, currentCrowd: 1000, queueMinutes: 5, status: "open" as const, nearbyZoneIds: [] }
    ],
    amenities: [],
    routes: [
      { id: "route-east-upper-family", startId: "zone-plaza-east", endId: "zone-upper-family", estimatedMinutes: 8, crowdLevel: "moderate" as const, accessibilitySupport: true, stepFree: true, blocked: false, safetyScore: 89, landmarks: [] }
    ]
  };

  // Test gate-surge
  const surgeState = applyScenario(baseState, "gate-surge");
  assert.equal(surgeState.gates[0].status, "crowded");
  assert.equal(surgeState.gates[0].currentCrowd, 3100);
  assert.equal(surgeState.zones[0].riskStatus, "critical");

  // Test block-route
  const blockedState = applyScenario(baseState, "block-route");
  assert.equal(blockedState.routes[0].blocked, true);
});

test("validateStadiumState rejects unknown cross references", () => {
  const result = validateStadiumState({
    name: "Bad References",
    zones: [{ id: "zone-a", name: "Zone A", capacity: 1000, currentCrowd: 100, nearestGateIds: ["gate-missing"], nearestAmenityIds: [], accessibilityRouteAvailable: true, riskStatus: "normal", assignedVolunteerIds: [] }],
    gates: [{ id: "gate-a", name: "Gate A", entryExitType: "both", capacity: 1000, currentCrowd: 100, queueMinutes: 5, status: "open", nearbyZoneIds: ["zone-a"] }],
    amenities: [],
    routes: []
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("unknown id")));
});

test("validateStadiumState rejects unrealistic numeric values", () => {
  const result = validateStadiumState({
    name: "Bad Numbers",
    zones: [{ id: "zone-a", name: "Zone A", capacity: 300000, currentCrowd: 100, nearestGateIds: [], nearestAmenityIds: [], accessibilityRouteAvailable: true, riskStatus: "normal", assignedVolunteerIds: [] }],
    gates: [{ id: "gate-a", name: "Gate A", entryExitType: "both", capacity: 1000, currentCrowd: 100, queueMinutes: 500, status: "open", nearbyZoneIds: ["zone-a"] }],
    amenities: [],
    routes: []
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("realistic positive capacity") || error.includes("invalid queue time")));
});

test("parseCSVToStadiumState handles quoted CSV fields", () => {
  const csvText = `
# zones
id,name,capacity,currentCrowd,nearestGateIds,nearestAmenityIds,accessibilityRouteAvailable,riskStatus,assignedVolunteerIds
zone-plaza-east,"East Plaza, Verizon Side",1000,250,,,true,normal,
# gates
id,name,entryExitType,capacity,currentCrowd,queueMinutes,status,nearbyZoneIds
gate-verizon,"Verizon Gate",both,500,100,5,open,zone-plaza-east
# amenities
id,name,type,zoneId,status
# routes
id,startId,endId,estimatedMinutes,crowdLevel,accessibilitySupport,stepFree,blocked,safetyScore,landmarks
  `;

  const result = parseCSVToStadiumState(csvText);
  assert.equal(result.zones?.[0].name, "East Plaza, Verizon Side");
});