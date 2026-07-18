import type { Alert } from "@/types/alerts";

export function CrowdAlertPanel({ alert }: { alert: Alert }) {
  return (
    <article className="card">
      <h2>{alert.title}</h2>
      <span className={`badge ${alert.priority}`}>{alert.priority}</span>
      <p>{alert.message}</p>
      <p className="muted">Reason: {alert.reason}</p>
      <button className="button" type="button">Acknowledge</button>
    </article>
  );
}
