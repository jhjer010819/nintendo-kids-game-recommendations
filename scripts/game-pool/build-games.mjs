#!/usr/bin/env node
/**
 * Builds public/data/games.json from the checked pool (docs/game-pool/pool.json)
 * and the per-game values (scripts/game-pool/tags.mjs).
 *
 * Run after `npm run pool`: node scripts/game-pool/build-games.mjs
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TAGS } from "./tags.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const { pool } = JSON.parse(readFileSync(join(root, "docs", "game-pool", "pool.json"), "utf8"));

const SESSION = { S: "short_match", T: "stage", O: "open_ended" };
const errors = [];

const games = pool.filter((p) => p.pass).map((p) => {
  const t = TAGS[p.title];
  if (!t) {
    errors.push(`no tags for ${p.title}`);
    return null;
  }
  const game = {
    id: t.id,
    title: t.n,
    store_title: p.title,
    min_age: t.age[0],
    max_age: t.age[1],
    reading_level: t.r,
    control_difficulty: t.c,
    frustration_friendly: t.ff,
    requires_motion: t.mo,
    switch_1_supported: p.switch1,
    switch_2_supported: true,
    switch_2_native: p.switch2_native,
    lite_ok: t.lite ?? (p.switch1 && !t.mo),
    korean: p.korean,
    rating: p.rating,
    characters: t.ch,
    play_styles: t.st,
    session_shape: SESSION[t.se],
    mom_control: { violence_level: t.v, coop_types: t.co },
    kind: t.k,
    cautions: (t.ca || []).map((c) => (typeof c === "string" ? { text: c } : c)),
  };
  if (p.tier === "A") game.popular = true;
  if (t.guide) game.guide_slug = t.guide;
  if (p.price_krw) game.price_krw = p.price_krw;
  if (t.verify?.length) game.verify = t.verify;
  for (const [key, ok] of [
    ["session_shape", Boolean(game.session_shape)],
    ["violence_level", ["strict", "cartoon", "action"].includes(t.v)],
    ["control_difficulty", ["쉬움", "보통", "어려움"].includes(t.c)],
    ["reading_level", [0, 1, 2].includes(t.r)],
    ["coop_types", t.co.length > 0 && t.co.every((c) => ["solo", "helper", "party"].includes(c))],
    ["age", t.age[0] <= t.age[1]],
    ["rating 12", !p.rating.startsWith("12") || t.age[0] >= 12],
  ]) if (!ok) errors.push(`${t.id}: bad ${key}`);
  return game;
}).filter(Boolean);

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}

// 2-space JSON with arrays of primitives on one line, like the hand-written file.
function fmt(v, ind = "") {
  const next = ind + "  ";
  if (Array.isArray(v)) {
    if (v.every((x) => x === null || typeof x !== "object")) return "[" + v.map((x) => JSON.stringify(x)).join(", ") + "]";
    if (!v.length) return "[]";
    return "[\n" + v.map((x) => next + fmt(x, next)).join(",\n") + "\n" + ind + "]";
  }
  if (v && typeof v === "object") {
    const keys = Object.keys(v);
    if (!keys.length) return "{}";
    return "{\n" + keys.map((k) => next + JSON.stringify(k) + ": " + fmt(v[k], next)).join(",\n") + "\n" + ind + "}";
  }
  return JSON.stringify(v);
}
writeFileSync(join(root, "public", "data", "games.json"), fmt(games) + "\n");
console.log(`games.json: ${games.length} games`);
