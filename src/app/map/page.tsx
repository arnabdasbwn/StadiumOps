"use client";

import { useStadium } from "@/context/StadiumContext";
import { MetLifeInteractiveMap } from "@/components/metlife/MetLifeInteractiveMap";
import { metlifePois } from "@/data/metlife-map";

export default function MapPage() {
  const { t } = useStadium();
  const gates = metlifePois.filter((poi) => poi.type === "gate");
  const services = metlifePois.filter((poi) => poi.type === "guest-services");

  return (
    <main className="main">
      <section className="panel">
        <h1>{t("mapTitle")}</h1>
        <p className="muted">
          {t("mapSubtitle")}
        </p>
      </section>
      <MetLifeInteractiveMap />
      <section className="grid">
        <article className="card">
          <h2>{t("gateCoverage")}</h2>
          <p>{gates.map((gate) => gate.name).join(", ")}</p>
        </article>
        <article className="card">
          <h2>{t("guestServices")}</h2>
          <p>{services.map((service) => service.section).filter(Boolean).join(", ")}</p>
        </article>
        <article className="card">
          <h2>{t("transitRule")}</h2>
          <p>{t("transitRuleDesc")}</p>
        </article>
      </section>
    </main>
  );
}
