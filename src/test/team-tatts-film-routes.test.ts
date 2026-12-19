import { afterEach, describe, expect, it, vi } from "vitest";
import { Route as OneMinuteRoute } from "@/routes/Team-TATTS-1min[.]mp4";
import { Route as ThreeMinuteRoute } from "@/routes/Team-TATTS-3min[.]mp4";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));

afterEach(() => vi.unstubAllGlobals());

type FilmHandlers = {
  GET: (args: { request: Request }) => Promise<Response>;
  HEAD: (args: { request: Request }) => Promise<Response>;
};

const oneMinuteHandlers = OneMinuteRoute.options.server!.handlers as FilmHandlers;
const threeMinuteHandlers = ThreeMinuteRoute.options.server!.handlers as FilmHandlers;

describe("Team TATTS film delivery", () => {
  it("serves the one-minute film byte range without redirects", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("test", {
      status: 206,
      headers: { "content-range": "bytes 100-103/27896519", "content-length": "4" },
    }));
    vi.stubGlobal("fetch", fetch);
    const response = await oneMinuteHandlers.GET({ request: new Request("http://localhost/Team-TATTS-1min.mp4", { headers: { range: "bytes=100-103", "if-range": "etag" } }) });
    expect(fetch.mock.calls[0]?.[1].headers.get("range")).toBe("bytes=100-103");
    expect(fetch.mock.calls[0]?.[1].headers.get("if-range")).toBe("etag");
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 100-103/27896519");
    expect(response.headers.has("location")).toBe(false);
    expect(await response.text()).toBe("test");
  });

  it("returns a bodyless one-minute HEAD with the exact stored size", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const response = await oneMinuteHandlers.HEAD({ request: new Request("http://localhost/Team-TATTS-1min.mp4", { method: "HEAD" }) });
    expect(response.headers.get("content-length")).toBe("27896519");
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.body).toBe(null);
  });

  it("serves the three-minute film byte range without redirects", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("test", {
      status: 206,
      headers: { "content-range": "bytes 100-103/29605513", "content-length": "4" },
    }));
    vi.stubGlobal("fetch", fetch);
    const response = await threeMinuteHandlers.GET({ request: new Request("http://localhost/Team-TATTS-3min.mp4", { headers: { range: "bytes=100-103", "if-range": "etag" } }) });
    expect(fetch.mock.calls[0]?.[1].headers.get("range")).toBe("bytes=100-103");
    expect(fetch.mock.calls[0]?.[1].headers.get("if-range")).toBe("etag");
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 100-103/29605513");
    expect(response.headers.has("location")).toBe(false);
    expect(await response.text()).toBe("test");
  });

  it("returns a bodyless three-minute HEAD with the exact stored size", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const response = await threeMinuteHandlers.HEAD({ request: new Request("http://localhost/Team-TATTS-3min.mp4", { method: "HEAD" }) });
    expect(response.headers.get("content-length")).toBe("29605513");
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.body).toBe(null);
  });
});
