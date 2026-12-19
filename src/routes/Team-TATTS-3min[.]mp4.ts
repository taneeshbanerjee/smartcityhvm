import { createFileRoute } from "@tanstack/react-router";
import teamTattsThreeMinuteFilm from "@/assets/team-tatts-3min.mp4.asset.json";

const RESPONSE_HEADERS = [
  "accept-ranges",
  "content-length",
  "content-range",
  "content-type",
  "etag",
  "last-modified",
] as const;

async function serveTeamTattsThreeMinuteFilm(request: Request) {
  const upstreamUrl = new URL(teamTattsThreeMinuteFilm.url, request.url);
  const requestHeaders = new Headers();
  const range = request.headers.get("range");
  const ifRange = request.headers.get("if-range");
  if (range) requestHeaders.set("range", range);
  if (ifRange) requestHeaders.set("if-range", ifRange);

  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: requestHeaders,
  });
  const headers = new Headers({
    "cache-control": "public, max-age=31536000, immutable",
    "x-content-type-options": "nosniff",
  });
  for (const name of RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) headers.set(name, value);
  }
  if (!headers.has("content-type")) headers.set("content-type", "video/mp4");
  if (!headers.has("accept-ranges")) headers.set("accept-ranges", "bytes");
  // Asset delivery can omit the length on HEAD; preserve the exact stored size.
  if (request.method === "HEAD" && upstream.status === 200 && (!headers.has("content-length") || headers.get("content-length") === "0")) {
    headers.set("content-length", String(teamTattsThreeMinuteFilm.size));
  }

  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export const Route = createFileRoute("/Team-TATTS-3min.mp4")({
  server: {
    handlers: {
      GET: ({ request }) => serveTeamTattsThreeMinuteFilm(request),
      HEAD: ({ request }) => serveTeamTattsThreeMinuteFilm(request),
    },
  },
});
