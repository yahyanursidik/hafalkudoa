import type { ApiRequest } from "./http.js";

export function requestId(request: ApiRequest): string {
  const header = request.headers["x-request-id"];
  return typeof header === "string" && header.length > 0 ? header : crypto.randomUUID();
}
