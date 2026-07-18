"use client";

import { useEffect, useState, useCallback } from "react";
import { useStadium } from "@/context/StadiumContext";
import { gateRisk, zoneRisk } from "@/lib/recommendations/crowd";
import { toTitleCase } from "@/lib/utils";
import type { AlertPriority } from "@/types/alerts";
import type { IncidentStatus, Severity } from "@/types/incidents";
import type { StadiumState } from "@/types/stadium";

type BriefData = {
  aiProvider?: string;
  brief?: string;
  recommendedActions?: string[];
  reason?: string;
};

type UploadValidationReport = {
  valid: boolean;
  errors: string[];
  warnings: string[];
  state?: StadiumState;
};


export default function OrganizerPage() {
  const {
    stadiumState,
    alerts,
    incidents,
    triggerScenario,
    sendBroadcast,
    updateIncidentStatus,
    loadUploadedState,
    resetState,
    t,
    isInitialized
  } = useStadium();

  // AI Brief State
  const [briefData, setBriefData] = useState<BriefData | null>(null);
  const [isBriefLoading, setIsBriefLoading] = useState(false);

  // Broadcast composer state
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastZoneId, setBroadcastZoneId] = useState("");
  const [broadcastPriority, setBroadcastPriority] = useState<AlertPriority>("info");
  const [broadcastSuccess, setBroadcastSuccess] = useState(false);

  // Uploader State
  const [validationReport, setValidationReport] = useState<UploadValidationReport | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Fetch or regenerate brief
  const fetchBrief = useCallback(async () => {
    if (!stadiumState) return;
    setIsBriefLoading(true);
    try {
      const response = await fetch("/api/ai/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stadiumState, incidentsCount: incidents.length })
      });
      if (response.ok) {
        const data = await response.json();
        setBriefData(data);
      }
    } catch {
      setBriefData({
        aiProvider: "fallback-template",
        brief: "Operational brief is temporarily unavailable.",
        recommendedActions: ["Use dashboard metrics and current alerts while the brief regenerates."],
        reason: "The AI brief request failed or timed out."
      });
    } finally {
      setIsBriefLoading(false);
    }
  }, [stadiumState, incidents.length]);

  // Debounced auto-fetch
  useEffect(() => {
    if (!isInitialized) return;
    const timer = setTimeout(fetchBrief, 1000);
    return () => clearTimeout(timer);
  }, [fetchBrief, isInitialized]);

  if (!isInitialized) return null;

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    sendBroadcast(broadcastMessage, broadcastZoneId || undefined, broadcastPriority);
    setBroadcastMessage("");
    setBroadcastSuccess(true);
    setTimeout(() => setBroadcastSuccess(false), 4000);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setValidationReport(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
      const content = event.target?.result as string;
      const contentType = file.name.endsWith(".csv") ? "text/csv" : "application/json";

      try {
        const response = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": contentType },
          body: content
        });
        const data = await response.json();
        setValidationReport(data);
        if (response.ok && data.valid && data.state) {
          loadUploadedState(data.state);
        }
      } catch {
        setValidationReport({
          valid: false,
          errors: ["Upload failed. Please verify the file type and schema."],
          warnings: []
        });
      } finally {
        setIsUploading(false);
      }
    };

    reader.readAsText(file);
  };


  return (
    <main className="main">
      <section className="panel" style={{ marginBottom: "20px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div>
            <h1>{t("organizerTitle")}</h1>
            <p className="muted">{t("organizerSubtitle")}</p>
          </div>
          <button className="button secondary" onClick={resetState} type="button">
            {t("resetDemo")}
          </button>
        </div>
      </section>

      {/* Grid for Zone crowd densities */}
      <section className="grid">
        {stadiumState.zones.map((zone) => {
          const risk = zoneRisk(zone);
          return (
            <article className="card" key={zone.id} style={{ borderTop: `4px solid var(--${risk.state === "critical" ? "red" : risk.state === "high" ? "blue" : risk.state === "moderate" ? "amber" : "green"})` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                <h3 style={{ margin: 0 }}>{zone.name}</h3>
                <span className={`badge ${risk.state}`}>{risk.state}</span>
              </div>
              <p style={{ fontSize: "1.4rem", fontWeight: 700, margin: "8px 0 4px" }}>
                {zone.currentCrowd} <span style={{ fontSize: "0.85rem", fontWeight: 400, color: "var(--muted)" }}>/ {zone.capacity}</span>
              </p>
              <div style={{ width: "100%", height: "6px", background: "rgba(255,255,255,0.05)", borderRadius: "3px", overflow: "hidden", margin: "10px 0" }}>
                <div style={{ width: `${Math.min(risk.percent, 100)}%`, height: "100%", background: `var(--${risk.state === "critical" ? "red" : risk.state === "high" ? "blue" : risk.state === "moderate" ? "amber" : "green"})` }}></div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--muted)" }}>
                <span>Density: {risk.percent}%</span>
                <span>{zone.assignedVolunteerIds.length} Vol. assigned</span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="split">
        {/* Left column: AI brief, Gate status, Incidents */}
        <div style={{ display: "grid", gap: "20px" }}>
          {/* AI Operational Brief */}
          <article className="panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h2>{t("aiOpsBriefing")}</h2>
              <button
                className="button secondary"
                onClick={fetchBrief}
                disabled={isBriefLoading}
                style={{ minHeight: "34px", padding: "6px 12px", fontSize: "0.8rem" }}
                type="button"
              >
                {isBriefLoading ? "Analyzing..." : "Regenerate Analysis"}
              </button>
            </div>
            {briefData ? (
              <div style={{ display: "grid", gap: "12px" }}>
                <div style={{ background: "rgba(59,130,246,0.05)", padding: "16px", borderRadius: "10px", border: "1px solid rgba(59,130,246,0.15)" }}>
                  <span className="badge info" style={{ marginBottom: "8px", textTransform: "none" }}>AI Provider: {briefData.aiProvider}</span>
                  <p style={{ margin: 0, fontSize: "1.02rem", lineHeight: 1.5 }}>{briefData.brief}</p>
                </div>
                <div>
                  <h4 style={{ margin: "12px 0 8px", fontSize: "0.95rem" }}>Recommended Next Decisions:</h4>
                  <ul style={{ margin: 0, paddingLeft: "20px", lineHeight: 1.6 }}>
                    {briefData.recommendedActions?.map((action: string, idx: number) => (
                      <li key={idx} style={{ color: "#cdd7cf" }}>{action}</li>
                    ))}
                  </ul>
                </div>
                {briefData.reason && (
                  <p className="muted" style={{ fontSize: "0.82rem", borderTop: "1px solid var(--line)", paddingTop: "10px", margin: "6px 0 0" }}>
                    <strong>Grounding Context:</strong> {briefData.reason}
                  </p>
                )}
              </div>
            ) : (
              <p className="muted" style={{ fontStyle: "italic" }}>No analysis brief loaded yet.</p>
            )}
          </article>

          {/* Gate status list */}
          <article className="panel">
            <h2>{t("accessGatesMonitoring")}</h2>
            <div style={{ display: "grid", gap: "12px" }}>
              {stadiumState.gates.map((gate) => {
                const risk = gateRisk(gate);
                const densityPct = Math.round((gate.currentCrowd / gate.capacity) * 100);
                const riskColor = risk.state === "critical" ? "red" : risk.state === "high" ? "blue" : risk.state === "moderate" ? "amber" : "green";
                const operationalNotes: Record<string, string> = {
                  "gate-metlife": "NJ TRANSIT rail access & Coach USA bus toward Lot K",
                  "gate-verizon": "NJ TRANSIT rail access - elevators available",
                  "gate-hcltech": "Elevators & Plaza Level sensory pod available",
                  "gate-moodys": "Elevators & upper-floor sensory pod (3rd floor)",
                  "gate-amex": "Public escalators available - no elevator required"
                };
                const note = operationalNotes[gate.id] ?? "";
                return (
                  <div
                    key={gate.id}
                    className="card"
                    style={{
                      borderLeft: `4px solid var(--${riskColor})`,
                      background: "rgba(255,255,255,0.02)",
                      padding: "14px 18px"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                      <div>
                        <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{gate.name}</h3>
                        <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.78rem" }}>
                          {gate.entryExitType === "both" ? "Entry & Exit" : gate.entryExitType === "entry" ? "Entry Only" : "Exit Only"} - {gate.currentCrowd.toLocaleString()} / {gate.capacity.toLocaleString()} fans
                        </p>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0, marginLeft: "12px" }}>
                        <span className={`badge ${risk.state}`} style={{ fontSize: "0.72rem", padding: "3px 7px", display: "block", marginBottom: "4px" }}>
                          {gate.status}
                        </span>
                        <p style={{ margin: 0, fontSize: "0.8rem", fontWeight: 700 }}>
                          Queue: {gate.queueMinutes} min
                        </p>
                      </div>
                    </div>
                    <div style={{ width: "100%", height: "5px", background: "rgba(255,255,255,0.06)", borderRadius: "3px", overflow: "hidden", margin: "8px 0 6px" }}>
                      <div style={{ width: `${Math.min(densityPct, 100)}%`, height: "100%", background: `var(--${riskColor})`, transition: "width 0.3s ease" }} />
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.76rem", color: "var(--muted)", marginBottom: note ? "6px" : 0 }}>
                      <span>Density: {densityPct}%</span>
                      <span>{gate.nearbyZoneIds.length} zone{gate.nearbyZoneIds.length !== 1 ? "s" : ""} nearby</span>
                    </div>
                    {note && (
                      <p style={{ margin: "4px 0 0", fontSize: "0.76rem", color: "var(--muted)", fontStyle: "italic", borderTop: "1px solid var(--line)", paddingTop: "6px" }}>
                        Note: {note}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </article>

          {/* Amenities & Services Monitoring */}
          <article className="panel">
            <h2>{t("amenitiesMonitoring")}</h2>
            <div style={{ display: "grid", gap: "10px" }}>
              {stadiumState.amenities.map((amenity) => {
                const zone = stadiumState.zones.find((z) => z.id === amenity.zoneId);
                return (
                  <div
                    key={amenity.id}
                    className="card"
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "12px 18px",
                      background: "rgba(255,255,255,0.01)"
                    }}
                  >
                    <div>
                      <h3 style={{ margin: 0, fontSize: "1.05rem" }}>{toTitleCase(amenity.name)}</h3>
                      <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.8rem" }}>
                        Type: {toTitleCase(amenity.type)} | Zone: {zone ? toTitleCase(zone.name) : "Unknown"}
                      </p>
                    </div>
                    <div>
                      <span className={`badge ${amenity.status === "open" ? "low" : amenity.status === "busy" ? "moderate" : "critical"}`} style={{ fontSize: "0.75rem", padding: "3px 6px" }}>
                        {amenity.status}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </article>

          {/* Active Incidents log */}
          <article className="panel">
            <h2>{t("activeIncidentsLog")} ({incidents.length})</h2>
            <div style={{ display: "grid", gap: "12px" }}>
              {incidents.map((incident) => (
                <div
                  key={incident.id}
                  className="card"
                  style={{
                    borderLeft: `4px solid var(--${incident.severity === "critical" ? "red" : incident.severity === "high" ? "blue" : incident.severity === "medium" ? "amber" : "green"})`,
                    background: "rgba(255,255,255,0.02)",
                    padding: "16px"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "8px" }}>
                    <div>
                      <strong style={{ fontSize: "1.05rem", textTransform: "capitalize" }}>{incident.type}</strong>
                      <span className="muted" style={{ fontSize: "0.8rem", marginLeft: "10px" }}>at {incident.locationId}</span>
                    </div>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <span className={`badge ${incident.severity === "critical" ? "critical" : incident.severity === "high" ? "high" : incident.severity === "medium" ? "moderate" : "low"}`}>
                        {incident.severity}
                      </span>
                      <span className="badge info" style={{ border: "1px solid #34d399", color: "#34d399", background: "none" }}>{incident.status}</span>
                    </div>
                  </div>
                  <p style={{ margin: "0 0 10px", fontSize: "0.9rem" }}>{incident.aiSummary || incident.description}</p>
                  <div style={{ display: "flex", gap: "8px" }}>
                    {incident.status !== "resolved" && (
                      <>
                        <button
                          className="button secondary"
                          onClick={() => updateIncidentStatus(incident.id, "in-progress")}
                          style={{ minHeight: "30px", padding: "4px 8px", fontSize: "0.75rem" }}
                          type="button"
                        >
                          Mark In Progress
                        </button>
                        <button
                          className="button"
                          onClick={() => updateIncidentStatus(incident.id, "resolved")}
                          style={{ minHeight: "30px", padding: "4px 8px", fontSize: "0.75rem", background: "linear-gradient(135deg, #10b981, #059669)" }}
                          type="button"
                        >
                          Resolve
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </article>
        </div>

        {/* Right column: Simulation, Broadcast, Upload */}
        <div style={{ display: "grid", gap: "20px" }}>

          {/* Broadcast Composer */}
          <article className="panel">
            <h2>{t("broadcastPanelTitle")}</h2>
            <form onSubmit={handleBroadcastSubmit} className="form">
              <label className="field">
                {t("detailsDescription")}
                <textarea
                  placeholder="e.g. 'Redirection from Verizon gate to MetLife gate. Route is clear.'"
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  style={{ minHeight: "70px" }}
                />
              </label>
              <label className="field">
                {t("location")} (Optional)
                <select value={broadcastZoneId} onChange={(e) => setBroadcastZoneId(e.target.value)}>
                  <option value="">{t("allLocations")}</option>
                  <optgroup label="Zones">
                    {stadiumState.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {toTitleCase(z.name)}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Gates">
                    {stadiumState.gates.map((g) => (
                      <option key={g.id} value={g.id}>
                        {toTitleCase(g.name)}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Amenities">
                    {stadiumState.amenities.map((a) => (
                      <option key={a.id} value={a.id}>
                        {toTitleCase(a.name)}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="field">
                Alert Priority
                <select
                  value={broadcastPriority}
                  onChange={(e) => setBroadcastPriority(e.target.value as AlertPriority)}
                >
                  <option value="info">Info (Green)</option>
                  <option value="warning">Warning (Yellow)</option>
                  <option value="high">High (Blue)</option>
                  <option value="critical">Critical (Red)</option>
                </select>
              </label>
              <button className="button" disabled={!broadcastMessage.trim()} type="submit">
                {t("broadcastSendBtn")}
              </button>
              {broadcastSuccess && (
                <div style={{ color: "#34d399", fontSize: "0.85rem", padding: "6px", background: "rgba(16,185,129,0.1)", borderRadius: "6px" }}>
                  Alert broadcast successfully to volunteer screens.
                </div>
              )}
            </form>
          </article>

          {/* Data Upload */}
          <article className="panel">
            <h2>{t("uploadPanelTitle")}</h2>
            <p className="muted" style={{ fontSize: "0.8rem", marginBottom: "12px" }}>
              Upload a valid JSON matching StadiumState or a header-separated CSV layout to replace active state.
            </p>
            <div className="form">
              <label className="field" style={{ border: "2px dashed var(--line)", padding: "16px", textAlign: "center", borderRadius: "8px", cursor: "pointer" }}>
                <span>Select JSON or CSV File</span>
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={handleFileUpload}
                  style={{ display: "none" }}
                />
              </label>
              {isUploading && <p className="muted">Uploading and validating data...</p>}

              {validationReport && (
                <div
                  style={{
                    background: validationReport.valid ? "rgba(16,185,129,0.05)" : "rgba(239,68,68,0.05)",
                    border: `1px solid ${validationReport.valid ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)"}`,
                    padding: "12px",
                    borderRadius: "8px",
                    marginTop: "10px",
                    fontSize: "0.85rem"
                  }}
                >
                  <span className="badge" style={{ background: validationReport.valid ? "rgba(16,185,129,0.1)" : "rgba(239,68,68,0.1)", color: validationReport.valid ? "#34d399" : "#f87171", border: `1px solid ${validationReport.valid ? "#10b981" : "#ef4444"}` }}>
                    {validationReport.valid ? "Validation Passed" : "Validation Failed"}
                  </span>
                  {validationReport.errors?.map((err: string, idx: number) => (
                    <p key={idx} style={{ color: "#f87171", margin: "6px 0 0" }}>Error: {err}</p>
                  ))}
                  {validationReport.warnings?.map((warn: string, idx: number) => (
                    <p key={idx} style={{ color: "#fbbf24", margin: "6px 0 0" }}>Warning: {warn}</p>
                  ))}
                  {validationReport.valid && (
                    <p style={{ color: "#34d399", margin: "6px 0 0" }}>New stadium state loaded into session context.</p>
                  )}
                </div>
              )}
            </div>
          </article>

          {/* Alert Audit Log */}
          <article className="panel">
            <h2>{t("alertAckAudit")}</h2>
            <div style={{ display: "grid", gap: "8px" }}>
              {alerts.length === 0 ? (
                <p className="muted" style={{ fontStyle: "italic" }}>No alerts generated yet.</p>
              ) : (
                alerts.map((alert) => (
                  <div key={alert.id} style={{ borderBottom: "1px solid var(--line)", paddingBottom: "8px", fontSize: "0.85rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <strong>{alert.title}</strong>
                      <span className={`badge ${alert.priority}`} style={{ fontSize: "0.68rem", padding: "2px 4px" }}>{alert.priority}</span>
                    </div>
                    <p style={{ margin: "4px 0" }}>{alert.message}</p>
                    <p className="muted" style={{ margin: 0, fontSize: "0.78rem" }}>
                      <strong>Acknowledged by:</strong>{" "}
                      {alert.acknowledgedBy.length === 0 ? (
                        <span style={{ color: "#fbbf24" }}>Pending (0)</span>
                      ) : (
                        <span style={{ color: "#34d399" }}>{alert.acknowledgedBy.join(", ")}</span>
                      )}
                    </p>
                  </div>
                ))
              )}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
