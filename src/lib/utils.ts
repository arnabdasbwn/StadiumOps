/**
 * Shared utility functions — co-locate here rather than duplicating in page files.
 */

/**
 * Convert a hyphen/space-separated string to Title Case.
 * Correctly handles multi-word strings with small words kept lowercase in prose
 * but capitalised here for stadium operational display context.
 */
export function toTitleCase(str: string): string {
  if (!str) return "";
  return str
    .replace(/-/g, " ")
    .split(" ")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");
}

/**
 * Format an ISO timestamp string to a short human-readable time.
 * Gracefully returns the raw string if parsing fails.
 */
export function formatTime(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

/**
 * Clamp a number between min and max (inclusive).
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
