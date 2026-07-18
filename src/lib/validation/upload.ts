import type { AmenityType, DensityState, GateStatus, RiskStatus, StadiumState } from "../../types/stadium";

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export const MAX_UPLOAD_BYTES = 250_000;
export const MAX_RECORDS_PER_SECTION = 500;
export const MAX_TOTAL_RECORDS = 1_500;
export const MAX_TEXT_LENGTH = 180;

const idPattern = /^[a-z0-9][a-z0-9-_]{1,80}$/i;
const riskStatuses: RiskStatus[] = ["normal", "watch", "elevated", "critical"];
const gateStatuses: GateStatus[] = ["open", "crowded", "restricted", "closed"];
const gateTypes = ["entry", "exit", "both"] as const;
const amenityTypes: AmenityType[] = [
  "restroom",
  "water",
  "food",
  "vegetarian-food",
  "vegan-food",
  "medical",
  "accessibility-help",
  "lost-found",
  "merchandise",
  "transport"
];
const amenityStatuses = ["open", "busy", "closed"] as const;
const densityStates: DensityState[] = ["low", "moderate", "high", "critical"];

type CsvSection = "zones" | "gates" | "amenities" | "routes";
type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasId(value: unknown): value is { id: string } {
  return isRecord(value) && typeof value.id === "string";
}

function asString(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function validateId(label: string, id: string, errors: string[]) {
  if (!idPattern.test(id)) errors.push(`${label} has invalid id: ${id || "missing"}.`);
}

function validateShortText(label: string, value: unknown, errors: string[]) {
  if (typeof value !== "string" || value.trim().length === 0) {
    errors.push(`${label} requires non-empty text.`);
  } else if (value.length > MAX_TEXT_LENGTH) {
    errors.push(`${label} is too long.`);
  }
}

function validateIdList(label: string, value: unknown, knownIds: Set<string>, errors: string[]) {
  if (!Array.isArray(value)) {
    errors.push(`${label} must be an array.`);
    return;
  }
  for (const item of value) {
    if (typeof item !== "string" || !knownIds.has(item)) errors.push(`${label} contains unknown id: ${String(item)}.`);
  }
}

function parseCsvLine(line: string): string[] {
  const parts: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && next === '"' && inQuotes) {
      current += '"';
      index += 1;
    } else if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      parts.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  parts.push(current.trim());
  return parts;
}

function csvValue(value: string): unknown {
  if (value === "true") return true;
  if (value === "false") return false;
  if (/^-?\d+$/.test(value)) return Number.parseInt(value, 10);
  return value.slice(0, MAX_TEXT_LENGTH);
}

function splitList(value: unknown): string[] {
  return typeof value === "string" ? value.split(";").map((item) => item.trim()).filter(Boolean).slice(0, 50) : [];
}

export function isUploadTooLarge(byteLength: number): boolean {
  return byteLength > MAX_UPLOAD_BYTES;
}

export function parseCSVToStadiumState(csvContent: string): Partial<StadiumState> {
  if (isUploadTooLarge(new TextEncoder().encode(csvContent).length)) {
    throw new Error("Upload exceeds the demo size limit.");
  }

  const result: Partial<StadiumState> = {
    name: "Uploaded Stadium State",
    zones: [],
    gates: [],
    amenities: [],
    routes: []
  };

  const lines = csvContent.split(/\r?\n/).map((line) => line.trim()).slice(0, MAX_TOTAL_RECORDS + 16);
  let currentSection: CsvSection | null = null;
  let headers: string[] = [];

  for (const line of lines) {
    if (!line) continue;
    if (line.length > 4_000) throw new Error("CSV line is too long.");

    if (line.startsWith("#")) {
      const sectionName = line.replace("#", "").trim().toLowerCase();
      currentSection = ["zones", "gates", "amenities", "routes"].includes(sectionName) ? sectionName as CsvSection : null;
      headers = [];
      continue;
    }

    if (!currentSection) continue;

    const parts = parseCsvLine(line).slice(0, 40);
    if (headers.length === 0) {
      headers = parts.map((header) => header.slice(0, 80));
      continue;
    }

    const rowObj: UnknownRecord = {};
    headers.forEach((header, index) => {
      rowObj[header] = csvValue(parts[index] ?? "");
    });

    if (currentSection === "zones") {
      result.zones!.push({
        id: asString(rowObj.id),
        name: asString(rowObj.name),
        capacity: isFiniteNumber(rowObj.capacity) ? rowObj.capacity : 0,
        currentCrowd: isFiniteNumber(rowObj.currentCrowd) ? rowObj.currentCrowd : 0,
        nearestGateIds: splitList(rowObj.nearestGateIds),
        nearestAmenityIds: splitList(rowObj.nearestAmenityIds),
        accessibilityRouteAvailable: rowObj.accessibilityRouteAvailable === true,
        riskStatus: riskStatuses.includes(rowObj.riskStatus as RiskStatus) ? rowObj.riskStatus as RiskStatus : "normal",
        assignedVolunteerIds: splitList(rowObj.assignedVolunteerIds)
      });
    } else if (currentSection === "gates") {
      result.gates!.push({
        id: asString(rowObj.id),
        name: asString(rowObj.name),
        entryExitType: gateTypes.includes(rowObj.entryExitType as typeof gateTypes[number]) ? rowObj.entryExitType as typeof gateTypes[number] : "both",
        capacity: isFiniteNumber(rowObj.capacity) ? rowObj.capacity : 0,
        currentCrowd: isFiniteNumber(rowObj.currentCrowd) ? rowObj.currentCrowd : 0,
        queueMinutes: isFiniteNumber(rowObj.queueMinutes) ? rowObj.queueMinutes : 0,
        status: gateStatuses.includes(rowObj.status as GateStatus) ? rowObj.status as GateStatus : "open",
        nearbyZoneIds: splitList(rowObj.nearbyZoneIds)
      });
    } else if (currentSection === "amenities") {
      result.amenities!.push({
        id: asString(rowObj.id),
        name: asString(rowObj.name),
        type: amenityTypes.includes(rowObj.type as AmenityType) ? rowObj.type as AmenityType : "food",
        zoneId: asString(rowObj.zoneId),
        status: amenityStatuses.includes(rowObj.status as typeof amenityStatuses[number]) ? rowObj.status as typeof amenityStatuses[number] : "open"
      });
    } else if (currentSection === "routes") {
      result.routes!.push({
        id: asString(rowObj.id),
        startId: asString(rowObj.startId),
        endId: asString(rowObj.endId),
        estimatedMinutes: isFiniteNumber(rowObj.estimatedMinutes) ? rowObj.estimatedMinutes : 0,
        crowdLevel: densityStates.includes(rowObj.crowdLevel as DensityState) ? rowObj.crowdLevel as DensityState : "low",
        accessibilitySupport: rowObj.accessibilitySupport === true,
        stepFree: rowObj.stepFree === true,
        blocked: rowObj.blocked === true,
        safetyScore: isFiniteNumber(rowObj.safetyScore) ? rowObj.safetyScore : 100,
        landmarks: splitList(rowObj.landmarks).slice(0, 12)
      });
    }
  }

  return result;
}

export function validateStadiumState(input: unknown): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!isRecord(input)) {
    return { valid: false, errors: ["Upload must be a JSON object."], warnings };
  }

  const state = input as Partial<StadiumState>;
  validateShortText("Stadium name", state.name ?? "Uploaded Stadium", errors);

  for (const key of ["zones", "gates", "amenities", "routes"] as const) {
    if (!Array.isArray(state[key])) errors.push(`Missing required array: ${key}.`);
    else if (state[key]!.length > MAX_RECORDS_PER_SECTION) errors.push(`${key} exceeds the demo record limit.`);
  }

  const totalRecords = (state.zones?.length ?? 0) + (state.gates?.length ?? 0) + (state.amenities?.length ?? 0) + (state.routes?.length ?? 0);
  if (totalRecords > MAX_TOTAL_RECORDS) errors.push("Upload has too many total records for demo mode.");
  if (errors.length > 0) return { valid: false, errors, warnings };

  const zoneIds = new Set<string>();
  for (const zone of state.zones ?? []) {
    if (!hasId(zone)) {
      errors.push("Each zone requires an id.");
      continue;
    }
    validateId("Zone", zone.id, errors);
    validateShortText(`Zone ${zone.id} name`, zone.name, errors);
    if (zoneIds.has(zone.id)) errors.push(`Duplicate zone id: ${zone.id}.`);
    zoneIds.add(zone.id);
    if (!isFiniteNumber(zone.capacity) || zone.capacity <= 0 || zone.capacity > 200_000) errors.push(`Zone ${zone.id} requires realistic positive capacity.`);
    if (!isFiniteNumber(zone.currentCrowd) || zone.currentCrowd < 0 || zone.currentCrowd > 250_000) errors.push(`Zone ${zone.id} has invalid crowd count.`);
    if (isFiniteNumber(zone.capacity) && isFiniteNumber(zone.currentCrowd) && zone.currentCrowd > zone.capacity) warnings.push(`Zone ${zone.id} crowd exceeds capacity.`);
    if (!riskStatuses.includes(zone.riskStatus)) errors.push(`Zone ${zone.id} has invalid risk status.`);
  }

  const gateIds = new Set<string>();
  for (const gate of state.gates ?? []) {
    if (!hasId(gate)) {
      errors.push("Each gate requires an id.");
      continue;
    }
    validateId("Gate", gate.id, errors);
    validateShortText(`Gate ${gate.id} name`, gate.name, errors);
    if (gateIds.has(gate.id)) errors.push(`Duplicate gate id: ${gate.id}.`);
    gateIds.add(gate.id);
    if (!gateTypes.includes(gate.entryExitType)) errors.push(`Gate ${gate.id} has invalid entry/exit type.`);
    if (!gateStatuses.includes(gate.status)) errors.push(`Gate ${gate.id} has invalid status.`);
    if (!isFiniteNumber(gate.capacity) || gate.capacity <= 0 || gate.capacity > 100_000) errors.push(`Gate ${gate.id} requires realistic positive capacity.`);
    if (!isFiniteNumber(gate.currentCrowd) || gate.currentCrowd < 0 || gate.currentCrowd > 150_000) errors.push(`Gate ${gate.id} has invalid crowd count.`);
    if (!isFiniteNumber(gate.queueMinutes) || gate.queueMinutes < 0 || gate.queueMinutes > 240) errors.push(`Gate ${gate.id} has invalid queue time.`);
    validateIdList(`Gate ${gate.id} nearby zones`, gate.nearbyZoneIds, zoneIds, errors);
  }

  const amenityIds = new Set<string>();
  for (const amenity of state.amenities ?? []) {
    if (!hasId(amenity)) {
      errors.push("Each amenity requires an id.");
      continue;
    }
    validateId("Amenity", amenity.id, errors);
    validateShortText(`Amenity ${amenity.id} name`, amenity.name, errors);
    if (amenityIds.has(amenity.id)) errors.push(`Duplicate amenity id: ${amenity.id}.`);
    amenityIds.add(amenity.id);
    if (!amenityTypes.includes(amenity.type)) errors.push(`Amenity ${amenity.id} has invalid type.`);
    if (!amenityStatuses.includes(amenity.status)) errors.push(`Amenity ${amenity.id} has invalid status.`);
    if (!zoneIds.has(amenity.zoneId)) errors.push(`Amenity ${amenity.id} has unknown zoneId: ${amenity.zoneId}.`);
  }

  const locationIds = new Set([...zoneIds, ...gateIds, ...amenityIds]);
  for (const zone of state.zones ?? []) {
    if (!hasId(zone)) continue;
    validateIdList(`Zone ${zone.id} nearest gates`, zone.nearestGateIds, gateIds, errors);
    validateIdList(`Zone ${zone.id} nearest amenities`, zone.nearestAmenityIds, amenityIds, errors);
    if (!Array.isArray(zone.assignedVolunteerIds)) errors.push(`Zone ${zone.id} assigned volunteers must be an array.`);
  }

  const routeIds = new Set<string>();
  for (const route of state.routes ?? []) {
    if (!hasId(route)) {
      errors.push("Each route requires an id.");
      continue;
    }
    validateId("Route", route.id, errors);
    if (routeIds.has(route.id)) errors.push(`Duplicate route id: ${route.id}.`);
    routeIds.add(route.id);
    if (!locationIds.has(route.startId)) errors.push(`Route ${route.id} has unknown startId: ${route.startId}.`);
    if (!locationIds.has(route.endId)) errors.push(`Route ${route.id} has unknown endId: ${route.endId}.`);
    if (!isFiniteNumber(route.estimatedMinutes) || route.estimatedMinutes < 0 || route.estimatedMinutes > 240) errors.push(`Route ${route.id} has invalid walking time.`);
    if (!densityStates.includes(route.crowdLevel)) errors.push(`Route ${route.id} has invalid crowd level.`);
    if (!isFiniteNumber(route.safetyScore) || route.safetyScore < 0 || route.safetyScore > 100) errors.push(`Route ${route.id} has invalid safety score.`);
    if (route.accessibilitySupport === true && route.stepFree !== true) errors.push(`Route ${route.id} cannot be accessible if it is not step-free.`);
    if (!Array.isArray(route.landmarks) || route.landmarks.some((item) => typeof item !== "string" || item.length > 120)) errors.push(`Route ${route.id} has invalid landmarks.`);
  }

  return { valid: errors.length === 0, errors, warnings };
}

export function isValidStadiumState(input: unknown): input is StadiumState {
  return validateStadiumState(input).valid;
}