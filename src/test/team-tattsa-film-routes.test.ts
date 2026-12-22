import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => options,
}));

import { Route as OneMinuteRoute } from "@/routes/Team-TATTSA-1min[.]mp4";
import { Route as ThreeMinuteRoute } from "@/routes/Team-TATTSA-3min[.]mp4";

type FilmRoute = {
  server: { handlers: Record<"GET" | "HEAD", (context: { request: Request }) => Promise<Response>> };
};

const films = [
  { name: "Team-TATTSA-1min.mp4", route: OneMinuteRoute as unknown as FilmRoute, size: 27343616 },
  { name: "Team-TATTSA-3min.mp4", route: ThreeMinuteRoute as unknown as FilmRoute, size: 29592428 },
];

afterEach(() => vi.unstubAllGlobals());

describe.each(films)("the exact $name route", ({ name, route, size }) => {
  it("streams GET bytes without redirects", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "video/mp4" } }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await route.server.handlers.GET({ request: new Request(`https://example.com/${name}`) });
    expect(response.status).toBe(200);
    expect(response.headers.get("content-length")).toBe(String(size));
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([1, 2, 3]);
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({ method: "GET", redirect: "error" });
    expect(response.headers.get("location")).toBeNull();
  });

  it("forwards Range and If-Range and preserves partial response headers", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(new Uint8Array([7, 8]), {
      status: 206,
      headers: { "content-range": `bytes 10-11/${size}`, "content-length": "2", etag: '"film"' },
    }));
    vi.stubGlobal("fetch", fetchMock);
    const response = await route.server.handlers.GET({
      request: new Request(`https://example.com/${name}`, { headers: { range: "bytes=10-11", "if-range": '"film"' } }),
    });
    const forwarded = fetchMock.mock.calls[0]?.[1]?.headers as Headers;
    expect(forwarded.get("range")).toBe("bytes=10-11");
    expect(forwarded.get("if-range")).toBe('"film"');
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe(`bytes 10-11/${size}`);
    expect(response.headers.get("content-length")).toBe("2");
    expect([...new Uint8Array(await response.arrayBuffer())]).toEqual([7, 8]);
  });

  it("returns bodyless HEAD with the exact uploaded size", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null)));
    const response = await route.server.handlers.HEAD({ request: new Request(`https://example.com/${name}`, { method: "HEAD" }) });
    expect(response.headers.get("content-length")).toBe(String(size));
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.body).toBeNull();
  });
});
