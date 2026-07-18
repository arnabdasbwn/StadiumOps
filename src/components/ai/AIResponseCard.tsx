import type { AIInstruction } from "@/types/ai";

export function AIResponseCard({ instruction }: { instruction: AIInstruction }) {
  return (
    <article className="card">
      <h2>AI Response</h2>
      <p><strong>Situation:</strong> {instruction.situation}</p>
      <p><strong>Action:</strong> {instruction.recommendedAction}</p>
      <p><strong>Reason:</strong> {instruction.reason}</p>
      <p><strong>Fan message:</strong> {instruction.fanFacingMessage}</p>
      <span className="badge high">{instruction.confidence}</span>
    </article>
  );
}
