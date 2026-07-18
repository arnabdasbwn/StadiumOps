import test from "node:test";
import assert from "node:assert/strict";
import { can } from "../../src/lib/auth/access.ts";

test("Organizer permissions", () => {
  assert.equal(can("organizer", "uploadData"), true);
  assert.equal(can("organizer", "simulateCrowd"), true);
  assert.equal(can("organizer", "viewOrganizerDashboard"), true);
});

test("Volunteer permissions", () => {
  assert.equal(can("volunteer", "reportIncident"), true);
  assert.equal(can("volunteer", "viewVolunteerDashboard"), true);
  assert.equal(can("volunteer", "uploadData"), false);
});

test("Staff permissions", () => {
  assert.equal(can("staff", "updateAssignedTask"), true);
  assert.equal(can("staff", "viewStaffDashboard"), true);
  assert.equal(can("staff", "viewOrganizerDashboard"), false);
});
