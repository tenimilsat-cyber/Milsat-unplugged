// Netlify Function: the live room server for Milsat Unplugged.
// Served at /.netlify/functions/api. Room data is kept in Netlify Blobs,
// so it works across function instances with no extra database.
import { getStore } from "@netlify/blobs";
import { createGameServer, GameError } from "../../public/engine.mjs";

const headers = {
  "content-type": "application/json",
  "cache-control": "no-store",
};

function blobStore() {
  const s = getStore({ name: "milsat-unplugged", consistency: "strong" });
  return {
    get: key => s.get(key, { type: "json" }),
    set: (key, value) => s.setJSON(key, value),
    list: async prefix => (await s.list({ prefix })).blobs.map(b => b.key),
  };
}

export default async req => {
  if (req.method === "GET") {
    return new Response(JSON.stringify({ ok: true, service: "milsat-unplugged", now: Date.now() }), { headers });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Use POST." }), { status: 405, headers });
  }
  let body;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Request body must be JSON." }), { status: 400, headers });
  }
  try {
    const server = createGameServer(blobStore());
    const result = await server.handle(body);
    return new Response(JSON.stringify(result), { headers });
  } catch (err) {
    const status = err instanceof GameError ? err.status : 500;
    if (status === 500) console.error(err);
    const message = err instanceof GameError ? err.message : "The server hit a problem. Try again in a moment.";
    return new Response(JSON.stringify({ error: message }), { status, headers });
  }
};
