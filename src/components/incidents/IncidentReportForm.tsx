"use client";

import React, { useState } from "react";
import { useStadium } from "@/context/StadiumContext";
import type { IncidentType } from "@/types/incidents";

function toTitleCase(str: string): string {
  return str
    .split(" ")
    .map((word) => {
      const lower = word.toLowerCase();
      if (lower === "near") return "Near";
      if (lower === "of") return "Of";
      if (lower === "in") return "In";
      if (lower === "at") return "At";
      if (lower === "with") return "With";
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

export function IncidentReportForm() {
  const { stadiumState, submitIncident, activeUser, t } = useStadium();
  const [type, setType] = useState<IncidentType>("medical");
  const [locationId, setLocationId] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  // Default location selection
  const defaultLocation = stadiumState.zones[0]?.id || stadiumState.gates[0]?.id || "";
  const activeLocation = locationId || defaultLocation;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim()) {
      setMessage("⚠️ Please enter a description.");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      const reporterId = activeUser?.id || "anonymous-staff";
      await submitIncident(type, description.trim(), activeLocation, reporterId);
      setMessage("✅ Incident reported successfully!");
      setDescription("");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to report incident. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "16px" }}>
        <label className="field" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{t("incidentType")}</span>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as IncidentType)}
            style={{
              padding: "10px",
              background: "rgba(0,0,0,0.3)",
              border: "1px solid var(--line)",
              borderRadius: "6px",
              color: "var(--ink)",
              fontSize: "0.9rem"
            }}
          >
            <option value="medical">🩺 Medical Emergency</option>
            <option value="security">👮 Security Concern</option>
            <option value="lost-child">👦 Lost Child</option>
            <option value="overcrowding">🚧 Overcrowding</option>
            <option value="blocked-route">🚫 Blocked Route</option>
            <option value="cleaning-required">🧹 Cleaning Required</option>
            <option value="spill">💦 Water Spill</option>
            <option value="broken-facility">🛠️ Broken Facility</option>
            <option value="accessibility-assistance">♿ Accessibility Assistance</option>
            <option value="other">❓ Other Issue</option>
          </select>
        </label>

        <label className="field" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
          <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{t("location")}</span>
          <select
            value={activeLocation}
            onChange={(e) => setLocationId(e.target.value)}
            style={{
              padding: "10px",
              background: "rgba(0,0,0,0.3)",
              border: "1px solid var(--line)",
              borderRadius: "6px",
              color: "var(--ink)",
              fontSize: "0.9rem"
            }}
          >
            <optgroup label="Zones">
              {stadiumState.zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {toTitleCase(zone.name)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Gates">
              {stadiumState.gates.map((gate) => (
                <option key={gate.id} value={gate.id}>
                  {toTitleCase(gate.name)}
                </option>
              ))}
            </optgroup>
            <optgroup label="Amenities">
              {stadiumState.amenities.map((amenity) => (
                <option key={amenity.id} value={amenity.id}>
                  {toTitleCase(amenity.name)}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
      </div>

      <label className="field" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 600 }}>{t("detailsDescription")}</span>
        <textarea
          placeholder="Describe the issue in detail (e.g. wet spill causing slip hazard near section 124)..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          style={{
            padding: "12px",
            background: "rgba(0,0,0,0.3)",
            border: "1px solid var(--line)",
            borderRadius: "6px",
            color: "var(--ink)",
            fontSize: "0.9rem",
            resize: "none"
          }}
        />
      </label>

      {message && (
        <div style={{ fontSize: "0.85rem", fontWeight: 500, padding: "8px 12px", borderRadius: "4px", background: "rgba(255,255,255,0.05)" }}>
          {message}
        </div>
      )}

      <button
        className="button"
        type="submit"
        disabled={submitting}
        style={{
          width: "100%",
          padding: "12px",
          background: "var(--blue)",
          color: "#fff",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "0.95rem",
          fontWeight: 600
        }}
      >
        {submitting ? "Submitting..." : t("submitIncident")}
      </button>
    </form>
  );
}
