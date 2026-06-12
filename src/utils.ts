import { ExtractRouteParams } from "./types";

/**
 * Replaces route params in a URL template.
 * buildUrl("/users/:id/posts/:postId", { id: "1", postId: "10" })
 * → "/users/1/posts/10"
 */
export function buildUrl<T extends string>(
  path: T,
  params: ExtractRouteParams<T>
): string {
  let result: string = path;
  for (const [key, value] of Object.entries(
    params as Record<string, string>
  )) {
    result = result.replace(`:${key}`, encodeURIComponent(value));
  }
  return result;
}

/**
 * Builds a query string from an object.
 * buildQuery({ page: 1, limit: 10, search: "ts" }) → "?page=1&limit=10&search=ts"
 */
export function buildQuery(
  query: Record<string, string | number | boolean | undefined | null>
): string {
  const parts: string[] = [];
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null) {
      parts.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(value))}`);
    }
  }
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

/**
 * Runtime validation: checks that required params/body fields are present.
 */
export function validateConfig(
  path: string,
  method: string,
  config: Record<string, unknown>
): void {
  // Check that :param segments have matching keys in config.params
  const paramMatches = path.match(/:([a-zA-Z_][a-zA-Z0-9_]*)/g);
  if (paramMatches && paramMatches.length > 0) {
    const params = config["params"] as Record<string, unknown> | undefined;
    if (!params) {
      throw new Error(
        `[ApiClient] "${method} ${path}" requires params but none were provided`
      );
    }
    for (const match of paramMatches) {
      const key = match.slice(1);
      if (params[key] === undefined) {
        throw new Error(
          `[ApiClient] "${method} ${path}" requires param "${key}" but it is missing`
        );
      }
    }
  }
}
