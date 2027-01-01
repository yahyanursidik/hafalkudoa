import type { IncomingMessage, ServerResponse } from "node:http";

/**
 * The part of Vercel's Node.js handler signature these routes rely on.
 *
 * Vercel adds `query`, `status()` and `json()` at run time, so only the shape
 * is needed here. Declaring it keeps `@vercel/node` — a build tool with a large
 * dependency tree — out of an app that would use it for two type names.
 */
export type ApiRequest = IncomingMessage & {
  query: Partial<Record<string, string | string[]>>;
};

export type ApiResponse = ServerResponse & {
  status: (statusCode: number) => ApiResponse;
  json: (body: unknown) => ApiResponse;
};
