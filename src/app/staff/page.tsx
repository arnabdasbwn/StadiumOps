"use client";

import { useStadium } from "@/context/StadiumContext";
import { IncidentReportForm } from "@/components/incidents/IncidentReportForm";
import type { IncidentStatus } from "@/types/incidents";

export default function StaffPage() {
  const { incidents, updateIncidentStatus, activeUser, t, isInitialized } = useStadium();

  // Highlight tasks that match the staff user's group if logged in as staff
  const staffGroup = activeUser?.role === "staff" ? activeUser.staffGroup : null;

  if (!isInitialized) return null;

  return (
    <main className="main">
      <section className="panel" style={{ marginBottom: "20px" }}>
        <h1>{t("staffTitle")}</h1>
        <p className="muted">
          {t("staffSubtitle")}
        </p>
        {staffGroup && (
          <div
            style={{
              marginTop: "10px",
              padding: "8px 12px",
              background: "rgba(139, 92, 246, 0.1)",
              border: "1px solid rgba(139, 92, 246, 0.2)",
              borderRadius: "6px",
              color: "#c084fc",
              fontSize: "0.9rem",
              fontWeight: 500
            }}
          >
            {t("prioritizedFiltering")}: <strong>{staffGroup.toUpperCase()}</strong> team.
          </div>
        )}
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 400px", gap: "24px", alignItems: "start" }}>
        {/* Left Column: Task board */}
        <section style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {incidents.length === 0 ? (
            <p className="muted" style={{ fontStyle: "italic" }}>No incidents reported. All areas are currently clear.</p>
          ) : (
            incidents.map((incident) => {
              const isTargeted =
                !staffGroup ||
                (staffGroup === "medical" && incident.type === "medical") ||
                (staffGroup === "cleaning" && incident.type === "cleaning-required") ||
                (staffGroup === "security" && incident.type === "security") ||
                (staffGroup === "accessibility" && incident.type === "accessibility-assistance");

              return (
                <article
                  className="card"
                  key={incident.id}
                  style={{
                    borderLeft: `6px solid var(--${
                      incident.severity === "critical"
                        ? "red"
                        : incident.severity === "high"
                        ? "blue"
                        : incident.severity === "medium"
                        ? "amber"
                        : "green"
                    })`,
                    opacity: isTargeted ? 1 : 0.6,
                    border: isTargeted ? "1px solid rgba(255, 255, 255, 0.15)" : undefined,
                    boxShadow: isTargeted ? "0 4px 20px rgba(0, 0, 0, 0.4)" : undefined,
                    margin: 0
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                    <h2 style={{ margin: 0, fontSize: "1.2rem", textTransform: "capitalize" }}>
                      {incident.type.replace(/-/g, " ")}
                    </h2>
                    <span className={`badge ${incident.severity === "critical" ? "critical" : incident.severity === "high" ? "high" : incident.severity === "medium" ? "moderate" : "low"}`}>
                      {incident.severity}
                    </span>
                  </div>
                  <p className="muted" style={{ fontSize: "0.85rem", marginBottom: "8px" }}>
                    <strong>Location:</strong> {incident.locationId} | <strong>Status:</strong>{" "}
                    <span style={{ color: "#34d399", fontWeight: 600 }}>{incident.status}</span>
                  </p>
                  <p style={{ margin: "10px 0", fontSize: "0.95rem" }}>
                    {incident.aiSummary || incident.description}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
                    {incident.status !== "acknowledged" && incident.status !== "in-progress" && incident.status !== "resolved" && (
                      <button
                        className="button secondary"
                        onClick={() => updateIncidentStatus(incident.id, "acknowledged")}
                        style={{ minHeight: "34px", padding: "6px 10px", fontSize: "0.78rem" }}
                        type="button"
                      >
                        Acknowledge
                      </button>
                    )}
                    {incident.status !== "in-progress" && incident.status !== "resolved" && (
                      <button
                        className="button"
                        onClick={() => updateIncidentStatus(incident.id, "in-progress")}
                        style={{ minHeight: "34px", padding: "6px 10px", fontSize: "0.78rem", background: "var(--blue)" }}
                        type="button"
                      >
                        Mark in Progress
                      </button>
                    )}
                    {incident.status !== "resolved" && (
                      <button
                        className="button"
                        onClick={() => updateIncidentStatus(incident.id, "resolved")}
                        style={{ minHeight: "34px", padding: "6px 10px", fontSize: "0.78rem" }}
                        type="button"
                      >
                        Mark Resolved
                      </button>
                    )}
                    {incident.status !== "escalated" && incident.status !== "resolved" && (
                      <button
                        className="button secondary"
                        onClick={() => updateIncidentStatus(incident.id, "escalated")}
                        style={{ minHeight: "34px", padding: "6px 10px", fontSize: "0.78rem", borderColor: "rgba(239, 68, 68, 0.3)", color: "#f87171" }}
                        type="button"
                      >
                        Escalate
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </section>

        {/* Right Column: Report form */}
        <aside className="panel" style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 style={{ fontSize: "1.2rem", margin: 0, fontWeight: 700 }}>📢 {t("reportIncidentTitle")}</h2>
          <p className="muted" style={{ fontSize: "0.82rem", margin: 0, lineHeight: 1.4 }}>
            {t("reportIncidentDesc")}
          </p>
          <IncidentReportForm />
        </aside>
      </div>
    </main>
  );
}
