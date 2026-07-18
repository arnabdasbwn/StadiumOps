import { NextResponse } from "next/server";
import { isUploadTooLarge, MAX_UPLOAD_BYTES, parseCSVToStadiumState, validateStadiumState } from "@/lib/validation/upload";
import { getClientIp, isRateLimited } from "@/lib/security/ratelimit";

function uploadError(errors: string[], status = 400) {
  return NextResponse.json({ valid: false, errors, warnings: [] }, { status });
}

export async function POST(request: Request) {
  if (isRateLimited(getClientIp(request), "upload", { limit: 10, windowMs: 60_000 })) {
    return NextResponse.json({ valid: false, errors: ["Too many uploads. Please wait a moment."], warnings: [] }, { status: 429 });
  }

  const contentType = request.headers.get("content-type") ?? "";
  const contentLength = Number(request.headers.get("content-length") ?? 0);

  if (contentLength && isUploadTooLarge(contentLength)) {
    return uploadError(["Upload exceeds the demo size limit."], 413);
  }

  try {
    let parsedState: unknown = null;

    if (contentType.includes("application/json")) {
      const text = await request.text();
      if (isUploadTooLarge(new TextEncoder().encode(text).length)) {
        return uploadError(["Upload exceeds the demo size limit."], 413);
      }
      parsedState = JSON.parse(text);
    } else if (contentType.includes("text/csv") || contentType.includes("text/plain")) {
      const text = await request.text();
      parsedState = parseCSVToStadiumState(text);
    } else {
      return uploadError(["Unsupported content type. Please upload a JSON or CSV file."], 415);
    }

    const result = validateStadiumState(parsedState);
    return NextResponse.json(
      {
        valid: result.valid,
        errors: result.errors,
        warnings: result.warnings,
        state: result.valid ? parsedState : null
      },
      { status: result.valid ? 200 : 400 }
    );
  } catch {
    return uploadError(["Processing failed. Make sure the upload is valid JSON or supported CSV."], 400);
  }
}