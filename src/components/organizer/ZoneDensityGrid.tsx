import { densityPercent, densityState, type Zone } from "@/types/stadium";

export function ZoneDensityGrid({ zones }: { zones: Zone[] }) {
  return (
    <section className="grid">
      {zones.map((zone) => {
        const percent = densityPercent(zone.currentCrowd, zone.capacity);
        const state = densityState(percent);
        return (
          <article className="card" key={zone.id}>
            <h2>{zone.name}</h2>
            <span className={`badge ${state}`}>{state} {percent}%</span>
            <p>{zone.assignedVolunteerIds.length} volunteer assigned.</p>
          </article>
        );
      })}
    </section>
  );
}
