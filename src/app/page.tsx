"use client";

import Link from "next/link";
import { useStadium } from "@/context/StadiumContext";

export default function HomePage() {
  const { stadiumState, incidents, alerts, t } = useStadium();

  const medicalIncidents = incidents.filter((inc) => inc.type === "medical");
  const cleaningIncidents = incidents.filter(
    (inc) => inc.type === "cleaning-required" || inc.type === "spill" || inc.type === "broken-facility"
  );
  const generalIncidents = incidents.filter(
    (inc) => inc.type === "overcrowding" || inc.type === "blocked-route" || inc.type === "lost-child"
  );

  return (
    <main className="main" style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
      {/* FIFA World Cup 2026 MetLife Stadium Branding */}
      <section className="panel" style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
          <span className="badge critical" style={{ background: "rgba(239, 68, 68, 0.2)", color: "#f87171", border: "1px solid rgba(239, 68, 68, 0.3)" }}>
            🏆 FIFA World Cup 2026
          </span>
          <span className="badge info" style={{ background: "rgba(59, 130, 246, 0.15)", color: "#60a5fa" }}>
            📍 Host Venue: NYNJ (MetLife Stadium)
          </span>
        </div>
        <div>
          <h1 style={{ margin: "0 0 8px", fontSize: "2.4rem", fontWeight: 800 }}>
            {t("landingTitle")}
          </h1>
          <p className="muted" style={{ fontSize: "1.05rem", maxWidth: "850px", margin: 0 }}>
            {t("landingSubtitle")}
          </p>
        </div>

        {/* Stadium Fast Facts Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "16px", marginTop: "12px", borderTop: "1px solid var(--line)", paddingTop: "20px" }}>
          <div>
            <h4 style={{ margin: "0 0 4px", fontSize: "0.8rem", textTransform: "uppercase", color: "var(--muted)" }}>{t("fastFactsCapacityLabel")}</h4>
            <p style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}>{t("fastFactsCapacityVal")}</p>
          </div>
          <div>
            <h4 style={{ margin: "0 0 4px", fontSize: "0.8rem", textTransform: "uppercase", color: "var(--muted)" }}>{t("fastFactsMatchesLabel")}</h4>
            <p style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}>{t("fastFactsMatchesVal")}</p>
          </div>
          <div>
            <h4 style={{ margin: "0 0 4px", fontSize: "0.8rem", textTransform: "uppercase", color: "var(--muted)" }}>{t("fastFactsStatusLabel")}</h4>
            <p style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700, color: "#34d399" }}>{t("fastFactsStatusVal")}</p>
          </div>
          <div>
            <h4 style={{ margin: "0 0 4px", fontSize: "0.8rem", textTransform: "uppercase", color: "var(--muted)" }}>{t("fastFactsZonesLabel")}</h4>
            <p style={{ margin: 0, fontSize: "1.15rem", fontWeight: 700 }}>{stadiumState.zones.length} {t("fastFactsZonesVal")}</p>
          </div>
        </div>
      </section>

      {/* Main Navigation Controls */}
      <section style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <h2 style={{ fontSize: "1.4rem", fontWeight: 700, margin: "0 0 4px", fontFamily: "Outfit" }}>{t("selectInterface")}</h2>
        <div className="grid" style={{ gap: "20px" }}>
          <Link href="/volunteer" style={{ textDecoration: "none" }}>
            <article className="card" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px", cursor: "pointer" }}>
              <div>
                <span style={{ fontSize: "1.8rem" }}>🗣️</span>
                <h3 style={{ margin: "8px 0 4px", fontSize: "1.15rem", color: "#f0f4f1" }}>{t("volunteerTitle")}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                  {t("cardVolunteerDesc")}
                </p>
              </div>
              <span className="badge info" style={{ alignSelf: "start", fontSize: "0.75rem" }}>{t("launchView")}</span>
            </article>
          </Link>

          <Link href="/organizer" style={{ textDecoration: "none" }}>
            <article className="card" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px", cursor: "pointer" }}>
              <div>
                <span style={{ fontSize: "1.8rem" }}>🧠</span>
                <h3 style={{ margin: "8px 0 4px", fontSize: "1.15rem", color: "#f0f4f1" }}>{t("organizerTitle")}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                  {t("cardOrganizerDesc")}
                </p>
              </div>
              <span className="badge warning" style={{ alignSelf: "start", fontSize: "0.75rem" }}>{t("launchView")}</span>
            </article>
          </Link>

          <Link href="/staff" style={{ textDecoration: "none" }}>
            <article className="card" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px", cursor: "pointer" }}>
              <div>
                <span style={{ fontSize: "1.8rem" }}>🩺</span>
                <h3 style={{ margin: "8px 0 4px", fontSize: "1.15rem", color: "#f0f4f1" }}>{t("staffTitle")}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                  {t("cardStaffDesc")}
                </p>
              </div>
              <span className="badge low" style={{ alignSelf: "start", fontSize: "0.75rem" }}>{t("launchView")}</span>
            </article>
          </Link>

          <Link href="/map" style={{ textDecoration: "none" }}>
            <article className="card" style={{ height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", gap: "12px", cursor: "pointer" }}>
              <div>
                <span style={{ fontSize: "1.8rem" }}>🗺️</span>
                <h3 style={{ margin: "8px 0 4px", fontSize: "1.15rem", color: "#f0f4f1" }}>{t("mapTitle")}</h3>
                <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
                  {t("cardMapDesc")}
                </p>
              </div>
              <span className="badge high" style={{ alignSelf: "start", fontSize: "0.75rem" }}>{t("launchView")}</span>
            </article>
          </Link>
        </div>
      </section>

      {/* Real-time Sub-team Operations Boards */}
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "24px" }}>
        
        {/* Medical Response Team Panel */}
        <article className="panel" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              🩺 {t("medicalOps")}
            </h3>
            <span className="badge high" style={{ fontSize: "0.75rem" }}>
              {medicalIncidents.filter(i => i.status !== "resolved").length} Active
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {medicalIncidents.length === 0 ? (
              <p className="muted" style={{ fontStyle: "italic", margin: 0, fontSize: "0.9rem" }}>No active medical reports.</p>
            ) : (
              medicalIncidents.map((inc) => (
                <div key={inc.id} style={{ background: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <strong style={{ fontSize: "0.88rem" }}>{inc.locationId.replace("gate-", "Gate ").replace("zone-", "Zone ").toUpperCase()}</strong>
                    <span className="badge critical" style={{ fontSize: "0.65rem", padding: "2px 6px" }}>{inc.severity}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.85rem" }}>{inc.description}</p>
                  <p style={{ margin: "6px 0 0", fontSize: "0.78rem", color: "var(--muted)" }}>Status: <strong style={{ color: "#fbbf24" }}>{inc.status}</strong></p>
                </div>
              ))
            )}
          </div>
        </article>

        {/* Cleaning & Facilities Panel */}
        <article className="panel" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              🧹 {t("cleaningOps")}
            </h3>
            <span className="badge warning" style={{ fontSize: "0.75rem" }}>
              {cleaningIncidents.filter(i => i.status !== "resolved").length} Active
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            {cleaningIncidents.length === 0 ? (
              <p className="muted" style={{ fontStyle: "italic", margin: 0, fontSize: "0.9rem" }}>No cleaning/repair reports.</p>
            ) : (
              cleaningIncidents.map((inc) => (
                <div key={inc.id} style={{ background: "rgba(255,255,255,0.02)", padding: "12px", borderRadius: "8px", border: "1px solid var(--line)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                    <strong style={{ fontSize: "0.88rem" }}>{inc.locationId.replace("gate-", "Gate ").replace("zone-", "Zone ").toUpperCase()}</strong>
                    <span className="badge low" style={{ fontSize: "0.65rem", padding: "2px 6px" }}>{inc.severity}</span>
                  </div>
                  <p style={{ margin: 0, fontSize: "0.85rem" }}>{inc.description}</p>
                  <p style={{ margin: "6px 0 0", fontSize: "0.78rem", color: "var(--muted)" }}>Status: <strong style={{ color: "#34d399" }}>{inc.status}</strong></p>
                </div>
              ))
            )}
          </div>
        </article>

        {/* Organizer & Security Overview Panel */}
        <article className="panel" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "8px" }}>
              ⚠️ {t("alertsSecurity")}
            </h3>
            <span className="badge critical" style={{ fontSize: "0.75rem" }}>
              {alerts.length} Broadcasts
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <div>
              <h4 style={{ margin: "0 0 6px", fontSize: "0.85rem", color: "var(--muted)", textTransform: "uppercase" }}>Active Broadcast Alerts</h4>
              {alerts.length === 0 ? (
                <p className="muted" style={{ fontStyle: "italic", margin: 0, fontSize: "0.85rem" }}>No active broadcasts.</p>
              ) : (
                alerts.map((al) => (
                  <div key={al.id} style={{ borderLeft: "2px solid #fbbf24", paddingLeft: "8px", marginBottom: "8px", fontSize: "0.85rem" }}>
                    <strong>{al.title}</strong>: {al.message}
                  </div>
                ))
              )}
            </div>
            
            <div style={{ borderTop: "1px solid var(--line)", paddingTop: "12px", marginTop: "4px" }}>
              <h4 style={{ margin: "0 0 6px", fontSize: "0.85rem", color: "var(--muted)", textTransform: "uppercase" }}>Security Incidents</h4>
              {generalIncidents.length === 0 ? (
                <p className="muted" style={{ fontStyle: "italic", margin: 0, fontSize: "0.85rem" }}>No crowd or security issues reported.</p>
              ) : (
                generalIncidents.map((inc) => (
                  <div key={inc.id} style={{ fontSize: "0.82rem", marginBottom: "6px" }}>
                    🚨 <strong>{inc.locationId.replace("gate-", "Gate ").replace("zone-", "Zone ")}</strong>: {inc.description}
                  </div>
                ))
              )}
            </div>
          </div>
        </article>

      </section>
    </main>
  );
}
