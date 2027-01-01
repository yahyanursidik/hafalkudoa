import { matchPath } from "react-router";
import { describe, expect, it } from "vitest";

import { lessonPath, movedRoutes, otherRoom, readerPath, roomPath, routes, voicePath } from "./routes.js";

describe("routes", () => {
  it("builds addresses that its own routes understand", () => {
    expect(matchPath(routes.room, roomPath("keluarga"))?.params.place).toBe("keluarga");
    expect(matchPath(routes.room, roomPath(otherRoom))?.params.place).toBe("lain");
    expect(matchPath(routes.lesson, lessonPath("x-1"))?.params.id).toBe("x-1");
    expect(matchPath(routes.voice, voicePath("x-1"))?.params.id).toBe("x-1");
    expect(matchPath(routes.reader, readerPath("x-1"))?.params.id).toBe("x-1");
  });

  it("never lets an id break out of its address", () => {
    expect(lessonPath("a b/c")).toBe("/hafalan/a%20b%2Fc");
  });

  it("keeps links from older versions working", () => {
    const known = new Set<string>(Object.values(routes));
    for (const [from, to] of Object.entries(movedRoutes)) {
      expect(known.has(from)).toBe(false);
      expect(known.has(to)).toBe(true);
    }
  });
});
