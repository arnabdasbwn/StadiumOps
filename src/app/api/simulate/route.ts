import { NextResponse } from "next/server";
import { stadiumState } from "@/lib/data/stadium";
import { applyScenario } from "@/lib/simulation/scenarios";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";

const allowedScenarios = new Set(["gate-surge", "block-route"]);

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "simulate", { limit: 15, windowMs: 60_000 })) {
    return NextResponse.json({ error: "Too many requests. Please wait a moment." }, { status: 429 });
  }
  const body = await request.json().catch(() => ({}));
  const scenarioId = String((body as { scenarioId?: unknown }).scenarioId ?? "gate-surge");

  if (!allowedScenarios.has(scenarioId)) {
    return NextResponse.json({ error: "Unsupported scenario." }, { status: 400 });
  }

  return NextResponse.json(applyScenario(stadiumState, scenarioId));
}