"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import syntheticStateRaw from "@/data/synthetic-stadium.json";
import { demoAlerts as initialAlerts, demoIncidents as initialIncidents, demoUsers } from "@/lib/data/stadium";
import { validateStadiumState } from "@/lib/validation/upload";
import { sanitizeUserText } from "@/lib/safety/guardrails";
import { translations, type Language } from "../lib/i18n/translations";
import type { Alert, AlertPriority } from "@/types/alerts";
import type { Incident, IncidentStatus, IncidentType, Severity } from "@/types/incidents";
import type { StadiumState } from "@/types/stadium";
import type { DemoUser } from "@/types/users";

const initialStadiumState = syntheticStateRaw as StadiumState;
const STORAGE_KEYS = {
  state: "stadium_state",
  alerts: "stadium_alerts",
  incidents: "stadium_incidents",
  user: "stadium_active_user"
} as const;
const MAX_STORED_COLLECTION = 250;

interface StadiumContextType {
  stadiumState: StadiumState;
  alerts: Alert[];
  incidents: Incident[];
  activeUser: DemoUser | null;
  users: DemoUser[];
  isInitialized: boolean;
  acknowledgeAlert: (alertId: string, volunteerId: string) => void;
  submitIncident: (type: IncidentType, description: string, locationId: string, reporterId: string) => Promise<void>;
  updateIncidentStatus: (incidentId: string, status: IncidentStatus) => void;
  triggerScenario: (scenarioId: string) => void;
  sendBroadcast: (message: string, zoneId?: string, priority?: AlertPriority) => void;
  loadUploadedState: (state: StadiumState) => void;
  resetState: () => void;
  changeActiveUser: (userId: string, customName?: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const StadiumContext = createContext<StadiumContextType | undefined>(undefined);

function safeParseStored(key: string): unknown | null {
  if (typeof window === "undefined") return null;
  let value = window.localStorage.getItem(key);
  if (!value || value.length > 500_000) return null;

  // Clean up corrupted UTF-8 garbage sequences (e.g. double encoded emojis) from previous sessions
  value = value
    .replace(/ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â\s*/g, "⚠️ ")
    .replace(/ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â /g, "⚠️")
    .replace(/ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¯ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â¸ÃƒÆ’Ã¢â‚¬Å¡Ãƒâ€šÃ‚Â/g, "")
    .replace(/ÃƒÆ’Ã†â€™Ãƒâ€šÃ‚Â¢ÃƒÆ’Ã¢â‚¬Â¦Ãƒâ€šÃ‚Â¡ÃƒÆ’Ã¢â‚¬Å¡Ã/g, "⚠️")
    .replace(/ÃƒÆ’Ã†â€™/g, "")
    .replace(/ÃƒÆ’/g, "");

  try {
    return JSON.parse(value);
  } catch {
    window.localStorage.removeItem(key);
    return null;
  }
}

function isAlert(value: unknown): value is Alert {
  const alert = value as Partial<Alert>;
  return typeof alert?.id === "string" && typeof alert.title === "string" && typeof alert.message === "string" && Array.isArray(alert.acknowledgedBy);
}

function isIncident(value: unknown): value is Incident {
  const incident = value as Partial<Incident>;
  return typeof incident?.id === "string" && typeof incident.description === "string" && typeof incident.locationId === "string";
}

function loadStoredAlerts(): Alert[] {
  const parsed = safeParseStored(STORAGE_KEYS.alerts);
  return Array.isArray(parsed) ? parsed.filter(isAlert).slice(0, MAX_STORED_COLLECTION) : initialAlerts;
}

function loadStoredIncidents(): Incident[] {
  const parsed = safeParseStored(STORAGE_KEYS.incidents);
  return Array.isArray(parsed) ? parsed.filter(isIncident).slice(0, MAX_STORED_COLLECTION) : initialIncidents;
}

function loadStoredUser(): DemoUser {
  const parsed = safeParseStored(STORAGE_KEYS.user) as Partial<DemoUser> | null;
  if (parsed?.id) {
    const existing = demoUsers.find((user) => user.id === parsed.id);
    if (existing) return { ...existing, name: typeof parsed.name === "string" ? sanitizeUserText(parsed.name).slice(0, 80) || existing.name : existing.name };
  }
  return demoUsers[0];
}

function loadStoredState(): StadiumState {
  const parsed = safeParseStored(STORAGE_KEYS.state);
  return validateStadiumState(parsed).valid ? parsed as StadiumState : initialStadiumState;
}

export function StadiumProvider({ children }: { children: React.ReactNode }) {
  const [stadiumState, setStadiumState] = useState<StadiumState>(initialStadiumState);
  const [alerts, setAlerts] = useState<Alert[]>(initialAlerts);
  const [incidents, setIncidents] = useState<Incident[]>(initialIncidents);
  const [activeUser, setActiveUser] = useState<DemoUser | null>(null);
  const [language, setLanguage] = useState<Language>("en");
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    setStadiumState(loadStoredState());
    setAlerts(loadStoredAlerts());
    setIncidents(loadStoredIncidents());
    setActiveUser(loadStoredUser());
    const storedLang = window.localStorage.getItem("stadium_language");
    if (storedLang && ["en", "es", "fr", "ar", "hi", "pt"].includes(storedLang)) {
      setLanguage(storedLang as Language);
    }
    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized || typeof window === "undefined") return;
    window.localStorage.setItem(STORAGE_KEYS.state, JSON.stringify(stadiumState));
    window.localStorage.setItem(STORAGE_KEYS.alerts, JSON.stringify(alerts.slice(0, MAX_STORED_COLLECTION)));
    window.localStorage.setItem(STORAGE_KEYS.incidents, JSON.stringify(incidents.slice(0, MAX_STORED_COLLECTION)));
    window.localStorage.setItem("stadium_language", language);
    if (activeUser) window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(activeUser));
    else window.localStorage.removeItem(STORAGE_KEYS.user);
  }, [stadiumState, alerts, incidents, activeUser, language, isInitialized]);

  const t = useCallback((key: string): string => {
    const dict = translations[language] || translations["en"];
    return dict[key] || translations["en"][key] || key;
  }, [language]);

  const acknowledgeAlert = (alertId: string, volunteerId: string) => {
    setAlerts((prev) =>
      prev.map((alert) => {
        if (alert.id !== alertId || alert.acknowledgedBy.includes(volunteerId)) return alert;
        return { ...alert, acknowledgedBy: [...alert.acknowledgedBy, volunteerId] };
      })
    );
  };

  const submitIncident = async (type: IncidentType, description: string, locationId: string, reporterId: string) => {
    const safeDescription = sanitizeUserText(description);
    const safeLocationId = sanitizeUserText(locationId).slice(0, 100) || "unknown-location";
    const safeReporterId = sanitizeUserText(reporterId).slice(0, 100) || "unknown-reporter";
    const newId = `inc-${crypto.randomUUID()}`;
    const timestamp = new Date().toISOString();

    let finalSeverity: Severity = "low";
    let finalSummary = safeDescription;

    try {
      const response = await fetch("/api/ai/incident-summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: safeDescription, locationId: safeLocationId })
      });
      if (response.ok) {
        const data = await response.json() as { severity?: Severity; summary?: string };
        finalSeverity = data.severity ?? finalSeverity;
        finalSummary = typeof data.summary === "string" ? sanitizeUserText(data.summary).slice(0, 500) : finalSummary;
      }
    } catch {
      const lower = safeDescription.toLowerCase();
      if (lower.includes("unconscious") || lower.includes("crush") || lower.includes("fire")) finalSeverity = "critical";
      else if (lower.includes("medical") || lower.includes("security") || lower.includes("blocked")) finalSeverity = "high";
      else if (lower.includes("spill") || lower.includes("broken")) finalSeverity = "medium";
      finalSummary = `[FALLBACK] ${finalSeverity.toUpperCase()} incident at ${safeLocationId}: ${safeDescription}`;
    }

    const newIncident: Incident = {
      id: newId,
      type,
      locationId: safeLocationId,
      severity: finalSeverity,
      description: safeDescription,
      reporterId: safeReporterId,
      createdAt: timestamp,
      status: "new",
      aiSummary: finalSummary
    };

    setIncidents((prev) => [newIncident, ...prev].slice(0, MAX_STORED_COLLECTION));

    if (finalSeverity === "critical" || finalSeverity === "high") {
      const newAlert: Alert = {
        id: `alert-inc-${crypto.randomUUID()}`,
        targetRole: "volunteer",
        targetZoneId: safeLocationId.startsWith("zone-") ? safeLocationId : undefined,
        priority: finalSeverity === "critical" ? "critical" : "high",
        title: `Incident: ${type}`,
        message: safeDescription,
        reason: `Reported incident at ${safeLocationId}. Severity: ${finalSeverity}`,
        acknowledgedBy: [],
        createdAt: timestamp
      };
      setAlerts((prev) => [newAlert, ...prev].slice(0, MAX_STORED_COLLECTION));
    }
  };

  const updateIncidentStatus = (incidentId: string, status: IncidentStatus) => {
    setIncidents((prev) => prev.map((inc) => (inc.id === incidentId ? { ...inc, status } : inc)));
  };

  const triggerScenario = async (scenarioId: string) => {
    try {
      const response = await fetch("/api/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenarioId })
      });
      if (!response.ok) return;
      const nextState = await response.json();
      if (!validateStadiumState(nextState).valid) return;
      setStadiumState(nextState as StadiumState);

      const timestamp = new Date().toISOString();
      if (scenarioId === "gate-surge") {
        const surgeAlert: Alert = {
          id: `alert-surge-${crypto.randomUUID()}`,
          targetRole: "volunteer",
          targetZoneId: "zone-plaza-east",
          priority: "critical",
          title: "Verizon Gate Crowd Surge",
          message: "Verizon Gate crowd is critical. Redirect fans toward MetLife Gate immediately.",
          reason: "Verizon Gate queue time is 24 mins and capacity exceeded.",
          acknowledgedBy: [],
          createdAt: timestamp
        };
        setAlerts((prev) => [surgeAlert, ...prev].slice(0, MAX_STORED_COLLECTION));
      } else if (scenarioId === "block-route") {
        const blockAlert: Alert = {
          id: `alert-block-${crypto.randomUUID()}`,
          targetRole: "volunteer",
          targetZoneId: "zone-plaza-east",
          priority: "high",
          title: "Step-free Route Blocked",
          message: "The step-free route route-east-upper-family is temporarily blocked. Route accessibility needs through HCLTech elevator lobby.",
          reason: "Elevator maintenance or temporary route closure.",
          acknowledgedBy: [],
          createdAt: timestamp
        };
        setAlerts((prev) => [blockAlert, ...prev].slice(0, MAX_STORED_COLLECTION));
      }
    } catch {
      // Keep current demo state if simulation fails.
    }
  };

  const sendBroadcast = (message: string, zoneId?: string, priority: AlertPriority = "info") => {
    const safeMessage = sanitizeUserText(message).slice(0, 500);
    const safeZoneId = zoneId ? sanitizeUserText(zoneId).slice(0, 100) : undefined;
    const newAlert: Alert = {
      id: `alert-broad-${crypto.randomUUID()}`,
      targetRole: "volunteer",
      targetZoneId: safeZoneId,
      priority,
      title: safeZoneId ? `Broadcast to ${safeZoneId}` : "Broadcast message",
      message: safeMessage,
      reason: "Sent manually by Control Room Organizer.",
      acknowledgedBy: [],
      createdAt: new Date().toISOString()
    };
    setAlerts((prev) => [newAlert, ...prev].slice(0, MAX_STORED_COLLECTION));
  };

  const loadUploadedState = (state: StadiumState) => {
    if (validateStadiumState(state).valid) setStadiumState(state);
  };

  const resetState = () => {
    setStadiumState(initialStadiumState);
    setAlerts(initialAlerts);
    setIncidents(initialIncidents);
    setActiveUser(demoUsers[0]);
    if (typeof window !== "undefined") Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
  };

  const changeActiveUser = (userId: string, customName?: string) => {
    const safeName = customName ? sanitizeUserText(customName).slice(0, 80) : undefined;
    let user = demoUsers.find((u) => u.id === userId);
    if (!user) {
      const role = userId === "organizer" ? "organizer" : userId === "staff" ? "staff" : "volunteer";
      user = {
        id: `user-${crypto.randomUUID()}`,
        name: safeName || `Demo ${role}`,
        role,
        assignedZoneId: role === "volunteer" ? "zone-plaza-east" : undefined,
        staffGroup: role === "staff" ? "medical" : undefined
      };
    } else if (safeName) {
      user = { ...user, name: safeName };
    }
    setActiveUser(user);
  };

  return (
    <StadiumContext.Provider
      value={{
        stadiumState,
        alerts,
        incidents,
        activeUser,
        users: demoUsers,
        isInitialized,
        acknowledgeAlert,
        submitIncident,
        updateIncidentStatus,
        triggerScenario,
        sendBroadcast,
        loadUploadedState,
        resetState,
        changeActiveUser,
        language,
        setLanguage,
        t
      }}
    >
      {children}
    </StadiumContext.Provider>
  );
}

export function useStadium() {
  const context = useContext(StadiumContext);
  if (!context) throw new Error("useStadium must be used within a StadiumProvider");
  return context;
}