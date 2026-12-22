import { createFileRoute } from "@tanstack/react-router";
import launchFilm from "@/assets/smart-city-statta-3min.mp4.asset.json";

const RESPONSE_HEADERS = [
  "accept-ranges",
  "content-length",
  "content-range",
  "content-type",
  "etag",
  "last-modified",
] as const;

async function serveLaunchFilm(request: Request) {
  const upstreamUrl = new URL(launchFilm.url, request.url);
  const requestHeaders = new Headers();
  const range = request.headers.get("range");
  const ifRange = request.headers.get("if-range");
  if (range) requestHeaders.set("range", range);
  if (ifRange) requestHeaders.set("if-range", ifRange);

  const upstream = await fetch(upstreamUrl, {
    method: request.method,
    headers: requestHeaders,
    redirect: "error",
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
  if (upstream.status === 200 && (!headers.has("content-length") || headers.get("content-length") === "0")) {
    headers.set("content-length", String(launchFilm.size));
  }

  return new Response(request.method === "HEAD" ? null : upstream.body, {
    status: upstream.status,
    statusText: upstream.statusText,
    headers,
  });
}

export const Route = createFileRoute("/Smart-City-STATTA-3min.mp4")({
  server: {
    handlers: {
      GET: ({ request }) => serveLaunchFilm(request),
      HEAD: ({ request }) => serveLaunchFilm(request),
    },
  },
});