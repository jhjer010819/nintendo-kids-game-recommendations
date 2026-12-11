/**
 * Scoring smoke checks for the wizard changes.
 * Run: npm test
 */
import { existsSync } from "node:fs";
import {
  matchGames,
  hardFilter,
  softScore,
  ageRange,
  CHARACTER_GROUPS,
  CHARACTER_SETS,
  MAX_RESULTS,
  STYLE_GROUPS,
  styleHit,
  safetyIndex,
  MAX_REASONS,
  MIN_MATCH_PCT,
} from "../js/matching.js";
import games from "../public/data/games.json" with { type: "json" };

const ANSWER_KEYS = new Set([
  "age", "reading", "control", "frustration", "violence",
  "session_shape", "coop_mode", "hardware", "characters", "play_style",
]);

let failed = 0;

function assert(cond, msg) {
  if (!cond) {
    failed += 1;
    console.error(`FAIL ${msg}`);
  } else {
    console.log(`ok   ${msg}`);
  }
}

function shell(overrides = {}) {
  const mom = {
    violence: "낮음",
    violence_level: "cartoon",
    save_type: "테스트 저장",
    save_style: "anytime",
    coop_support: "혼자",
    coop_types: ["solo"],
    ...(overrides.mom_control || {}),
  };
  return {
    id: "sample",
    title: "샘플",
    min_age: 6,
    max_age: 12,
    reading_level: 1,
    control_difficulty: "쉬움",
    frustration_friendly: true,
    requires_motion: false,
    switch_2_supported: true,
    switch_1_supported: true,
    lite_ok: true,
    characters: [],
    play_styles: ["adventure"],
    session_shape: "stage",
    ...overrides,
    mom_control: mom,
  };
}

const base = {
  age: "8-10",
  reading: "fluent",
  control: "skilled",
  frustration: "persistent",
  violence: "action",
  session_shape: "stage",
  coop_mode: ["solo"],
  hardware: "switch1",
  characters: [],
  play_style: ["adventure"],
};

function one(game, answers) {
  const rows = matchGames([game], answers);
  assert(rows.length === 1, `${game.id} stays in results`);
  return rows[0];
}

const shapes = new Set(["short_match", "stage", "open_ended"]);
for (const game of games) {
  assert(shapes.has(game.session_shape), `${game.id} session_shape`);
}

for (const id of ["nintendo_sports", "ring_fit"]) {
  const chars = (games.find((game) => game.id === id).characters || []).join(" ").toLowerCase();
  assert(!chars.includes("mario") && !chars.includes("마리오"), `${id} has no mario tag`);
}

assert(games.some((game) => (game.play_styles || []).includes("puzzle")), "puzzle style has a game");
assert(games.some((game) => (game.play_styles || []).includes("body")), "body style has a game");
assert(
  games.filter((game) => game.switch_1_supported === false && game.switch_2_supported === true).length >= 2,
  "at least two Switch 2 exclusives",
);

const friendly = one(shell({ id: "friendly", frustration_friendly: true }), base);
const tough = one(shell({ id: "tough", frustration_friendly: false }), base);
assert(friendly.matchPct === tough.matchPct, "persistent does not cut friendly games");
assert(
  matchGames([shell({ id: "friendly", frustration_friendly: true }), shell({ id: "tough", frustration_friendly: false })], base)[0].game.id === "tough",
  "persistent prefers harder games only as a tiebreak",
);

const quitFriendly = one(
  shell({ id: "quit-f", frustration_friendly: true }),
  { ...base, frustration: "easy_quit" },
);
const quitTough = one(
  shell({ id: "quit-t", frustration_friendly: false }),
  { ...base, frustration: "easy_quit" },
);
assert(Math.abs(quitFriendly.score - quitTough.score - 10) < 0.001, `easy_quit prefers friendly by ${quitFriendly.score - quitTough.score}`);

const anytime = one(shell({ id: "any", mom_control: { save_style: "anytime" } }), base);
const checkpoint = one(shell({ id: "check", mom_control: { save_style: "checkpoint" } }), base);
assert(Math.abs(anytime.score - checkpoint.score) < 0.001, "save_style does not change the score");

const shortPick = { ...base, session_shape: "short_match" };
const shortGame = one(shell({ id: "short", session_shape: "short_match" }), shortPick);
const openGame = one(shell({ id: "open", session_shape: "open_ended" }), shortPick);
assert(shortGame.score > openGame.score, "short sessions rank above open-ended when a short round is requested");

const openPick = { ...base, session_shape: "open_ended" };
const shortWhenOpen = one(shell({ id: "short-open", session_shape: "short_match" }), openPick);
const openWhenOpen = one(shell({ id: "open-open", session_shape: "open_ended" }), openPick);
assert(openWhenOpen.score >= shortWhenOpen.score, "open-ended choice still accepts shorter games");
assert(openWhenOpen.score - shortWhenOpen.score < 2, "shorter games are not treated as harder to quit");

const exclusives = games.filter((game) => game.switch_1_supported === false);
const wide = {
  ...base,
  age: "11+",
  violence: "action",
  session_shape: "open_ended",
  coop_mode: ["solo", "helper", "party"],
  play_style: ["adventure", "sports", "puzzle", "body"],
  characters: ["mario"],
};
assert(matchGames(exclusives, { ...wide, hardware: "switch1" }).length === 0, "Switch 1 hides Switch 2 exclusives");
assert(
  exclusives.every((game) => hardFilter(game, { ...wide, hardware: "switch2" }).ok),
  "Switch 2 keeps its exclusives",
);

const neither = shell({
  id: "neither",
  switch_1_supported: false,
  switch_2_supported: false,
  lite_ok: false,
});
assert(matchGames([neither], { ...base, hardware: "switch2" }).length === 0, "Switch 2 drops titles that support neither");

const ring = games.filter((game) => game.id === "ring_fit");
const ringAnswers = { ...base, violence: "strict", session_shape: "stage", play_style: ["body"] };
assert(matchGames(ring, { ...ringAnswers, hardware: "switch1" }).length === 1, "Ring Fit stays on Switch 1");
assert(matchGames(ring, { ...ringAnswers, hardware: "switch2" }).length === 1, "Switch 2 still allows Switch 1 titles");
assert(matchGames(ring, { ...ringAnswers, hardware: "lite" }).length === 0, "Lite still drops motion titles");

const crossing = games.filter((game) => game.id === "animal_crossing");
const readAnswers = {
  ...base,
  violence: "strict",
  session_shape: "open_ended",
  characters: ["animal"],
  play_style: ["decorating"],
  coop_mode: ["solo"],
};
assert(matchGames(crossing, { ...readAnswers, characters: [], reading: "none" }).length === 0, "글자 몰라요 drops Animal Crossing");
assert(matchGames(crossing, { ...readAnswers, reading: "parent" }).length === 1, "부모가 읽어줘요 keeps Animal Crossing");

const zelda = games.filter((game) => game.id === "zelda_echoes");
assert(matchGames(zelda, { ...base, violence: "strict", session_shape: "open_ended" }).length === 0, "strict violence drops Zelda");
assert(matchGames(zelda, { ...base, violence: "cartoon", session_shape: "open_ended" }).length === 0, "cartoon violence drops Zelda");
assert(matchGames(zelda, { ...base, violence: "action", session_shape: "open_ended", play_style: ["puzzle"] }).length === 1, "weapon-ok keeps Zelda");

const reasons = matchGames(games, wide).flatMap((row) => row.reasons);
assert(!reasons.includes("폭력 수준 안전"), "generic violence-safe reason is not emitted");

const noChar = { ...base, characters: [] };
const noneChar = { ...base, characters: ["none"] };
const noneLabel = { ...base, characters: ["없음"] };
const catalogEmpty = matchGames(games, noChar);
const catalogNone = matchGames(games, noneChar);
const catalogNoneLabel = matchGames(games, noneLabel);
assert(
  catalogEmpty.map((row) => `${row.game.id}:${row.score}`).join()
    === catalogNone.map((row) => `${row.game.id}:${row.score}`).join(),
  "none ranks and scores like an empty character list",
);
assert(
  catalogEmpty.map((row) => `${row.game.id}:${row.score}`).join()
    === catalogNoneLabel.map((row) => `${row.game.id}:${row.score}`).join(),
  "없음 label ranks and scores like an empty character list",
);
assert(!catalogNone.some((row) => row.reasons.includes("선호 캐릭터")), "none is not a character hit");

const marioGame = shell({ id: "mario-like", characters: ["마리오", "mario"] });
const plainGame = shell({ id: "plain", characters: ["없음"] });
const neutralMario = one(marioGame, noChar);
const noneMario = one(marioGame, noneChar);
const pickedMario = one(marioGame, { ...base, characters: ["mario"] });
const missedPlain = one(plainGame, { ...base, characters: ["mario"] });
const noneOnTagged = one(plainGame, noneChar);
assert(Math.abs(neutralMario.score - noneMario.score) < 0.001, "none does not change a matching franchise score");
assert(pickedMario.score > neutralMario.score, "a chosen franchise still outranks no preference");
assert(noneOnTagged.matchPct > missedPlain.matchPct, "none stays neutral instead of missing a fake character");
assert(!noneOnTagged.reasons.includes("선호 캐릭터"), "a game tagged 없음 is not treated as a match");
const mixed = one(marioGame, { ...base, characters: ["none", "mario"] });
assert(Math.abs(mixed.score - pickedMario.score) < 0.001, "none is ignored when a franchise is also chosen");

// --- Scoring scale -------------------------------------------------------
const ages = ["3-4", "5-7", "8-10", "11+"];
const hw = ["switch1", "switch2", "lite"];
let overflow = 0;
let tooManyReasons = 0;
for (const age of ages) {
  for (const hardware of hw) {
    for (const frustration of ["easy_quit", "normal", "persistent"]) {
      const answers = { ...base, age, hardware, frustration, reading: "parent", characters: ["mario"] };
      for (const game of games) {
        const { score, max } = softScore(game, answers);
        if (score > max + 1e-9) overflow += 1;
      }
      for (const row of matchGames(games, answers)) {
        if (row.reasons.length > MAX_REASONS) tooManyReasons += 1;
        if (row.matchPct < MIN_MATCH_PCT) tooManyReasons += 1;
      }
    }
  }
}
assert(overflow === 0, "score never exceeds max");
assert(tooManyReasons === 0, `cards keep at most ${MAX_REASONS} reasons and pass the cutoff`);

const miss = one(
  shell({ id: "miss", control_difficulty: "어려움", play_styles: ["sports"], session_shape: "open_ended" }),
  { ...base, control: "beginner", session_shape: "short_match", play_style: ["adventure"], characters: [] },
);
const fit = one(shell({ id: "fit", session_shape: "short_match" }), {
  ...base, control: "beginner", session_shape: "short_match", play_style: ["adventure"], characters: [],
});
assert(fit.matchPct - miss.matchPct >= 30, `mismatches earn no free credit (${fit.matchPct} vs ${miss.matchPct})`);

// --- Violence ceiling ----------------------------------------------------
const gentle = one(shell({ id: "gentle", mom_control: { violence_level: "strict" } }), base);
const edgy = one(shell({ id: "edgy", mom_control: { violence_level: "action" } }), base);
assert(gentle.matchPct === edgy.matchPct, "gentler games are not marked down when action is allowed");

// --- Age -----------------------------------------------------------------
const toddler = { ...base, age: "3-4", reading: "parent", control: "beginner" };
const sixUp = shell({ id: "six-up", min_age: 6 });
const fiveUp = shell({ id: "five-up", min_age: 5 });
const fourUp = shell({ id: "four-up", min_age: 4 });
const threeUp = shell({ id: "three-up", min_age: 3, max_age: 8 });
assert(matchGames([sixUp], toddler).length === 0, "3-4 drops titles for 6+");
assert(matchGames([fiveUp], toddler).length === 1, "3-4 keeps a 5+ title inside the grace year");
const rank = matchGames([fiveUp, fourUp, threeUp], toddler).map((row) => row.game.id);
assert(rank.join() === "three-up,four-up,five-up", `younger titles rank first for 3-4 (${rank.join()})`);
assert(softScore(threeUp, toddler).reasons.includes("연령 적합"), "a 3+ title is age-fit for 3-4");
assert(!softScore(fourUp, toddler).reasons.includes("연령 적합"), "a 4+ title is not called age-fit for a 3-year-old");
const older = { ...base, age: "11+" };
const kidsOnly = shell({ id: "kids-only", min_age: 4, max_age: 9 });
const teen = shell({ id: "teen", min_age: 8, max_age: 14 });
assert(one(teen, older).matchPct > one(kidsOnly, older).matchPct, "11+ ranks titles made for younger children lower");

// --- Switch 2 ------------------------------------------------------------
const native = shell({ id: "native", switch_1_supported: false });
const compat = shell({ id: "compat" });
const edition = shell({ id: "edition", switch_2_native: true });
const onSwitch2 = { ...base, hardware: "switch2" };
assert(one(native, onSwitch2).matchPct > one(compat, onSwitch2).matchPct, "Switch 2 ranks its own titles first");
assert(one(edition, onSwitch2).matchPct === one(native, onSwitch2).matchPct, "switch_2_native marks a Switch 2 Edition");
assert(one(native, onSwitch2).matchPct - one(compat, onSwitch2).matchPct <= 5, "the Switch 2 boost is a nudge, not an override");
assert(one(compat, base).matchPct === one(compat, { ...base, hardware: "lite" }).matchPct, "Switch 1 and Lite owners get no hardware points");
const sports = shell({ id: "sports-native", switch_1_supported: false, play_styles: ["sports"] });
const puzzle = shell({ id: "puzzle-compat", play_styles: ["puzzle"] });
assert(
  matchGames([sports, puzzle], { ...onSwitch2, play_style: ["puzzle"] })[0].game.id === "puzzle-compat",
  "a picked play style outranks the Switch 2 boost",
);

// --- Character choices by age -------------------------------------------
const pickedChar = (game, key) => softScore(game, { ...base, characters: [key] }).reasons.includes("선호 캐릭터");
for (const [age, keys] of Object.entries(CHARACTER_SETS)) {
  assert(keys.length === 6, `${age} offers six characters`);
  const [lo, hi] = ageRange(age);
  for (const key of keys) {
    assert(Boolean(CHARACTER_GROUPS[key]?.label && CHARACTER_GROUPS[key]?.hint), `${key} has a label and hint`);
    const fits = games.filter((game) => game.min_age <= hi + 1 && game.max_age >= lo && pickedChar(game, key));
    assert(fits.length >= (key === "animal" ? 1 : 2), `${age} ${key} has ${fits.length} titles for that age`);
  }
}
const byId = (id) => games.find((game) => game.id === id);
assert(pickedChar(byId("pororo_sports_day"), "cartoon"), "만화 친구들 picks Pororo");
assert(pickedChar(byId("shinchan_coal_town"), "cartoon_school"), "만화 친구들 (5-7) picks 짱구");
assert(pickedChar(byId("zelda_echoes"), "zelda"), "젤다 picks Echoes of Wisdom");
assert(pickedChar(byId("minecraft"), "lego_minecraft") && pickedChar(byId("lego_worlds"), "lego_minecraft"), "레고·마인크래프트 picks both");
assert(pickedChar(byId("animal_crossing"), "animal"), "동물의 숲 picks Animal Crossing");

// A picked character always shows up, even below the cutoff or reading level.
for (const age of Object.keys(CHARACTER_SETS)) {
  for (const reading of ["none", "fluent"]) {
    for (const play_style of [["sports"], ["puzzle"], ["adventure"]]) {
      const answers = { ...base, age, reading, violence: "strict", session_shape: "short_match", coop_mode: ["party"], play_style, characters: ["animal", "mario"] };
      const rows = matchGames(games, answers);
      assert(rows.some((row) => row.game.id === "animal_crossing"), `동물의 숲 shows for ${age} ${reading} ${play_style}`);
      const marioFits = games.some((game) => hardFilter(game, answers).ok && pickedChar(game, "mario"));
      assert(!marioFits || rows.some((row) => pickedChar(row.game, "mario")), `마리오 still shows next to 동물의 숲 (${age} ${reading} ${play_style})`);
      assert(rows.length <= MAX_RESULTS, "pinning keeps the result cap");
    }
  }
}
const lite = { ...base, hardware: "lite", violence: "strict", characters: ["animal"] };
assert(!matchGames([{ ...byId("animal_crossing"), lite_ok: false }], lite).length, "pinning never bypasses hardware filters");
assert(!pickedChar(byId("sonic_superstars"), "mario"), "마리오 does not pick Sonic");
assert(!pickedChar(byId("lego_worlds"), "sonic"), "소닉 does not pick LEGO");

// --- Play-style choices ----------------------------------------------------
assert(Object.keys(STYLE_GROUPS).length === 6, "six play-style choices");
for (const [key, group] of Object.entries(STYLE_GROUPS)) {
  assert(Boolean(group.label && group.short && group.hint), `${key} has label, short and hint`);
  for (const age of Object.keys(CHARACTER_SETS)) {
    const [lo, hi] = ageRange(age);
    const fits = games.filter((game) => game.min_age <= hi + 1 && game.max_age >= lo && styleHit(key, game));
    assert(fits.length >= 3, `${age} ${key} has ${fits.length} titles for that age`);
  }
}
assert(styleHit("decorating", byId("townscaper")) && styleHit("decorating", byId("minecraft")), "만들기·꾸미기 covers creative titles");
assert(styleHit("body", byId("taiko_wonderful_festival")), "몸으로·리듬 covers music titles");
assert(styleHit("racing", byId("mario_kart8")) && !styleHit("racing", byId("mario_party_jamboree")), "레이싱 picks karts only");
{
  const picks = { ...base, age: "8-10", violence: "cartoon", session_shape: "short_match", characters: [], play_style: ["racing"] };
  assert(styleHit("racing", matchGames(games, picks)[0].game), "a picked style leads the results");
}

// Two picked styles share the five slots instead of favouring games tagged with both.
for (const age of ["5-7", "8-10", "11+"]) {
  for (const violence of ["strict", "cartoon"]) {
    const picks = { ...base, age, violence, session_shape: "open_ended", characters: [], play_style: ["adventure", "decorating"] };
    const rows = matchGames(games, picks);
    const adv = rows.filter((row) => styleHit("adventure", row.game)).length;
    const make = rows.filter((row) => styleHit("decorating", row.game)).length;
    const onlyOne = rows.filter((row) => styleHit("adventure", row.game) !== styleHit("decorating", row.game)).length;
    assert(adv >= 2 && make >= 2, `${age} ${violence} 모험+만들기 shows both (${adv}/${make})`);
    assert(onlyOne >= 2, `${age} ${violence} 모험+만들기 is not all dual-tagged games`);
  }
}

// --- 엄마 안심 지수 ---------------------------------------------------------
for (const game of games) {
  assert(["none", "dlc", "ongoing"].includes(game.mom_control.spend), `${game.id} has a spend value`);
  assert(["none", "optional", "core"].includes(game.mom_control.online), `${game.id} has an online value`);
  const index = safetyIndex(game);
  assert(index.watch === index.items.filter((i) => i.level === "watch").length, `${game.id} counts 주의 items`);
  assert(index.total === 5 && index.safe >= 0 && index.safe <= 5 && index.items.every((i) => i.short && i.detail), `${game.id} safety index is complete`);
}
assert(safetyIndex(byId("fall_guys")).items.find((i) => i.key === "online").level === "watch", "Fall Guys is online-first");
assert(safetyIndex(byId("just_dance_2024")).items.find((i) => i.key === "spend").level === "watch", "Just Dance has a subscription");
assert(safetyIndex(byId("snipperclips")).items.find((i) => i.key === "spend").level === "safe", "Snipperclips has nothing more to buy");
{
  const za = byId("pokemon_legends_za");
  const stopFor = (session_shape) => safetyIndex(za, { session_shape }).items.find((i) => i.key === "stop").level;
  assert(stopFor("short_match") === "watch" && stopFor("open_ended") === "ok", "a long game the parent chose is not flagged 주의");
  const totk = byId("zelda_totk");
  const fightFor = (violence) => safetyIndex(totk, { violence }).items.find((i) => i.key === "violence").level;
  assert(fightFor("action") === "ok" && fightFor(undefined) === "watch", "weapons the parent allowed are not flagged 주의");
}
{
  const counts = new Set(games.map((game) => safetyIndex(game).safe));
  assert(counts.size >= 4, "the safety index tells games apart");
}

// --- Catalog fields ------------------------------------------------------
for (const game of games) {
  assert(typeof game.kind === "string" && game.kind.trim().length > 0, `${game.id} has kind copy`);
  assert(Array.isArray(game.cautions), `${game.id} has a cautions list`);
  for (const caution of game.cautions || []) {
    const keys = Object.keys(caution.when || {});
    assert(Boolean(caution.text) && keys.every((key) => ANSWER_KEYS.has(key)), `${game.id} caution uses known answer keys`);
  }
  if (game.guide_slug) {
    assert(existsSync(new URL(`../games/${game.guide_slug}.html`, import.meta.url)), `${game.id} guide_slug has a page`);
  }
}

if (failed) {
  console.error(`${failed} failed`);
  process.exit(1);
}
console.log("smoke matching passed");
