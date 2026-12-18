// Milsat Unplugged game engine.
// Shared by the Netlify Function (real rooms) and the in-browser preview mode.
// Pure logic: give it a store with get(key), set(key, value), list(prefix).

export const SHOWDOWN_SECONDS = 20;
export const MAX_PLAYERS = 80;

export const SHOWDOWN = [
  { q: "How many states does Nigeria have?", o: ["35", "36", "37", "38"], a: 1 },
  { q: "What does GIS stand for?", o: ["Global Imaging Satellite", "Geographic Information System", "Grid Index Survey", "Geo Intelligence Service"], a: 1 },
  { q: "Which line sits at 0\u00b0 latitude?", o: ["Prime Meridian", "Tropic of Cancer", "The Equator", "International Date Line"], a: 2 },
  { q: "Africa's largest country by land area is...", o: ["DR Congo", "Algeria", "Sudan", "Nigeria"], a: 1 },
  { q: "On a 1:50,000 map, 1 cm on paper equals...", o: ["50 m", "500 m", "5 km", "50 km"], a: 1 },
  { q: "The Niger and Benue rivers meet at...", o: ["Onitsha", "Makurdi", "Lokoja", "Jebba"], a: 2 },
  { q: "What does GPS stand for?", o: ["Global Positioning System", "Geo Plotting Service", "Ground Point Survey", "General Position Signal"], a: 0 },
  { q: "Africa's highest mountain is...", o: ["Mount Kenya", "Kilimanjaro", "Mount Cameroon", "Ras Dashen"], a: 1 },
  { q: "Which country is NOT a regular in the Jollof wars?", o: ["Ghana", "Senegal", "Kenya", "Nigeria"], a: 2 },
  { q: "How many degrees of longitude go round the Earth?", o: ["180", "270", "360", "400"], a: 2 },
  { q: "Lagos sits on the coast of which ocean?", o: ["Indian", "Atlantic", "Pacific", "Southern"], a: 1 },
  { q: "Which of these is a map projection?", o: ["Mercator", "Mandela", "Meridian", "Mosaic"], a: 0 },
];

export const ESTIMATE = [
  { q: "How many local government areas does Nigeria have?", unit: "LGAs", a: 774 },
  { q: "How many countries are in Africa (UN members)?", unit: "countries", a: 54 },
  { q: "Straight-line distance from Lagos to Abuja?", unit: "km", a: 535 },
  { q: "Height of Mount Kilimanjaro?", unit: "metres", a: 5895 },
  { q: "Length of the River Niger?", unit: "km", a: 4180 },
  { q: "Earth's circumference at the Equator?", unit: "km", a: 40075 },
];

export const EMOJI = [
  { e: "\u{1F35A}\u{1F525}\u{1F345}", hint: "Party essential", a: "Jollof rice", k: ["jollof"] },
  { e: "\u{1F697}\u{1F697}\u{1F697}\u23F0\u{1F62E}\u200D\u{1F4A8}", hint: "Lagos daily", a: "Lagos traffic / Go-slow", k: ["traffic", "goslow", "go slow", "holdup", "hold up"] },
  { e: "\u{1F6F0}\uFE0F\u{1F4F8}\u{1F5FA}\uFE0F", hint: "Seen from above", a: "Satellite imagery", k: ["satellite"] },
  { e: "\u{1F4A1}\u274C\u{1F50C}", hint: "Generator time", a: "NEPA took light", k: ["nepa", "light", "power", "blackout", "outage"] },
  { e: "\u{1F9ED}\u{1F6B6}\u{1F3FE}\u200D\u2640\uFE0F\u{1F4CB}", hint: "What our agents do", a: "Field data collection", k: ["field", "data collection", "datacollection", "survey"] },
  { e: "\u{1F981}\u{1F451}", hint: "Classic film", a: "The Lion King", k: ["lion king", "lionking"] },
  { e: "\u{1F384}\u{1F381}\u{1F389}", hint: "This season", a: "Christmas party", k: ["christmas", "xmas", "festive", "holiday"] },
  { e: "\u{1F4CD}\u{1F4CD}\u{1F4CD}\u27A1\uFE0F\u{1F5FA}\uFE0F", hint: "Points become...", a: "Mapping", k: ["map"] },
];

export const THISTHAT = [
  { a: "Jollof rice", b: "Fried rice" },
  { a: "Suya", b: "Shawarma" },
  { a: "Early bird", b: "Night owl" },
  { a: "Beach day", b: "Mountain hike" },
  { a: "Voice note", b: "Text message" },
  { a: "Office day", b: "Remote day" },
  { a: "Afrobeats", b: "Amapiano" },
  { a: "Window seat", b: "Aisle seat" },
];

export const BINGO_POOL = [
  "A coffee mug", "A plant", "A phone charger", "A notebook", "A map or globe", "Sticky notes",
  "Headphones", "A water bottle", "A snack", "Something blue", "A calculator", "A set of keys",
  "A stapler", "A pen with no cap", "A pair of glasses", "Something with a logo", "A power bank",
  "A sunrise or sunset", "A shoe", "Something round", "A handwritten note", "An umbrella",
];

export const ACTIVITIES = [
  { id: "showdown", name: "Showdown", kind: "game", blurb: "Live quiz on maps, Naija and the world. Right and fast wins.", rounds: SHOWDOWN.length },
  { id: "estimate", name: "Ground Truth", kind: "game", blurb: "No options, just your best number. Closest guess takes it.", rounds: ESTIMATE.length },
  { id: "emoji", name: "Emoji Decode", kind: "game", blurb: "Read the emojis, type the phrase. First correct gets a bonus.", rounds: EMOJI.length },
  { id: "bingo", name: "Desk Bingo", kind: "game", blurb: "Snap the objects on your card. Lines score big.", rounds: 1 },
  { id: "thisthat", name: "This or That", kind: "connect", blurb: "Quick picks. See where the team lands.", rounds: THISTHAT.length },
  { id: "shoutouts", name: "Shoutouts", kind: "connect", blurb: "Thank a teammate for something they did this year.", rounds: 1 },
];

const SCORED = new Set(["showdown", "estimate", "emoji"]);
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export class GameError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

export function randomId(n = 12) {
  const c = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < n; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}

function randomCode() {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return s;
}

function cleanName(name) {
  const n = String(name || "").replace(/\s+/g, " ").trim().slice(0, 24);
  if (!n) throw new GameError(400, "Please enter a display name.");
  return n;
}

function cleanCode(code) {
  return String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
}

function norm(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
}

export function emojiCorrect(idx, value) {
  const item = EMOJI[idx];
  if (!item) return false;
  const v = norm(value);
  const vs = v.replace(/ /g, "");
  if (!v) return false;
  return item.k.some(k => v.includes(norm(k)) || vs.includes(norm(k).replace(/ /g, "")));
}

// Deterministic shuffle so a player's bingo card never changes.
function seeded(seedStr) {
  let h = 2166136261;
  for (const ch of seedStr) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}

export function bingoCard(playerId) {
  const r = seeded(playerId);
  const pool = BINGO_POOL.slice();
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 16);
}

const LINES = [
  [0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11], [12, 13, 14, 15],
  [0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15],
  [0, 5, 10, 15], [3, 6, 9, 12],
];

function bingoLines(cells) {
  const done = [];
  for (const line of LINES) {
    if (line.every(i => cells[i])) done.push({ line, at: Math.max(...line.map(i => cells[i])) });
  }
  return done;
}

export function computeScores(room, players) {
  const scores = {};
  for (const p of players) scores[p.id] = { total: 0, parts: {} };
  const add = (id, part, pts) => {
    if (!scores[id] || !pts) return;
    scores[id].total += pts;
    scores[id].parts[part] = (scores[id].parts[part] || 0) + pts;
  };
  const revealed = new Set(room.revealed || []);

  for (const key of revealed) {
    const [act, idxStr] = key.split(":");
    const idx = Number(idxStr);
    const started = (room.started || {})[key] || 0;
    if (act === "showdown") {
      const item = SHOWDOWN[idx];
      for (const p of players) {
        const ans = p.answers?.[key];
        if (!ans || ans.v !== item.a) continue;
        const elapsed = Math.max(0, ans.at - started);
        const speed = Math.max(0, 1 - elapsed / (SHOWDOWN_SECONDS * 1000));
        add(p.id, "Showdown", 100 + Math.round(50 * speed));
      }
    } else if (act === "estimate") {
      const ranking = estimateRanking(idx, key, players);
      ranking.forEach(r => add(r.id, "Ground Truth", r.points));
    } else if (act === "emoji") {
      const correct = players
        .filter(p => p.answers?.[key] && emojiCorrect(idx, p.answers[key].v))
        .sort((a, b) => a.answers[key].at - b.answers[key].at);
      correct.forEach((p, i) => add(p.id, "Emoji Decode", 100 + (i === 0 ? 25 : 0)));
    }
  }

  if (room.bingoOpen) {
    let first = null;
    for (const p of players) {
      const cells = p.bingo || {};
      const tiles = Object.keys(cells).length;
      const lines = bingoLines(cells);
      add(p.id, "Desk Bingo", tiles * 10 + lines.length * 40);
      if (lines.length) {
        const at = Math.min(...lines.map(l => l.at));
        if (!first || at < first.at) first = { id: p.id, at };
      }
    }
    if (first) add(first.id, "Desk Bingo", 50);
  }
  return scores;
}

function estimateRanking(idx, key, players) {
  const truth = ESTIMATE[idx].a;
  const pts = [100, 70, 50, 30, 20];
  const rows = players
    .filter(p => p.answers?.[key] && Number.isFinite(p.answers[key].v))
    .map(p => ({ id: p.id, name: p.name, value: p.answers[key].v, diff: Math.abs(p.answers[key].v - truth), at: p.answers[key].at }))
    .sort((a, b) => a.diff - b.diff || a.at - b.at);
  let rank = 0;
  rows.forEach((r, i) => {
    if (i > 0 && r.diff !== rows[i - 1].diff) rank = i;
    r.points = (pts[rank] || 0) + (r.diff === 0 ? 50 : 0);
  });
  return rows;
}

function currentKey(room) {
  return `${room.activity}:${room.idx}`;
}

function publicPlayer(p) {
  return { id: p.id, name: p.name };
}

export function buildSnapshot(room, players, meId, now) {
  const me = players.find(p => p.id === meId);
  const scores = computeScores(room, players);
  const roster = players
    .map(p => ({ id: p.id, name: p.name, score: scores[p.id]?.total || 0, parts: scores[p.id]?.parts || {}, host: p.id === room.hostId }))
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const key = currentKey(room);
  const act = room.activity;
  const answered = players.filter(p => p.answers?.[key] !== undefined).length;
  const myAns = me?.answers?.[key];
  const reveal = room.phase === "reveal";
  let view = null;

  if (act === "showdown") {
    const item = SHOWDOWN[room.idx];
    view = { q: item.q, o: item.o, seconds: SHOWDOWN_SECONDS, startedAt: room.started?.[key] || 0, answered, myAnswer: myAns ? myAns.v : null };
    if (reveal) {
      const counts = item.o.map((_, i) => players.filter(p => p.answers?.[key]?.v === i).length);
      const fastest = players
        .filter(p => p.answers?.[key]?.v === item.a)
        .sort((a, b) => a.answers[key].at - b.answers[key].at)
        .slice(0, 3).map(p => p.name);
      view.reveal = { a: item.a, counts, fastest };
    }
  } else if (act === "estimate") {
    const item = ESTIMATE[room.idx];
    view = { q: item.q, unit: item.unit, answered, myAnswer: myAns ? myAns.v : null };
    if (reveal) {
      const ranking = estimateRanking(room.idx, key, players).slice(0, 5).map(r => ({ name: r.name, value: r.value, diff: r.diff, points: r.points }));
      view.reveal = { a: item.a, ranking };
    }
  } else if (act === "emoji") {
    const item = EMOJI[room.idx];
    view = { e: item.e, hint: item.hint, answered, myAnswer: myAns ? myAns.v : null };
    if (reveal) {
      const correct = players
        .filter(p => p.answers?.[key] && emojiCorrect(room.idx, p.answers[key].v))
        .sort((a, b) => a.answers[key].at - b.answers[key].at)
        .map(p => p.name);
      view.reveal = { a: item.a, correct, mineCorrect: myAns ? emojiCorrect(room.idx, myAns.v) : false };
    }
  } else if (act === "thisthat") {
    const item = THISTHAT[room.idx];
    const ka = players.filter(p => p.votes?.[key] === "a").length;
    const kb = players.filter(p => p.votes?.[key] === "b").length;
    view = { a: item.a, b: item.b, myVote: me?.votes?.[key] || null, counts: { a: ka, b: kb } };
  } else if (act === "bingo") {
    const cells = me?.bingo || {};
    const board = bingoCard(meId);
    const lines = bingoLines(cells).map(l => l.line);
    const leaders = players
      .map(p => ({ name: p.name, tiles: Object.keys(p.bingo || {}).length, lines: bingoLines(p.bingo || {}).length }))
      .filter(x => x.tiles > 0)
      .sort((a, b) => b.lines - a.lines || b.tiles - a.tiles)
      .slice(0, 5);
    view = { board, cells: Object.keys(cells).map(Number), lines, leaders };
  }

  const hidden = new Set(room.hidden || []);
  const names = Object.fromEntries(players.map(p => [p.id, p.name]));
  const shoutouts = players
    .flatMap(p => (p.shout || []).map(s => ({ ...s, from: p.name, fromId: p.id, toName: names[s.to] || "the team" })))
    .filter(s => !hidden.has(s.id))
    .sort((a, b) => b.at - a.at)
    .slice(0, 60);

  return {
    now,
    code: room.code,
    hostId: room.hostId,
    me: me ? { id: me.id, name: me.name, isHost: me.id === room.hostId } : null,
    activity: act,
    idx: room.idx,
    phase: room.phase,
    total: ACTIVITIES.find(a => a.id === act)?.rounds || 0,
    played: room.played || [],
    view,
    roster,
    shoutouts,
  };
}

export function createGameServer(store, opts = {}) {
  const now = opts.now || (() => Date.now());
  const aggMaxAge = opts.aggMaxAge ?? 1200;

  const roomKey = c => `room/${c}`;
  const playerKey = (c, id) => `player/${c}/${id}`;
  const aggKey = c => `agg/${c}`;

  async function getRoom(code) {
    const room = await store.get(roomKey(code));
    if (!room) throw new GameError(404, "That room code was not found. Check the code with your host.");
    return room;
  }

  async function players(code, force, fresh) {
    let agg = force ? null : await store.get(aggKey(code));
    if (!agg || now() - agg.at > aggMaxAge) {
      const keys = await store.list(`player/${code}/`);
      const list = (await Promise.all(keys.map(k => store.get(k)))).filter(Boolean);
      agg = { at: now(), players: list };
      await store.set(aggKey(code), agg);
    }
    let list = agg.players;
    if (fresh) list = list.filter(p => p.id !== fresh.id).concat([fresh]);
    return list;
  }

  async function snapFor(room, meDoc, force) {
    const list = await players(room.code, force, meDoc);
    return buildSnapshot(room, list, meDoc.id, now());
  }

  async function getMe(code, id) {
    const me = id ? await store.get(playerKey(code, id)) : null;
    if (!me) throw new GameError(403, "You are not in this room yet. Join again with the room code.");
    return me;
  }

  async function create(body) {
    const name = cleanName(body.name);
    let code;
    for (let i = 0; i < 8; i++) {
      code = randomCode();
      if (!(await store.get(roomKey(code)))) break;
    }
    const id = randomId();
    const t = now();
    const room = { code, hostId: id, createdAt: t, activity: "lobby", idx: 0, phase: "idle", started: {}, revealed: [], hidden: [], played: [], bingoOpen: false };
    const me = { id, name, joinedAt: t, answers: {}, bingo: {}, votes: {}, shout: [] };
    await store.set(roomKey(code), room);
    await store.set(playerKey(code, id), me);
    return { playerId: id, snap: await snapFor(room, me, true) };
  }

  async function join(body) {
    const code = cleanCode(body.code);
    if (code.length < 4) throw new GameError(400, "Enter the six-character room code.");
    const name = cleanName(body.name);
    const room = await getRoom(code);
    let me = body.playerId ? await store.get(playerKey(code, body.playerId)) : null;
    if (me) {
      me.name = name;
    } else {
      const list = await players(code, true);
      if (list.length >= MAX_PLAYERS) throw new GameError(409, "This room is full.");
      me = { id: randomId(), name, joinedAt: now(), answers: {}, bingo: {}, votes: {}, shout: [] };
    }
    await store.set(playerKey(code, me.id), me);
    return { playerId: me.id, snap: await snapFor(room, me, true) };
  }

  async function state(body) {
    const code = cleanCode(body.code);
    const room = await getRoom(code);
    const me = await getMe(code, body.playerId);
    return { snap: await snapFor(room, me) };
  }

  async function host(body) {
    const code = cleanCode(body.code);
    const room = await getRoom(code);
    const me = await getMe(code, body.playerId);
    if (room.hostId !== me.id) throw new GameError(403, "Only the host can do that.");
    const a = body.action || {};
    const t = now();
    const start = () => { room.phase = "question"; room.started = room.started || {}; room.started[currentKey(room)] = t; };

    if (a.type === "open") {
      const def = ACTIVITIES.find(x => x.id === a.activity);
      if (a.activity === "lobby" || a.activity === "podium") {
        room.activity = a.activity; room.idx = 0; room.phase = "idle";
      } else if (def) {
        room.activity = def.id; room.idx = 0;
        if (!room.played.includes(def.id)) room.played.push(def.id);
        if (def.id === "bingo") { room.bingoOpen = true; room.phase = "live"; }
        else if (def.id === "shoutouts") { room.phase = "live"; }
        else start();
      } else throw new GameError(400, "Unknown activity.");
    } else if (a.type === "reveal") {
      if (SCORED.has(room.activity) && room.phase === "question") {
        room.phase = "reveal";
        const k = currentKey(room);
        if (!room.revealed.includes(k)) room.revealed.push(k);
      }
    } else if (a.type === "next") {
      const def = ACTIVITIES.find(x => x.id === room.activity);
      if (def && room.idx + 1 < def.rounds) { room.idx += 1; start(); }
      else { room.activity = "lobby"; room.idx = 0; room.phase = "idle"; }
    } else if (a.type === "hide") {
      if (a.id && !room.hidden.includes(a.id)) room.hidden.push(a.id);
    } else throw new GameError(400, "Unknown host action.");

    await store.set(roomKey(code), room);
    return { snap: await snapFor(room, me, true) };
  }

  async function act(body) {
    const code = cleanCode(body.code);
    const room = await getRoom(code);
    const me = await getMe(code, body.playerId);
    const a = body.action || {};
    const t = now();
    const key = currentKey(room);
    me.answers = me.answers || {}; me.bingo = me.bingo || {}; me.votes = me.votes || {}; me.shout = me.shout || [];

    if (a.type === "answer") {
      if (!SCORED.has(room.activity) || room.phase !== "question") throw new GameError(409, "Answers are closed for this round.");
      if (room.activity === "showdown") {
        const started = room.started?.[key] || 0;
        if (me.answers[key]) throw new GameError(409, "You already locked in an answer.");
        if (t > started + SHOWDOWN_SECONDS * 1000 + 1500) throw new GameError(409, "Time is up for this question.");
        const v = Number(a.value);
        if (!Number.isInteger(v) || v < 0 || v > 3) throw new GameError(400, "Pick one of the four options.");
        me.answers[key] = { v, at: t };
      } else if (room.activity === "estimate") {
        const v = Number(String(a.value).replace(/[, ]/g, ""));
        if (!Number.isFinite(v) || v < 0 || v > 1e9) throw new GameError(400, "Enter a number.");
        me.answers[key] = { v, at: t };
      } else if (room.activity === "emoji") {
        const v = String(a.value || "").trim().slice(0, 60);
        if (!v) throw new GameError(400, "Type your guess first.");
        me.answers[key] = { v, at: t };
      }
    } else if (a.type === "bingo") {
      if (!room.bingoOpen) throw new GameError(409, "Bingo has not started yet.");
      const i = Number(a.i);
      if (!Number.isInteger(i) || i < 0 || i > 15) throw new GameError(400, "Unknown tile.");
      if (a.on === false) delete me.bingo[i]; else me.bingo[i] = me.bingo[i] || t;
    } else if (a.type === "vote") {
      if (room.activity !== "thisthat") throw new GameError(409, "Voting is closed.");
      if (a.choice !== "a" && a.choice !== "b") throw new GameError(400, "Pick one side.");
      me.votes[key] = a.choice;
    } else if (a.type === "shout") {
      const msg = String(a.msg || "").replace(/\s+/g, " ").trim().slice(0, 160);
      if (msg.length < 3) throw new GameError(400, "Write a short message first.");
      if (me.shout.length >= 10) throw new GameError(409, "You have sent 10 shoutouts. That is generous!");
      me.shout.push({ id: randomId(8), to: String(a.to || ""), msg, at: t });
    } else throw new GameError(400, "Unknown action.");

    await store.set(playerKey(code, me.id), me);
    return { snap: await snapFor(room, me) };
  }

  async function handle(body) {
    switch (body?.op) {
      case "create": return create(body);
      case "join": return join(body);
      case "state": return state(body);
      case "host": return host(body);
      case "act": return act(body);
      case "ping": return { ok: true, now: now() };
      default: throw new GameError(400, "Unknown request.");
    }
  }

  return { handle };
}

// Simple in-memory store for preview mode and tests.
export function memoryStore() {
  const m = new Map();
  const clone = v => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
  return {
    async get(k) { return clone(m.get(k)); },
    async set(k, v) { m.set(k, clone(v)); },
    async list(prefix) { return [...m.keys()].filter(k => k.startsWith(prefix)); },
  };
}
