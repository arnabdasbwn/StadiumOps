"use client";

import Link from "next/link";
import { useStadium } from "@/context/StadiumContext";
import { LanguageSelector } from "@/components/multilingual/LanguageSelector";

const roleIcon: Record<string, string> = {
  organizer: "🎛️",
  volunteer: "🙋",
  staff: "🏥"
};

const roleBadgeStyle: Record<string, { background: string; color: string }> = {
  organizer: { background: "rgba(59,130,246,0.18)", color: "#93c5fd" },
  volunteer: { background: "rgba(34,197,94,0.18)", color: "#86efac" },
  staff: { background: "rgba(251,191,36,0.18)", color: "#fde68a" }
};

export function Header() {
  const { activeUser, resetState, isInitialized, t } = useStadium();

  return (
    <header className="topbar">
      <div style={{ display: "flex", alignItems: "center", gap: "14px", minWidth: 0 }}>
        <Link href="/">
          <strong>StadiumOps</strong>
        </Link>
        {activeUser && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "4px 10px",
              borderRadius: "20px",
              background: roleBadgeStyle[activeUser.role]?.background ?? "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.08)",
              flexShrink: 0
            }}
          >
            <span style={{ fontSize: "0.85rem" }}>{roleIcon[activeUser.role] ?? "👤"}</span>
            <span
              style={{
                fontSize: "0.8rem",
                fontWeight: 600,
                color: roleBadgeStyle[activeUser.role]?.color ?? "var(--fg)",
                maxWidth: "140px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap"
              }}
              title={`${activeUser.name} — ${activeUser.role}`}
            >
              {activeUser.name}
            </span>
            <span
              style={{
                fontSize: "0.7rem",
                fontWeight: 500,
                color: roleBadgeStyle[activeUser.role]?.color ?? "var(--muted)",
                opacity: 0.8,
                textTransform: "capitalize",
                borderLeft: "1px solid rgba(255,255,255,0.15)",
                paddingLeft: "7px"
              }}
            >
              {activeUser.role}
            </span>
          </div>
        )}
      </div>
      <nav className="nav" aria-label="Primary navigation">
        <Link href="/login">{t("navLogin")}</Link>
        <Link href="/map">{t("navMap")}</Link>
        <Link href="/volunteer">{t("navVolunteer")}</Link>
        <Link href="/organizer">{t("navOrganizer")}</Link>
        <Link href="/staff">{t("navStaff")}</Link>
        <LanguageSelector />
        <button
          onClick={resetState}
          className="button secondary"
          style={{ minHeight: "34px", padding: "6px 12px", fontSize: "0.8rem" }}
          title="Reset stadium data to original demo state"
          type="button"
        >
          {t("resetDemo")}
        </button>
      </nav>
    </header>
  );
}
