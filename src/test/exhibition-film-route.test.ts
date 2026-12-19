import { afterEach, describe, expect, it, vi } from "vitest";
import { Route } from "@/routes/TATTS-Exhibition-3min[.]mp4";

vi.mock("@tanstack/react-router", () => ({
  createFileRoute: () => (options: unknown) => ({ options }),
}));

afterEach(() => vi.unstubAllGlobals());
const handlers = Route.options.server!.handlers as {
  GET: (args: { request: Request }) => Promise<Response>;
  HEAD: (args: { request: Request }) => Promise<Response>;
};

describe("Three-minute exhibition delivery", () => {
  it("forwards byte ranges and returns the partial body without redirects", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("test", {
      status: 206,
      headers: { "content-range": "bytes 100-103/29413039", "content-length": "4" },
    }));
    vi.stubGlobal("fetch", fetch);
    const response = await handlers.GET({ request: new Request("http://localhost/TATTS-Exhibition-3min.mp4", { headers: { range: "bytes=100-103", "if-range": "etag" } }) });
    expect(fetch.mock.calls[0]?.[1].headers.get("range")).toBe("bytes=100-103");
    expect(fetch.mock.calls[0]?.[1].headers.get("if-range")).toBe("etag");
    expect(response.status).toBe(206);
    expect(response.headers.get("content-range")).toBe("bytes 100-103/29413039");
    expect(response.headers.has("location")).toBe(false);
    expect(await response.text()).toBe("test");
  });

  it("returns a bodyless HEAD with the exact stored size when upstream omits it", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 200 })));
    const response = await handlers.HEAD({ request: new Request("http://localhost/TATTS-Exhibition-3min.mp4", { method: "HEAD" }) });
    expect(response.headers.get("content-length")).toBe("29413039");
    expect(response.headers.get("accept-ranges")).toBe("bytes");
    expect(response.body).toBe(null);
  });
});