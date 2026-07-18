"use client";

import React from "react";
import { useStadium } from "@/context/StadiumContext";
import type { Language } from "@/lib/i18n/translations";

export function LanguageSelector() {
  const { language, setLanguage } = useStadium();

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
      <span style={{ fontSize: "0.85rem", color: "#8a9a8d", fontWeight: 500 }}>🌐</span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value as Language)}
        style={{
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          borderRadius: "6px",
          color: "#fff",
          fontSize: "0.82rem",
          padding: "4px 8px",
          cursor: "pointer",
          outline: "none",
          fontWeight: 500
        }}
      >
        <option value="en" style={{ background: "#0d1310", color: "#fff" }}>English</option>
        <option value="es" style={{ background: "#0d1310", color: "#fff" }}>Español</option>
        <option value="fr" style={{ background: "#0d1310", color: "#fff" }}>Français</option>
        <option value="ar" style={{ background: "#0d1310", color: "#ar" }}>العربية</option>
        <option value="hi" style={{ background: "#0d1310", color: "#fff" }}>हिन्दी</option>
        <option value="pt" style={{ background: "#0d1310", color: "#fff" }}>Português</option>
      </select>
    </div>
  );
}
