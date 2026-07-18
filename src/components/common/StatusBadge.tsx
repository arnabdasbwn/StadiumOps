export function StatusBadge({ label, tone }: { label: string; tone: "low" | "moderate" | "high" | "critical" | "info" | "warning" }) {
  return <span className={`badge ${tone}`}>{label}</span>;
}
