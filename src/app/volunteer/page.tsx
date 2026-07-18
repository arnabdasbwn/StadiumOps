"use client";

import { useEffect, useMemo, useState } from "react";
import { useStadium } from "@/context/StadiumContext";
import { zoneRisk } from "@/lib/recommendations/crowd";
import emergencyPhrases from "@/data/emergency-phrases.json";
import { toTitleCase } from "@/lib/utils";
import type { IncidentType } from "@/types/incidents";
import type { AIInstruction } from "@/types/ai";

type ChatResponse = AIInstruction & { aiProvider?: string; promptPreview?: string };


export default function VolunteerPage() {
  const {
    stadiumState,
    alerts,
    activeUser,
    acknowledgeAlert,
    submitIncident,
    t,
    language,
    isInitialized
  } = useStadium();

  // Selected zone for active view (fallback to active user's assigned zone or first zone)
  const [selectedZoneId, setSelectedZoneId] = useState(
    activeUser?.assignedZoneId || stadiumState.zones[0]?.id || ""
  );

  // AI Chat States
  const [chatQuestion, setChatQuestion] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatResponse, setChatResponse] = useState<ChatResponse | null>(null);
  const [translationResponse, setTranslationResponse] = useState<ChatResponse | null>(null);

  // Quick Action translation states
  const [fanLanguage, setFanLanguage] = useState("Spanish");
  const [fanRequest, setFanRequest] = useState("Where should I go if Verizon Gate is crowded?");
  const [isScriptLoading, setIsScriptLoading] = useState(false);

  // Incident report states
  const [incidentType, setIncidentType] = useState<IncidentType>("medical");
  const [incidentLocationId, setIncidentLocationId] = useState(selectedZoneId);
  const [incidentDescription, setIncidentDescription] = useState("");
  const [incidentSuccess, setIncidentSuccess] = useState(false);
  const [isIncidentSubmitting, setIsIncidentSubmitting] = useState(false);

  // Sync selected zone with volunteer's assigned zone on initialization
  useEffect(() => {
    if (isInitialized && activeUser?.assignedZoneId) {
      setSelectedZoneId(activeUser.assignedZoneId);
      setIncidentLocationId(activeUser.assignedZoneId);
    }
  }, [isInitialized, activeUser?.assignedZoneId]);

  const handleAssignedLocationChange = (locationId: string) => {

    setSelectedZoneId(locationId);

    setIncidentLocationId(locationId);

  };


  const currentZone = useMemo(() => {
    const zone = stadiumState.zones.find((z) => z.id === selectedZoneId);
    if (zone) return zone;
    const gate = stadiumState.gates.find((g) => g.id === selectedZoneId);
    if (gate && gate.nearbyZoneIds && gate.nearbyZoneIds.length > 0) {
      return stadiumState.zones.find((z) => z.id === gate.nearbyZoneIds[0]) || stadiumState.zones[0];
    }
    const amenity = stadiumState.amenities.find((a) => a.id === selectedZoneId);
    if (amenity) {
      return stadiumState.zones.find((z) => z.id === amenity.zoneId) || stadiumState.zones[0];
    }
    return stadiumState.zones[0];
  }, [selectedZoneId, stadiumState.amenities, stadiumState.gates, stadiumState.zones]);
  const risk = useMemo(() => currentZone ? zoneRisk(currentZone) : { percent: 0, state: "low" as const }, [currentZone]);

  // Filter alerts for this volunteer (active alerts in their zone or general alerts, not fully acknowledged by them)
  const activeAlerts = useMemo(() => alerts.filter(
    (alert) =>
      alert.targetRole === "volunteer" &&
      (!alert.targetZoneId || alert.targetZoneId === selectedZoneId) &&
      (!activeUser || !alert.acknowledgedBy.includes(activeUser.id))
  ), [activeUser, alerts, selectedZoneId]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatQuestion.trim()) return;

    setIsChatLoading(true);
    setChatResponse(null);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: chatQuestion, stadiumState }),
        signal: controller.signal
      });
      if (response.ok) {
        const data = await response.json();
        setChatResponse(data);
      } else {
        const errData = await response.json().catch(() => ({}));
        setChatResponse({
          situation: "Error calling AI assistant.",
          recommendedAction: "Please escalate to the control room.",
          reason: errData?.situation || errData?.error || "API failed.",
          fanFacingMessage: "Please stand by.",
          escalationStatus: "required",
          confidence: "needs-review"
        });
      }
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        setChatResponse({
          situation: "Network request timed out.",
          recommendedAction: "Escalate to the control room.",
          reason: "The AI service did not respond in time.",
          fanFacingMessage: "Please wait here.",
          escalationStatus: "required",
          confidence: "needs-review"
        });
      } else {
        setChatResponse({
          situation: "Network error connecting to AI Assistant.",
          recommendedAction: "Escalate to the control room immediately.",
          reason: "Failed to fetch response.",
          fanFacingMessage: "Please wait here.",
          escalationStatus: "required",
          confidence: "needs-review"
        });
      }
    } finally {
      clearTimeout(timeout);
      setIsChatLoading(false);
    }
  };

  const handleGenerateScript = async () => {
    if (!fanRequest.trim()) return;

    setIsScriptLoading(true);
    setTranslationResponse(null);

    const question = `Translate this fan request into ${fanLanguage} with appropriate context and matching tone: "${fanRequest}"`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, stadiumState }),
        signal: controller.signal
      });
      if (response.ok) {
        const data = await response.json();
        setTranslationResponse(data);
        // Scroll to chat response
        setTimeout(() => {
          document.getElementById("ai-translation-block")?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      } else {
        const errData = await response.json().catch(() => ({}));
        setTranslationResponse({
          situation: "Failed to generate translation.",
          recommendedAction: "Use basic hand signals and escalate.",
          reason: errData?.error || "Translation API failed.",
          fanFacingMessage: "One moment please.",
          escalationStatus: "required",
          confidence: "needs-review"
        });
      }
    } catch (err) {
      setTranslationResponse({
        situation: "Network error during translation.",
        recommendedAction: "Escalate to multilingual staff.",
        reason: "Failed to fetch translation.",
        fanFacingMessage: "Please stand by.",
        escalationStatus: "required",
        confidence: "needs-review"
      });
    } finally {
      clearTimeout(timeout);
      setIsScriptLoading(false);
    }
  };

  const handleIncidentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incidentDescription.trim()) return;

    setIsIncidentSubmitting(true);
    setIncidentSuccess(false);

    try {
      await submitIncident(
        incidentType,
        incidentDescription,
        incidentLocationId,
        activeUser?.id || "vol-1"
      );
      setIncidentSuccess(true);
      setIncidentDescription("");
      
      window.setTimeout(() => setIncidentSuccess(false), 5000);
    } catch {
      setIncidentSuccess(false);
    } finally {
      setIsIncidentSubmitting(false);
    }
  };

  const phrases = useMemo(() => (emergencyPhrases as Record<string, string[]>)[language] || emergencyPhrases.en, [language]);


  const renderTranslationResponse = (response: ChatResponse | null) => {
    if (!response) return null;
    return (
      <div id="ai-translation-block" aria-live="polite" style={{ marginTop: "20px", display: "grid", gap: "12px" }}>
        <article
          className="card"
          style={{
            border: "1px solid rgba(59, 130, 246, 0.2)",
            background: "rgba(59, 130, 246, 0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h3 style={{ margin: 0, color: "#60a5fa" }}>Translation Result</h3>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <span className="badge info" style={{ textTransform: "none", fontSize: "0.72rem" }}>Provider: {response.aiProvider}</span>
            </div>
          </div>

          <div
            style={{
              background: "rgba(0,0,0,0.3)",
              padding: "16px",
              borderRadius: "8px",
              borderLeft: "4px solid var(--blue)",
              marginTop: "4px"
            }}
          >
            <span className="muted" style={{ fontSize: "0.75rem", display: "block", marginBottom: "6px", textTransform: "uppercase", letterSpacing: "0.05em" }}>Translated Script (Speak to Fan)</span>
            <p style={{ margin: 0, fontSize: "1.1rem", fontStyle: "italic", fontWeight: 500, lineHeight: "1.5" }}>
              "{response.fanFacingMessage}"
            </p>
          </div>
        </article>
      </div>
    );
  };

  const renderAIResponse = (response: ChatResponse | null, blockId: string, title = "AI Copilot Guidance") => {
    if (!response) return null;
    return (
      <div id={blockId} aria-live="polite" style={{ marginTop: "20px", display: "grid", gap: "12px" }}>
        <article
          className="card"
          style={{
            border: "1px solid rgba(16, 185, 129, 0.2)",
            background: "rgba(16, 185, 129, 0.03)"
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
            <h3 style={{ margin: 0, color: "#34d399" }}>{title}</h3>
            <div style={{ display: "flex", gap: "8px" }}>
              <span className="badge info" style={{ textTransform: "none" }}>Provider: {response.aiProvider}</span>
              <span className="badge high">Confidence: {response.confidence}</span>
            </div>
          </div>

          <div style={{ display: "grid", gap: "10px", fontSize: "0.92rem" }}>
            <p>
              <strong>Situation:</strong> {response.situation}
            </p>
            <p>
              <strong>Instruction:</strong> {response.recommendedAction}
            </p>
            <p>
              <strong>Reasoning:</strong> {response.reason}
            </p>
            <div
              style={{
                background: "rgba(0,0,0,0.3)",
                padding: "12px",
                borderRadius: "8px",
                borderLeft: "4px solid var(--green)",
                marginTop: "8px"
              }}
            >
              <span className="muted" style={{ fontSize: "0.78rem", display: "block", marginBottom: "4px" }}>FAN-FACING MESSAGE (Speak to Fan)</span>
              <p style={{ margin: 0, fontSize: "1.05rem", fontStyle: "italic", fontWeight: 500 }}>
                "{response.fanFacingMessage}"
              </p>
            </div>
            {response.escalationStatus !== "not-needed" && (
              <div
                style={{
                  background: "rgba(239, 68, 68, 0.1)",
                  padding: "10px",
                  borderRadius: "8px",
                  border: "1px solid rgba(239, 68, 68, 0.2)",
                  marginTop: "6px"
                }}
              >
                <strong style={{ color: "#f87171" }}>Escalation Status: {response.escalationStatus}</strong>
                <p style={{ margin: "4px 0 0", fontSize: "0.85rem" }}>
                  Follow local escalation guidelines. Communicate with control room immediately.
                </p>
              </div>
            )}
          </div>
        </article>
      </div>
    );
  };

  if (!isInitialized) return null;

  return (
    <main className="main">
      <section className="panel" style={{ marginBottom: "20px" }}>
        <div className="volunteer-focus-header">
          <div className="volunteer-focus-copy">
            <h1>{t("volunteerTitle")}</h1>
            <p className="muted">{t("volunteerSubtitle")}</p>
          </div>
          <label className="field volunteer-focus-select">
            {t("assignedLocationFocus")}
            <select
              value={selectedZoneId}
              onChange={(e) => handleAssignedLocationChange(e.target.value)}
            >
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
        </div>
      </section>

      <section className="split">
        {/* Left Side: Sit-rep and Copilot */}
        <div style={{ display: "grid", gap: "20px" }}>
          {currentZone && (
            <article className="panel" style={{ borderLeft: `6px solid var(--${risk.state === "critical" ? "red" : risk.state === "high" ? "blue" : risk.state === "moderate" ? "amber" : "green"})` }}>
              <h2 style={{ wordBreak: "break-word", overflowWrap: "break-word" }}>{t("zoneStatus")}: {currentZone.name}</h2>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "16px 0" }}>
                <div>
                  <p style={{ fontSize: "1.8rem", fontWeight: 700, margin: 0 }}>
                    {currentZone.currentCrowd} <span style={{ fontSize: "1rem", fontWeight: 400, color: "var(--muted)" }}>/ {currentZone.capacity} fans</span>
                  </p>
                  <p className="muted" style={{ margin: "4px 0 0" }}>Current Density: {risk.percent}%</p>
                </div>
                <span className={`badge ${risk.state}`} style={{ fontSize: "0.9rem", padding: "8px 14px" }}>
                  {risk.state}
                </span>
              </div>
              <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "16px" }}>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "8px" }}>
                  <span className="muted" style={{ fontSize: "0.8rem" }}>Step-free Access</span>
                  <p style={{ margin: "4px 0 0", fontWeight: 600, color: currentZone.accessibilityRouteAvailable ? "#34d399" : "#f87171" }}>
                    {currentZone.accessibilityRouteAvailable ? "Available (Step-Free)" : "No direct step-free route"}
                  </p>
                </div>
                <div style={{ background: "rgba(255,255,255,0.03)", padding: "10px", borderRadius: "8px" }}>
                  <span className="muted" style={{ fontSize: "0.8rem" }}>Assigned Volunteers</span>
                  <p style={{ margin: "4px 0 0", fontWeight: 600 }}>
                    {currentZone.assignedVolunteerIds.length} online
                  </p>
                </div>
              </div>
            </article>
          )}

          {/* Active Alerts */}
          <article className="panel">
            <h2>{t("criticalCrowdAlerts")} ({activeAlerts.length})</h2>
            {activeAlerts.length === 0 ? (
              <p className="muted" style={{ fontStyle: "italic" }}>{t("noActiveAlertsForZone")}</p>
            ) : (
              <div style={{ display: "grid", gap: "12px" }}>
                {activeAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="card"
                    style={{
                      borderLeft: `4px solid var(--${alert.priority === "critical" ? "red" : alert.priority === "high" ? "blue" : "amber"})`,
                      background: "rgba(255,255,255,0.02)",
                      padding: "16px"
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "8px" }}>
                      <h3 style={{ margin: 0, fontSize: "1.1rem" }}>{alert.title}</h3>
                      <span className={`badge ${alert.priority}`}>{alert.priority}</span>
                    </div>
                    <p style={{ margin: "0 0 8px" }}>{alert.message}</p>
                    <p className="muted" style={{ fontSize: "0.82rem", margin: "0 0 12px" }}>
                      <strong>Reason:</strong> {alert.reason}
                    </p>
                    <button
                      className="button secondary"
                      onClick={() => acknowledgeAlert(alert.id, activeUser?.id || "vol-1")}
                      style={{ minHeight: "34px", padding: "6px 12px", fontSize: "0.8rem" }}
                      type="button"
                    >
                      Acknowledge Alert
                    </button>
                  </div>
                ))}
              </div>
            )}
          </article>

          {/* AI Assistant Chat */}
          <article className="panel">
            <h2>{t("chatPanelTitle")}</h2>
            <form onSubmit={handleChatSubmit} className="form" style={{ marginBottom: "16px" }}>
              <label className="field">
                {t("detailsDescription")}
                <textarea
                  placeholder={t("chatInputPlaceholder")}
                  value={chatQuestion}
                  onChange={(e) => setChatQuestion(e.target.value)}
                  style={{ minHeight: "80px", resize: "vertical" }}
                />
              </label>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <button className="button" disabled={isChatLoading || !chatQuestion.trim()} type="submit">
                  {isChatLoading ? "Generating AI response..." : "Query AI Copilot"}
                </button>
              </div>
            </form>

            {renderAIResponse(chatResponse, "ai-response-block", "AI Copilot Guidance")}
          </article>
        </div>

        {/* Right Side: Translation and Incident Reporting */}
        <div style={{ display: "grid", gap: "20px" }}>
          {/* Quick Actions (Multilingual translator) */}
          <article className="panel">
            <h2>{t("translatePanelTitle")}</h2>
            <div className="form">
              <label className="field">
                {t("targetLangLabel")}
                <select value={fanLanguage} onChange={(e) => setFanLanguage(e.target.value)}>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>Arabic</option>
                  <option>Hindi</option>
                  <option>English</option>
                </select>
              </label>
              <label className="field">
                {t("translateInputPlaceholder")}
                <textarea
                  value={fanRequest}
                  onChange={(e) => setFanRequest(e.target.value)}
                  style={{ minHeight: "60px" }}
                />
              </label>
              <button
                className="button"
                onClick={handleGenerateScript}
                disabled={isScriptLoading || !fanRequest.trim()}
                type="button"
              >
                {isScriptLoading ? "Translating..." : "Generate translated script"}
              </button>
            </div>
            {renderTranslationResponse(translationResponse)}
          </article>

          {/* Incident Reporter */}
          <article className="panel">
            <h2>{t("reportIncident")}</h2>
            <form onSubmit={handleIncidentSubmit} className="form">
              <label className="field">
                {t("incidentType")}
                <select value={incidentType} onChange={(e) => setIncidentType(e.target.value as IncidentType)}>
                  <option value="medical">Medical</option>
                  <option value="security">Security</option>
                  <option value="lost-child">Lost Child</option>
                  <option value="overcrowding">Overcrowding</option>
                  <option value="blocked-route">Blocked Route</option>
                  <option value="cleaning-required">Cleaning Required</option>
                  <option value="spill">Liquid Spill</option>
                  <option value="broken-facility">Broken Facility</option>
                  <option value="accessibility-assistance">Accessibility Assistance</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="field">
                {t("location")}
                <select value={incidentLocationId} onChange={(e) => setIncidentLocationId(e.target.value)}>
                  <optgroup label="Zones">
                    {stadiumState.zones.map((z) => (
                      <option key={z.id} value={z.id}>
                        {z.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Gates">
                    {stadiumState.gates.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Amenities">
                    {stadiumState.amenities.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="field">
                {t("detailsDescription")}
                <textarea
                  placeholder="Provide details: e.g. 'A fan collapsed near the food court section 117, unconscious but breathing.'"
                  value={incidentDescription}
                  onChange={(e) => setIncidentDescription(e.target.value)}
                  style={{ minHeight: "80px" }}
                />
              </label>
              <button className="button" disabled={isIncidentSubmitting || !incidentDescription.trim()} type="submit">
                {isIncidentSubmitting ? "Generating AI Summary..." : t("submitIncident")}
              </button>

              {incidentSuccess && (
                <div style={{ color: "#34d399", fontSize: "0.85rem", padding: "8px", background: "rgba(16,185,129,0.1)", borderRadius: "6px" }}>
                  Success: Incident successfully reported to the control room. AI summary generated and dispatched to venue staff.
                </div>
              )}
            </form>
          </article>

          {/* Emergency Phrasebook */}
          <article className="panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2>{t("emergencyPhrasebook")}</h2>
            </div>
            <ul
              style={{
                margin: 0,
                paddingLeft: "20px",
                lineHeight: 1.8,
                fontSize: "0.92rem",
                color: "#e3e9e5"
              }}
            >
              {phrases.map((phrase, idx) => (
                <li key={idx} style={{ marginBottom: "6px" }}>
                  {phrase}
                </li>
              ))}
            </ul>
          </article>
        </div>
      </section>
    </main>
  );
}
