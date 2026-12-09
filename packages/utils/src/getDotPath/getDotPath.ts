import type { StandardSchemaV1 } from "@standard-schema/spec";

/**
 * Creates and returns the dot path of an issue if possible.
 *
 * @param issue The issue to get the dot path from.
 *
 * @returns The dot path or null.
 */
export function getDotPath(issue: StandardSchemaV1.Issue): string | null {
  if (issue.path?.length) {
    let dotPath = "";
    let first = true;
    for (const item of issue.path) {
      const key = typeof item === "object" ? item.key : item;
      if (typeof key === "string" || typeof key === "number") {
        dotPath += first ? `${key}` : `.${key}`;
        first = false;
      } else {
        return null;
      }
    }
    return dotPath;
  }
  return null;
}
