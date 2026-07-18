import type { ValidationResult } from "@/lib/validation/upload";

export function UploadValidationReport({ result }: { result: ValidationResult }) {
  return (
    <article className="card">
      <h2>Upload Validation</h2>
      <span className={`badge ${result.valid ? "low" : "critical"}`}>{result.valid ? "valid" : "invalid"}</span>
      {result.errors.map((error) => <p key={error}>{error}</p>)}
      {result.warnings.map((warning) => <p className="muted" key={warning}>{warning}</p>)}
    </article>
  );
}
