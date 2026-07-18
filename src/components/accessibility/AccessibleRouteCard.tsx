import type { AIInstruction } from "@/types/ai";

export function AccessibleRouteCard({ route }: { route: AIInstruction }) {
  return (
    <article className="card">
      <h2>Accessibility Route</h2>
      <p>{route.recommendedAction}</p>
      <p className="muted">{route.reason}</p>
    </article>
  );
}
