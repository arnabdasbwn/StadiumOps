import type { Incident } from "@/types/incidents";

export function StaffTaskBoard({ incidents }: { incidents: Incident[] }) {
  return (
    <div className="grid">
      {incidents.map((incident) => (
        <article className="card" key={incident.id}>
          <h2>{incident.type}</h2>
          <span className="badge high">{incident.severity}</span>
          <p>{incident.aiSummary ?? incident.description}</p>
          <button className="button" type="button">Mark in progress</button>
        </article>
      ))}
    </div>
  );
}
