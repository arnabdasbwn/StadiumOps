"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStadium } from "@/context/StadiumContext";

const ROLES = [
  {
    id: "volunteer" as const,
    icon: "🙋",
    color: "#22c55e",
    glow: "rgba(34, 197, 94, 0.18)",
    border: "rgba(34, 197, 94, 0.3)",
    labelKey: "volunteerTitle" as const,
    descKey: "volunteerSubtitle" as const,
    hint: "Field guidance, fan assistance & alerts"
  },
  {
    id: "organizer" as const,
    icon: "🎛️",
    color: "#60a5fa",
    glow: "rgba(96, 165, 250, 0.18)",
    border: "rgba(96, 165, 250, 0.3)",
    labelKey: "organizerTitle" as const,
    descKey: "organizerSubtitle" as const,
    hint: "AI briefing, broadcasts & incident oversight"
  },
  {
    id: "staff" as const,
    icon: "🏥",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.18)",
    border: "rgba(245, 158, 11, 0.3)",
    labelKey: "staffTitle" as const,
    descKey: "staffSubtitle" as const,
    hint: "Medical, cleaning & security operations"
  }
];

export default function LoginPage() {
  const router = useRouter();
  const { changeActiveUser, t } = useStadium();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);

  const handleLogin = (role: "volunteer" | "organizer" | "staff") => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setError("Please enter your name before selecting a role.");
      return;
    }
    setError("");
    changeActiveUser(role, trimmedName);
    router.push(`/${role}`);
  };

  return (
    <main
      className="main"
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        minHeight: "80vh",
        padding: "32px 20px"
      }}
    >
      <section
        className="panel"
        style={{
          maxWidth: "520px",
          width: "100%",
          padding: "0",
          overflow: "hidden",
          borderRadius: "18px",
          boxShadow: "0 24px 64px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.07)"
        }}
      >
        {/* Header banner */}
        <div
          style={{
            background: "linear-gradient(135deg, rgba(16,185,129,0.15) 0%, rgba(59,130,246,0.12) 100%)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
            padding: "28px 32px 24px"
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px" }}>
            <span
              style={{
                background: "rgba(16, 185, 129, 0.15)",
                border: "1px solid rgba(16, 185, 129, 0.3)",
                borderRadius: "8px",
                padding: "5px 10px",
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "#34d399",
                letterSpacing: "0.08em",
                textTransform: "uppercase"
              }}
            >
              🔐 Secure Sign-In
            </span>
            <span
              style={{
                background: "rgba(59, 130, 246, 0.12)",
                border: "1px solid rgba(59, 130, 246, 0.25)",
                borderRadius: "8px",
                padding: "5px 10px",
                fontSize: "0.72rem",
                fontWeight: 700,
                color: "#93c5fd",
                letterSpacing: "0.08em",
                textTransform: "uppercase"
              }}
            >
              🏟️ FIFA WC 2026
            </span>
          </div>
          <h1
            style={{
              margin: "0 0 6px",
              fontSize: "1.9rem",
              fontWeight: 800,
              fontFamily: "Outfit, sans-serif",
              letterSpacing: "-0.03em",
              background: "linear-gradient(135deg, #eef2ef 30%, #8da898 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text"
            }}
          >
            {t("loginTitle")}
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: "0.9rem" }}>
            {t("loginSubtitle")}
          </p>
        </div>

        {/* Body */}
        <div style={{ padding: "28px 32px", display: "flex", flexDirection: "column", gap: "22px" }}>

          {/* Name field */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <label
              htmlFor="user-name"
              style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7da890", textTransform: "uppercase", letterSpacing: "0.07em" }}
            >
              {t("enterName")}
            </label>
            <input
              id="user-name"
              type="text"
              placeholder="e.g. Sam Adams, Jane Doe"
              value={name}
              autoComplete="off"
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setError("");
              }}
              onKeyDown={(e) => e.key === "Enter" && name.trim() && handleLogin("volunteer")}
              style={{
                background: "rgba(0,0,0,0.3)",
                border: error ? "1px solid rgba(239,68,68,0.7)" : "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                padding: "13px 16px",
                color: "var(--ink)",
                fontSize: "1rem",
                fontWeight: 500,
                outline: "none",
                transition: "border-color 0.2s, box-shadow 0.2s",
                width: "100%"
              }}
              onFocus={(e) => {
                e.target.style.borderColor = "#10b981";
                e.target.style.boxShadow = "0 0 0 3px rgba(16,185,129,0.18)";
              }}
              onBlur={(e) => {
                e.target.style.borderColor = error ? "rgba(239,68,68,0.7)" : "rgba(255,255,255,0.1)";
                e.target.style.boxShadow = "none";
              }}
            />
            {error && (
              <span style={{ color: "#fca5a5", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: "5px" }}>
                ⚠️ {error}
              </span>
            )}
          </div>

          {/* Role selection */}
          <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "#7da890", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {t("selectRole")}
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {ROLES.map((role) => (
                <button
                  key={role.id}
                  onClick={() => handleLogin(role.id)}
                  onMouseEnter={() => setHoveredRole(role.id)}
                  onMouseLeave={() => setHoveredRole(null)}
                  type="button"
                  style={{
                    background: hoveredRole === role.id
                      ? role.glow
                      : "rgba(255,255,255,0.03)",
                    border: hoveredRole === role.id
                      ? `1px solid ${role.border}`
                      : "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "12px",
                    padding: "14px 18px",
                    textAlign: "left",
                    cursor: "pointer",
                    transition: "all 0.2s",
                    display: "flex",
                    alignItems: "center",
                    gap: "16px",
                    width: "100%",
                    transform: hoveredRole === role.id ? "translateY(-2px)" : "none",
                    boxShadow: hoveredRole === role.id ? `0 6px 20px rgba(0,0,0,0.3)` : "none"
                  }}
                >
                  <span
                    style={{
                      fontSize: "1.6rem",
                      width: "48px",
                      height: "48px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: hoveredRole === role.id ? role.glow : "rgba(255,255,255,0.04)",
                      border: `1px solid ${hoveredRole === role.id ? role.border : "rgba(255,255,255,0.08)"}`,
                      borderRadius: "10px",
                      flexShrink: 0,
                      transition: "all 0.2s"
                    }}
                  >
                    {role.icon}
                  </span>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "3px" }}>
                      <h3 style={{ margin: 0, fontSize: "0.97rem", fontWeight: 700, color: hoveredRole === role.id ? role.color : "#dde8e2", fontFamily: "Outfit, sans-serif" }}>
                        {t(role.labelKey)}
                      </h3>
                    </div>
                    <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--muted)", lineHeight: 1.4 }}>
                      {role.hint}
                    </p>
                  </div>
                  <span style={{ color: hoveredRole === role.id ? role.color : "var(--dim)", fontSize: "1.1rem", flexShrink: 0 }}>
                    →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
