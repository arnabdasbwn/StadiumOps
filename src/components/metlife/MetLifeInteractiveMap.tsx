"use client";

import { useMemo, useState } from "react";
import { useStadium } from "@/context/StadiumContext";
import { metlifeLevels, metlifePois, type MetLifeLevelId, type MetLifePoi, type MetLifePoiType } from "@/data/metlife-map";
import { densityPercent, densityState } from "@/types/stadium";
import type { Gate } from "@/types/stadium";

interface LiveGateInfo {
  status: Gate["status"];
  queueMinutes: number;
  density: number;
}

function poiClass(type: MetLifePoiType) {
  if (type === "gate") return "map-pin gate";
  if (type === "guest-services") return "map-pin service";
  if (type === "food") return "map-pin food";
  if (type === "transport") return "map-pin transport";
  if (type === "accessibility") return "map-pin access";
  return "map-pin";
}

function incidentMatchesPoi(locationId: string, poi: MetLifePoi) {
  const normalizedLocation = locationId.replace("gate-", "").replace("zone-", "").replace(/-/g, " ").toLowerCase();
  return locationId === poi.id || poi.name.toLowerCase().includes(normalizedLocation);
}

export function MetLifeInteractiveMap() {
  const { stadiumState, incidents, t } = useStadium();
  const [levelId, setLevelId] = useState<MetLifeLevelId>("plaza");
  const [selectedId, setSelectedId] = useState("gate-verizon");

  const level = useMemo(() => metlifeLevels.find((item) => item.id === levelId) ?? metlifeLevels[0], [levelId]);
  const visiblePois = useMemo(() => metlifePois.filter((poi) => poi.level === level.id), [level.id]);
  const selected = useMemo(
    () => metlifePois.find((poi) => poi.id === selectedId && poi.level === level.id) ?? visiblePois[0],
    [level.id, selectedId, visiblePois]
  );

  const liveGateInfoByPoiId = useMemo(() => {
    const lookup = new Map<string, LiveGateInfo>();
    for (const poi of visiblePois) {
      if (poi.type !== "gate") continue;
      const liveGate = stadiumState.gates.find((gate) => gate.id === poi.id || gate.name.toLowerCase().includes(poi.name.toLowerCase()));
      if (!liveGate) continue;
      lookup.set(poi.id, {
        status: liveGate.status,
        queueMinutes: liveGate.queueMinutes,
        density: densityPercent(liveGate.currentCrowd, liveGate.capacity)
      });
    }
    return lookup;
  }, [stadiumState.gates, visiblePois]);

  const activeIncidentsByPoiId = useMemo(() => {
    const lookup = new Map<string, typeof incidents>();
    const activeIncidents = incidents.filter((incident) => incident.status !== "resolved");
    for (const poi of visiblePois) {
      const matches = activeIncidents.filter((incident) => incidentMatchesPoi(incident.locationId, poi));
      if (matches.length > 0) lookup.set(poi.id, matches);
    }
    return lookup;
  }, [incidents, visiblePois]);

  const selectedLive = selected ? liveGateInfoByPoiId.get(selected.id) : undefined;
  const selectedIncidents = selected ? activeIncidentsByPoiId.get(selected.id) ?? [] : [];
  const isConcourseLevel = level.id === "100" || level.id === "200" || level.id === "300";

  return (
    <section className="map-layout" aria-label="MetLife Stadium interactive operations map">
      <div className="map-toolbar" aria-label="Map levels">
        {metlifeLevels.map((item) => (
          <button
            aria-pressed={item.id === level.id}
            className={`button ${item.id === level.id ? "" : "secondary"}`}
            key={item.id}
            onClick={() => setLevelId(item.id)}
            type="button"
          >
            {item.name}
          </button>
        ))}
      </div>
      <div className="map-content">
        <div className="map-stage">
          <div className="map-canvas">
            <img src={level.image} alt={`${level.name} map for MetLife Stadium`} loading="eager" decoding="async" />
            {visiblePois.map((poi) => {
              const poiIncidents = activeIncidentsByPoiId.get(poi.id) ?? [];
              const hasIncident = poiIncidents.length > 0;

              return (
                <button
                  aria-label={`${poi.name}${poi.section ? ` near section ${poi.section}` : ""}${hasIncident ? `, ${poiIncidents.length} active incident${poiIncidents.length === 1 ? "" : "s"}` : ""}`}
                  className={`${poiClass(poi.type)} ${poi.id === selected?.id ? "selected" : ""} ${isConcourseLevel ? "concourse-pin" : ""}`}
                  key={poi.id}
                  onClick={() => setSelectedId(poi.id)}
                  style={{
                    left: `${poi.x}%`,
                    top: `${poi.y}%`,
                    boxShadow: hasIncident ? "0 0 10px 4px rgba(239, 68, 68, 0.7)" : undefined,
                    animation: hasIncident ? "pulse 1.5s infinite" : undefined
                  }}
                  type="button"
                >
                  <span>
                    {hasIncident ? "Alert " : ""}
                    {poi.section ?? poi.name.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
        <aside className="map-detail" aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div>
            <span className="badge info" style={{ marginBottom: "8px" }}>{level.name}</span>
            <h2 style={{ margin: "4px 0" }}>{selected?.name ?? "Select a location"}</h2>
            {selected?.section ? <p style={{ margin: "4px 0" }}><strong>Section:</strong> {selected.section}</p> : null}
          </div>

          {selected && (
            <>
              {selectedLive ? (
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "12px", borderRadius: "8px", border: "1px solid var(--line)" }}>
                  <h4 style={{ margin: "0 0 8px", fontSize: "0.88rem", textTransform: "uppercase", color: "var(--muted)" }}>Live Gate Telemetry</h4>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <p style={{ margin: 0, fontSize: "0.85rem" }}>
                        {t("statusLabel")}: <span className={`badge ${densityState(selectedLive.density)}`} style={{ fontSize: "0.7rem", padding: "2px 4px" }}>{selectedLive.status}</span>
                      </p>
                      <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>Queue: <strong>{selectedLive.queueMinutes} mins</strong></p>
                    </div>
                    <p style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700 }}>{selectedLive.density}%</p>
                  </div>
                </div>
              ) : null}

              {selectedIncidents.length > 0 ? (
                <div style={{ background: "rgba(239, 68, 68, 0.1)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                  <h4 style={{ margin: "0 0 6px", fontSize: "0.88rem", color: "#f87171" }}>Active Incidents ({selectedIncidents.length})</h4>
                  {selectedIncidents.map((incident) => (
                    <div key={incident.id} style={{ fontSize: "0.82rem", borderBottom: "1px solid rgba(239, 68, 68, 0.15)", paddingBottom: "6px", marginBottom: "6px" }}>
                      <strong style={{ textTransform: "capitalize" }}>{incident.type}</strong> ({incident.severity}):
                      <p style={{ margin: "2px 0 0" }}>{incident.description}</p>
                    </div>
                  ))}
                </div>
              ) : null}

              <div style={{ fontSize: "0.92rem", lineHeight: 1.5 }}>
                <h4 style={{ margin: "0 0 4px", fontSize: "0.88rem", color: "var(--muted)" }}>Concourse & Section Notes</h4>
                <p style={{ margin: 0 }}>{selected.operationalNote}</p>
              </div>

              <div style={{ background: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", fontSize: "0.9rem" }}>
                <strong style={{ color: "#34d399", display: "block", marginBottom: "4px" }}>Volunteer Action Guidance</strong>
                <p style={{ margin: 0, fontStyle: "italic" }}>"{selected.volunteerAction}"</p>
              </div>
            </>
          )}

          <div style={{ borderTop: "1px solid var(--line)", paddingTop: "12px", marginTop: "auto" }}>
            <h4 style={{ margin: "0 0 4px", fontSize: "0.88rem", color: "var(--muted)" }}>Level Overview</h4>
            <p className="muted" style={{ fontSize: "0.82rem", margin: 0 }}>{level.description}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}