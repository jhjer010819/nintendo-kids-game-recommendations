/**
 * Nintendo-for-kids match scoring.
 *
 * 1. Hard filters drop titles the family cannot or should not play
 *    (hardware, violence ceiling, age, reading).
 * 2. Soft scoring adds weighted credit per question. A mismatch earns 0,
 *    so matchPct spreads out instead of clustering near 90%.
 *    Questions that cannot tell survivors apart for this family
 *    (violence after the ceiling, hardware other than Switch 2, no character
 *    preference) add nothing to score or max, so they don't inflate matchPct.
 * 3. Up to MAX_RESULTS titles at or above MIN_MATCH_PCT, best first.
 *    Two or more picked play styles share the slots (balanceStyles), and each
 *    picked character appears at least once (guaranteeCharacters).
 */

export const READING_RANK = { none: 0, basic: 1, fluent: 2, parent: 2 };
export const CONTROL_RANK = { beginner: 0, average: 1, skilled: 2 };
export const CONTROL_GAME = { 쉬움: 0, 보통: 1, 어려움: 2 };
export const VIOLENCE_RANK = { strict: 0, cartoon: 1, action: 2 };
export const SESSION_RANK = { short_match: 0, stage: 1, open_ended: 2 };

export const MIN_MATCH_PCT = 40;
export const MAX_RESULTS = 5;
export const MAX_REASONS = 3;

/** A title one year above the child's age band stays, with a caution. */
export const AGE_GRACE_YEARS = 1;

export const WEIGHTS = {
  age: 18,
  reading: 12,
  control: 12,
  frustration: 10,
  session: 8,
  coop: 10,
  hardware: 6,
  character: 10,
  playStyle: 16,
};

/** Reason codes, in the order they are shown when a card has too many. */
export const REASON_ORDER = [
  "선호 캐릭터",
  "플레이 스타일 일치",
  "실패해도 바로 이어짐",
  "끝맺음 맞음",
  "함께 하기 맞음",
  "스위치 2 전용",
  "연령 적합",
  "조작 난이도 적합",
  "부모가 읽어 주면 진행",
  "읽기 수준 OK",
  "허용한 연출보다 순한 편",
];

const AGE_BANDS = {
  "3-4": [3, 4],
  "5-7": [5, 7],
  "8-10": [8, 10],
  "11+": [11, 99],
};

export function ageRange(ageKey) {
  return AGE_BANDS[ageKey] ?? [5, 10];
}

function asList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  if (value) return [value];
  return [];
}

/** Built for Switch 2: an exclusive, or flagged with switch_2_native. */
export function isSwitch2Native(game) {
  if (game.switch_2_native != null) return Boolean(game.switch_2_native);
  return game.switch_1_supported === false && game.switch_2_supported !== false;
}

/** The game's minimum age is above the child's age band. */
export function isAboveAgeBand(game, answers) {
  const [, hi] = ageRange(answers.age);
  return (game.min_age ?? 0) > hi;
}

export function matchGames(games, answers) {
  const scored = [];
  const readingOnly = [];

  for (const game of games) {
    const filter = hardFilter(game, answers);
    // Reading is checked last, so "reading" means every safety filter passed.
    if (!filter.ok && filter.reason !== "reading") continue;

    const { score, max, reasons, tiebreak } = softScore(game, answers);
    const matchPct = max > 0 ? Math.min(100, Math.round((score / max) * 100)) : 0;
    const entry = { game, matchPct, score, max, tiebreak, reasons: pickReasons(reasons) };
    if (!filter.ok) readingOnly.push(entry);
    else if (matchPct >= MIN_MATCH_PCT) scored.push(entry);
    else readingOnly.push(entry);
  }

  scored.sort(byRank);
  const results = balanceStyles(scored.slice(0, MAX_RESULTS), scored.slice(MAX_RESULTS), answers);
  return guaranteeCharacters(results, readingOnly.concat(scored.filter((e) => !results.includes(e))), answers);
}

function byRank(a, b) {
  return (
    b.matchPct - a.matchPct ||
    b.score / b.max - a.score / a.max ||
    b.tiebreak - a.tiebreak
  );
}

/**
 * Two or more picked play styles mean "some of each", so each one gets up to
 * two of the five slots (one each for three or more picks). A missing style
 * swaps in its best title from below the top five, still above the cutoff,
 * for the lowest result another style can spare.
 */
function balanceStyles(results, spare, answers) {
  const keys = asList(answers.play_style);
  if (keys.length < 2) return results;

  const target = keys.length === 2 ? 2 : 1;
  const count = (key) => results.filter((r) => styleHit(key, r.game)).length;

  for (const key of [...keys].sort((x, y) => count(x) - count(y))) {
    while (count(key) < target) {
      const pick = spare.find((entry) => styleHit(key, entry.game) && !results.includes(entry));
      if (!pick) break;
      let swapped = false;
      for (let i = results.length - 1; i >= 0; i -= 1) {
        const row = results[i];
        if (styleHit(key, row.game)) continue;
        const needed = keys.some((k) => k !== key && styleHit(k, row.game) && count(k) <= target);
        if (needed) continue;
        results[i] = pick;
        swapped = true;
        break;
      }
      if (!swapped) break;
    }
  }
  return results.sort(byRank);
}

/**
 * A character the parent picked shows up at least once, even below the
 * match cutoff or above the child's reading level (the card then says a
 * parent should read along). Safety filters (hardware, violence, age) still
 * apply. The pinned title replaces the lowest result that is not the only
 * hit for another picked character.
 */
function guaranteeCharacters(results, spare, answers) {
  const keys = characterPrefs(answers.characters);
  if (!keys.length) return results;

  const hits = (entry, key) => characterHit(key, (entry.game.characters || []).map((c) => String(c).toLowerCase()));
  const pool = [...spare].sort(byRank);

  for (const key of keys) {
    if (results.some((r) => hits(r, key))) continue;
    const pick = pool.find((entry) => hits(entry, key) && !results.includes(entry));
    if (!pick) continue;

    const pinned = { ...pick, pinned: true };
    if (results.length < MAX_RESULTS) {
      results.push(pinned);
      continue;
    }
    for (let i = results.length - 1; i >= 0; i -= 1) {
      const covers = keys.filter((k) => k !== key && hits(results[i], k));
      const sole = covers.some((k) => results.filter((r) => hits(r, k)).length === 1);
      if (results[i].pinned || sole) continue;
      results[i] = pinned;
      break;
    }
  }
  return results;
}

export function hardFilter(game, a) {
  if (a.hardware === "lite") {
    if (game.requires_motion || game.lite_ok === false) return { ok: false, reason: "lite" };
  }
  // Switch 1 cannot run Switch 2 exclusives.
  if (a.hardware === "switch1") {
    if (game.switch_1_supported === false) return { ok: false, reason: "switch1" };
  }
  if (a.hardware === "switch2") {
    // Switch 2 plays its own titles and backward-compatible Switch 1 titles.
    const onSwitch2 = game.switch_2_supported !== false;
    const onSwitch1 = game.switch_1_supported !== false;
    if (!onSwitch2 && !onSwitch1) return { ok: false, reason: "switch2" };
  }

  const userV = VIOLENCE_RANK[a.violence] ?? 1;
  const gameV = VIOLENCE_RANK[game.mom_control?.violence_level] ?? 1;
  if (gameV > userV) return { ok: false, reason: "violence" };

  const [, hi] = ageRange(a.age);
  if ((game.min_age ?? 0) > hi + AGE_GRACE_YEARS) return { ok: false, reason: "age" };

  // "글자 몰라요" (0) drops a game two steps above (Animal Crossing is 2).
  // "부모가 읽어줘요" ranks as fluent so an adult reading aloud keeps those games.
  const userR = READING_RANK[a.reading] ?? 1;
  if ((game.reading_level ?? 0) - userR >= 2) return { ok: false, reason: "reading" };

  return { ok: true };
}

export function softScore(game, a) {
  let score = 0;
  let max = 0;
  let tiebreak = 0;
  const reasons = [];
  const add = (weight, fraction) => {
    max += weight;
    score += weight * fraction;
  };

  // Age: full credit when the whole band is old enough; partial when only
  // the older end is; a little when the title is inside the grace year;
  // reduced when the title is aimed at children younger than the band.
  const [lo, hi] = ageRange(a.age);
  const minAge = game.min_age ?? 0;
  const maxAge = game.max_age ?? 99;
  if (minAge <= lo && maxAge >= lo) {
    // A title made for much younger children is allowed but fits less well
    // (a 4+ party game for an 11-year-old), even when its max age is open.
    const gap = lo - minAge;
    const aimed = gap >= 5 ? 0.75 : gap >= 3 ? 0.9 : 1;
    const fraction = (maxAge >= Math.min(hi, lo + 2) ? 1 : 0.7) * aimed;
    add(WEIGHTS.age, fraction);
    if (fraction >= 0.9) reasons.push("연령 적합");
  } else if (minAge <= lo) {
    add(WEIGHTS.age, 0.4); // made for younger children
  } else if (minAge <= hi) {
    // Old enough for part of the band: the closer to the band's start, the
    // more credit. "11+" is treated as 11-13, so a 12+ rated title fits well.
    const span = Math.min(hi, lo + 2) - lo + 1;
    add(WEIGHTS.age, Math.max(0.6, 1 - 0.4 * ((minAge - lo) / span)));
  } else {
    add(WEIGHTS.age, 0.15);
  }

  const userR = READING_RANK[a.reading] ?? 1;
  const need = game.reading_level ?? 0;
  if (userR >= need) {
    add(WEIGHTS.reading, 1);
    if (a.reading === "parent" && need > 0) reasons.push("부모가 읽어 주면 진행");
    else reasons.push("읽기 수준 OK");
  } else {
    add(WEIGHTS.reading, need - userR === 1 ? 0.3 : 0);
  }

  const userC = CONTROL_RANK[a.control] ?? 1;
  const gameC = CONTROL_GAME[game.control_difficulty] ?? 1;
  if (userC >= gameC) {
    // A child who handles free 3D cameras gets a little less from one-button games.
    add(WEIGHTS.control, userC - gameC === 2 ? 0.85 : 1);
    reasons.push("조작 난이도 적합");
  } else {
    add(WEIGHTS.control, gameC - userC === 1 ? 0.3 : 0);
  }

  // easy_quit needs frustration_friendly. persistent keeps full credit for
  // friendly games and only prefers harder ones as a tiebreak.
  if (a.frustration === "easy_quit") {
    add(WEIGHTS.frustration, game.frustration_friendly ? 1 : 0);
    if (game.frustration_friendly) reasons.push("실패해도 바로 이어짐");
  } else if (a.frustration === "normal") {
    add(WEIGHTS.frustration, game.frustration_friendly ? 1 : 0.6);
  } else if (a.frustration === "persistent") {
    add(WEIGHTS.frustration, 1);
    if (!game.frustration_friendly) tiebreak += 1;
  }
  // Among equal scores, well-known titles first, instead of catalog order.
  if (game.popular) tiebreak += 0.5;

  // Violence is a hard ceiling, so it adds no points. Mention it only when
  // the game is gentler than what the parent allowed.
  const userV = VIOLENCE_RANK[a.violence] ?? 1;
  const gameV = VIOLENCE_RANK[game.mom_control?.violence_level] ?? 1;
  if (gameV < userV) reasons.push("허용한 연출보다 순한 편");

  // Session length: shorter than chosen is fine (easy to stop).
  // save_style is display text only.
  const userS = SESSION_RANK[a.session_shape];
  const gameS = SESSION_RANK[game.session_shape];
  if (userS != null && gameS != null) {
    if (gameS <= userS) {
      add(WEIGHTS.session, 1);
      reasons.push("끝맺음 맞음");
    } else {
      add(WEIGHTS.session, gameS === userS + 1 ? 0.3 : 0);
    }
  }

  const pickedCoop = asList(a.coop_mode);
  if (pickedCoop.length) {
    const coopTypes = game.mom_control?.coop_types || [];
    const hits = pickedCoop.filter((mode) => coopTypes.includes(mode)).length;
    if (hits === pickedCoop.length) {
      add(WEIGHTS.coop, 1);
      reasons.push("함께 하기 맞음");
    } else if (hits > 0) {
      add(WEIGHTS.coop, hits / pickedCoop.length);
    } else if (pickedCoop.includes("helper") && coopTypes.includes("party")) {
      add(WEIGHTS.coop, 0.5); // a parent can join as a second player
    } else {
      add(WEIGHTS.coop, 0);
    }
  }

  // Only Switch 2 owners have a choice to rank: titles built for Switch 2 first.
  if (a.hardware === "switch2") {
    const native = isSwitch2Native(game);
    add(WEIGHTS.hardware, native ? 1 : 0.5);
    if (native) reasons.push("스위치 2 전용");
  }

  // "없음" or nothing picked is no preference: the question is left out.
  const chars = characterPrefs(a.characters);
  if (chars.length) {
    const gameChars = (game.characters || []).map((c) => String(c).toLowerCase());
    const hit = chars.some((c) => characterHit(c, gameChars));
    add(WEIGHTS.character, hit ? 1 : 0);
    if (hit) reasons.push("선호 캐릭터");
  }

  const pickedStyles = asList(a.play_style);
  if (pickedStyles.length) {
    const hits = pickedStyles.filter((style) => styleHit(style, game)).length;
    if (hits > 0) {
      // Any picked style is a full match: two picks mean "either", so a game
      // tagged with both does not crowd out the ones that do one of them well.
      add(WEIGHTS.playStyle, 1);
      reasons.push("플레이 스타일 일치");
    } else {
      add(WEIGHTS.playStyle, 0);
    }
  }

  return { score, max, reasons, tiebreak };
}

function pickReasons(reasons) {
  const rank = (r) => {
    const i = REASON_ORDER.indexOf(r);
    return i < 0 ? REASON_ORDER.length : i;
  };
  return [...new Set(reasons)].sort((x, y) => rank(x) - rank(y)).slice(0, MAX_REASONS);
}

const NO_CHARACTER_PREF = new Set(["none", "없음"]);

function characterPrefs(value) {
  return asList(value)
    .map((item) => String(item).trim().toLowerCase())
    .filter((item) => item && !NO_CHARACTER_PREF.has(item));
}

/**
 * Character choices in the wizard. Each key matches any of its names in a
 * game's `characters`. Small franchises are grouped so a pick changes results.
 */
export const CHARACTER_GROUPS = {
  mario: { label: "마리오", names: ["마리오", "요시", "루이지", "피치", "키노피오", "mario", "yoshi"], hint: "마리오·요시·피치가 나오는 게임을 더 봐요." },
  kirby: { label: "커비", names: ["커비", "kirby"], hint: "동그란 커비가 나오는 게임을 더 봐요." },
  pokemon: { label: "포켓몬", names: ["포켓몬", "피카츄", "pokemon"], hint: "피카츄 등 포켓몬이 나오는 게임을 더 봐요." },
  cartoon: { label: "만화 친구들", names: ["뽀로로", "블루이", "퍼피 구조대", "짱구", "도라에몽"], hint: "뽀로로·블루이·퍼피 구조대처럼 만화 속 친구들이 나오는 게임을 더 봐요." },
  cartoon_school: { label: "만화 친구들", names: ["뽀로로", "블루이", "퍼피 구조대", "짱구", "도라에몽"], hint: "뽀로로·블루이·짱구·도라에몽처럼 만화 속 친구들이 나오는 게임을 더 봐요." },
  sanrio_disney: { label: "헬로키티·디즈니", names: ["헬로키티", "산리오", "디즈니", "미키"], hint: "헬로키티 같은 산리오 친구들이나 미키가 나오는 게임을 더 봐요." },
  sonic_lego: { label: "소닉·레고", names: ["소닉", "레고"], hint: "소닉이나 레고로 만든 세계가 나오는 게임을 더 봐요." },
  lego_minecraft: { label: "레고·마인크래프트", names: ["레고", "마인크래프트"], hint: "블록으로 만드는 레고·마인크래프트 게임을 더 봐요." },
  sonic: { label: "소닉", names: ["소닉"], hint: "빠르게 달리는 소닉이 나오는 게임을 더 봐요." },
  zelda: { label: "젤다", names: ["젤다", "링크"], hint: "링크와 젤다 공주가 나오는 탐험 게임을 더 봐요." },
  animal: { label: "동물의 숲", names: ["동물주민", "animal"], hint: "너굴과 동물 주민들이 있는 섬 생활 게임을 꼭 넣어요." },
};

/** Six characters per age band, chosen from where the catalog has titles. */
export const CHARACTER_SETS = {
  "3-4": ["mario", "kirby", "pokemon", "cartoon", "sanrio_disney", "animal"],
  "5-7": ["mario", "kirby", "pokemon", "cartoon_school", "sonic_lego", "animal"],
  "8-10": ["mario", "pokemon", "kirby", "lego_minecraft", "sonic", "animal"],
  "11+": ["mario", "pokemon", "zelda", "lego_minecraft", "sonic", "animal"],
};

/**
 * Play-style choices in the wizard. Each key matches any of its tags in a
 * game's `play_styles`, so close tastes share one chip (꾸미기 + 만들기).
 */
export const STYLE_GROUPS = {
  adventure: { label: "모험·탐험", short: "모험", tags: ["adventure"], hint: "앞으로 나아가며 새 곳을 탐험하는 게임을 더 봐요." },
  puzzle: { label: "퍼즐·두뇌", short: "퍼즐", tags: ["puzzle"], hint: "길을 찾고 수수께끼를 푸는 게임을 더 봐요." },
  sports: { label: "대결·파티", short: "대결·파티", tags: ["sports"], hint: "스포츠나 미니게임으로 짧게 겨루는 게임을 더 봐요." },
  racing: { label: "레이싱", short: "레이싱", tags: ["racing"], hint: "카트나 탈것을 타고 달리는 게임을 더 봐요." },
  decorating: { label: "만들기·꾸미기", short: "만들기·꾸미기", tags: ["decorating", "creative"], hint: "집·섬을 꾸미거나 블록으로 만드는 게임을 더 봐요." },
  body: { label: "몸으로·리듬", short: "몸으로·리듬", tags: ["body", "music"], hint: "춤추고 북 치고 몸을 움직이는 게임을 더 봐요." },
};

export function styleHit(styleKey, game) {
  const tags = STYLE_GROUPS[styleKey]?.tags || [styleKey];
  return (game.play_styles || []).some((tag) => tags.includes(tag));
}

export function characterOptionsFor(ageKey) {
  return CHARACTER_SETS[ageKey] || CHARACTER_SETS["5-7"];
}

function characterHit(userKey, gameChars) {
  const group = CHARACTER_GROUPS[userKey];
  if (group) {
    const names = group.names.map((x) => x.toLowerCase());
    return gameChars.some((gc) => names.some((name) => gc.includes(name)));
  }
  // A free-text name (not a wizard key) matches loosely.
  return gameChars.some((gc) => gc.includes(userKey) || userKey.includes(gc));
}

/**
 * 엄마 안심 지수: five things about the game itself that a parent watches,
 * each 안심 (safe) / 보통 (ok) / 주의 (watch). It does not depend on the
 * answers and does not change the ranking; it is shown on the card.
 */
export const SAFETY_ITEMS = [
  {
    key: "violence",
    label: "싸움 연출",
    level: (g) => ({ strict: "safe", cartoon: "ok", action: "watch" })[g.mom_control?.violence_level] || "ok",
    text: {
      safe: ["싸움 없음", "싸우거나 때리는 장면이 없어요."],
      ok: ["만화풍 싸움", "피가 나지 않는 만화 같은 싸움이 있어요. 밟기, 몬스터 배틀 정도예요."],
      watch: ["칼·무기", "칼이나 무기로 싸우는 장면이 있어요."],
    },
  },
  {
    key: "stop",
    label: "끊기 쉬움",
    level: (g) => ({ short_match: "safe", stage: "ok", open_ended: "watch" })[g.session_shape] || "ok",
    text: {
      safe: ["한 판이 짧아요", "몇 분이면 한 판이 끝나서 약속한 시간에 끄기 쉬워요."],
      ok: ["스테이지 단위", "한 스테이지씩 끝나서 그 사이에 끊으면 돼요."],
      watch: ["계속 이어져요", "끝이 따로 없어서 끌 시간을 미리 정해 두는 게 좋아요."],
    },
  },
  {
    key: "frustration",
    label: "실패 스트레스",
    level: (g) => (g.frustration_friendly ? "safe" : g.control_difficulty === "어려움" ? "watch" : "ok"),
    text: {
      safe: ["실패 부담 적음", "실패해도 바로 다시 이어져서 속상할 일이 적어요."],
      ok: ["가끔 막혀요", "막히는 구간이 있어요. 옆에서 한 번씩 도와주면 좋아요."],
      watch: ["막히면 반복", "어려운 구간을 여러 번 다시 해야 해서 쉽게 속상할 수 있어요."],
    },
  },
  {
    key: "spend",
    label: "돈 쓸 일",
    level: (g) => ({ none: "safe", dlc: "ok", ongoing: "watch" })[g.mom_control?.spend] || "safe",
    text: {
      safe: ["추가 결제 없음", "게임을 사면 더 낼 돈이 없어요."],
      ok: ["유료 확장 있음", "한 번 사는 유료 확장이 있어요. 없어도 충분히 놀 수 있어요."],
      watch: ["구독·게임 내 결제", "구독이나 게임 안 결제가 있어요. 결제 비밀번호를 걸어 두세요."],
    },
  },
  {
    key: "online",
    label: "온라인",
    level: (g) => ({ none: "safe", optional: "ok", core: "watch" })[g.mom_control?.online] || "safe",
    text: {
      safe: ["집에서만 놀아요", "온라인 없이 혼자나 가족끼리 놀아요."],
      ok: ["온라인 선택", "온라인으로 다른 사람과 할 수도 있어요. 자녀 보호 설정으로 막을 수 있어요."],
      watch: ["온라인 중심", "온라인에서 모르는 사람과 함께 노는 게 중심이에요."],
    },
  },
];

/**
 * With answers, a 주의 the parent already allowed in the wizard (칼·무기 OK,
 * or "끝없이 이어져도 괜찮아요") is shown as 보통: they chose it, so it is not
 * a surprise to flag.
 */
export function safetyIndex(game, answers) {
  const allowed = {
    violence: (VIOLENCE_RANK[answers?.violence] ?? 0) >= VIOLENCE_RANK.action,
    stop: (SESSION_RANK[answers?.session_shape] ?? 0) >= SESSION_RANK.open_ended,
  };
  const items = SAFETY_ITEMS.map((item) => {
    const raw = item.level(game);
    const chosen = raw === "watch" && allowed[item.key];
    const level = chosen ? "ok" : raw;
    const [short, base] = item.text[raw];
    const detail = chosen ? `${base} 고르신 조건 안이에요.` : base;
    return { key: item.key, label: item.label, level, raw, short, detail };
  });
  return {
    safe: items.filter((i) => i.level === "safe").length,
    watch: items.filter((i) => i.level === "watch").length,
    total: items.length,
    items,
  };
}
