#!/usr/bin/env node
/**
 * Checks every candidate against the Korean Nintendo catalog and eShop,
 * then writes docs/game-pool/pool.json and docs/game-pool/README.md.
 *
 * Sources (public, no login):
 *   - nintendo.com/kr search API: Korean title, hardware, GRAC rating, languages
 *   - api.ec.nintendo.com price API (country=KR): sale status and price
 *
 * Run: node scripts/game-pool/build-pool.mjs [--catalog cached.json]
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CANDIDATES } from "./candidates.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const outDir = join(root, "docs", "game-pool");
const ALLOWED_RATINGS = new Set(["전체 이용가", "12세이용가"]);

async function loadCatalog() {
  const i = process.argv.indexOf("--catalog");
  if (i > 0) return JSON.parse(readFileSync(process.argv[i + 1], "utf8")).items;
  // Every title's hardware field contains "Nintendo", so this returns the whole catalog.
  const url = "https://www.nintendo.com/kr/api/search?k=Nintendo&directory=software&size=10000";
  const res = await fetch(url);
  if (!res.ok) throw new Error(`catalog ${res.status}`);
  return (await res.json()).items;
}

async function loadPrices(ids) {
  const out = {};
  for (let k = 0; k < ids.length; k += 50) {
    const chunk = ids.slice(k, k + 50);
    const res = await fetch(`https://api.ec.nintendo.com/v1/price?country=KR&lang=ko&ids=${chunk.join(",")}`);
    if (!res.ok) throw new Error(`price ${res.status}`);
    for (const p of (await res.json()).prices || []) {
      out[String(p.title_id)] = { status: p.sales_status, price: Number(p.regular_price?.raw_value) || null };
    }
  }
  return out;
}

const norm = (s) => String(s).replace(/\s+/g, " ").trim();
const rating = (r) => String(r || "").split("（")[0].trim();
const hw = (h) => ({ "Nintendo Switch": "switch1", "Nintendo Switch 2": "switch2", "Nintendo Switch 2 Edition": "switch2_edition" })[h] || h;
const validId = (id) => /^\d{14}$/.test(id || "");

const catalog = await loadCatalog();
const byTitle = new Map();
for (const item of catalog) {
  const key = norm(item.title);
  if (!byTitle.has(key)) byTitle.set(key, []);
  byTitle.get(key).push(item);
}

const resolved = CANDIDATES.map((c) => {
  const entries = [c.title, ...(c.merge || [])].flatMap((t) => byTitle.get(norm(t)) || []);
  const unique = [...new Map(entries.map((e) => [`${e.nsuid}|${e.hardwareCategory}`, e])).values()];
  return { c, entries: unique };
});

const ids = [...new Set(resolved.flatMap((r) => r.entries.map((e) => e.nsuid)).filter(validId))];
const prices = await loadPrices(ids);

const pool = resolved.map(({ c, entries }) => {
  const base = entries.find((e) => norm(e.title) === norm(c.title) && e.hardwareCategory === "Nintendo Switch")
    || entries.find((e) => norm(e.title) === norm(c.title))
    || null;
  const platforms = [...new Set(entries.map((e) => hw(e.hardwareCategory)))];
  const statuses = entries.map((e) => (validId(e.nsuid) ? prices[e.nsuid]?.status : null)).filter(Boolean);
  const onSale = statuses.includes("onsale");
  const ratings = [...new Set(entries.map((e) => rating(e.rating)).filter((r) => !r.startsWith("적용")))];
  const langs = base?.supportedLanguages;
  const korean = Array.isArray(langs) && langs.length ? langs.includes("Korean") : null;
  const issues = [];
  if (!base) issues.push("카탈로그에 없음");
  if (base && !ratings.some((r) => ALLOWED_RATINGS.has(r))) issues.push(`등급 ${ratings.join("/") || "없음"}`);
  // Some first-party entries list no eShop ID (e.g. a two-version bundle page).
  // Accept them when released and the official page lists a package or download version.
  const released = (base?.releaseDate || "9999") <= new Date().toISOString();
  const listed = (base?.category || []).some((x) => x === "패키지 버전" || x === "다운로드 버전");
  const officialOnly = base && !statuses.length && released && listed;
  if (base && !onSale && !officialOnly) issues.push(statuses.length ? `판매 상태 ${statuses.join("/")}` : "eShop 판매 확인 안 됨");
  const price = entries.map((e) => prices[e.nsuid]).find((p) => p?.status === "onsale")?.price ?? null;
  return {
    tier: c.tier,
    group: c.group,
    title: c.title,
    publisher: base?.publisher || "",
    release: (base?.releaseDate || "").slice(0, 10),
    rating: ratings.join("/"),
    korean,
    platforms,
    switch1: platforms.includes("switch1"),
    switch2_native: platforms.includes("switch2_edition") || (platforms.includes("switch2") && !platforms.includes("switch1")),
    on_sale: onSale || Boolean(officialOnly),
    price_krw: price,
    nsuids: entries.map((e) => e.nsuid).filter(validId),
    note: [c.note, officialOnly ? "eShop ID 미표기: 공식 페이지 판매 표기로 확인" : ""].filter(Boolean).join(" · "),
    pass: issues.length === 0,
    issues,
  };
});

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "pool.json"), JSON.stringify({ generated: new Date().toISOString().slice(0, 10), catalog_size: catalog.length, pool }, null, 2) + "\n");

// ---- README -----------------------------------------------------------
const pass = pool.filter((p) => p.pass);
const count = (f) => pool.filter(f).length;
const yn = (v) => (v === true ? "O" : v === false ? "X" : "?");
const plat = (p) => (p.switch1 ? (p.switch2_native ? "S1 + S2판" : "S1") : "S2 전용");
const won = (n) => (n ? `${Math.round(n / 100) * 100}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : "-");
const table = (rows) => [
  "| 그룹 | 제목 | 등급 | 한국어 | 기기 | 정가(원) | 메모 |",
  "|---|---|---|---|---|---|---|",
  ...rows.map((p) => `| ${p.group} | ${p.title.replace(/\|/g, "/")} | ${p.rating.replace("이용가", "").trim()} | ${yn(p.korean)} | ${plat(p)} | ${won(p.price_krw)} | ${[p.note, ...p.issues.map((x) => `⚠ ${x}`)].filter(Boolean).join(" · ").replace(/\|/g, "/")} |`),
].join("\n");

const md = `# 게임 풀 후보 (2단계)

\`node scripts/game-pool/build-pool.mjs\`로 생성. 기준일 ${new Date().toISOString().slice(0, 10)}, 한국 닌텐도 카탈로그 ${catalog.length}개 대조.

## 선정 기준

1. **한국 샵에서 지금 살 수 있음** — 한국 eShop 판매 상태가 \`onsale\`인 것만 통과. eShop ID가 안 붙은 닌텐도 공식 페이지(포켓몬 스칼렛·바이올렛 등)는 출시됐고 패키지·다운로드 판매가 표기돼 있으면 통과
2. **국내 심의 전체이용가 또는 12세이용가**
3. **한국어 미지원도 포함** — 표의 한국어 칸으로 표시만 하고, 추천 로직의 글 읽기 판단에 씀
4. **순서**: A(유명작)로 먼저 채우고, B(빈칸 채우기: 유아·싸움 없음·퍼즐·몸으로 놀기·짧은 판)로 보충
5. **판 정리**: Switch 2 Edition처럼 같은 게임의 업그레이드는 한 항목으로 합침(기기 칸 \`S1 + S2판\`). 후속작·리메이크처럼 내용이 다르면 따로

## 요약

| | 후보 | 통과 |
|---|---|---|
| A 유명작 | ${count((p) => p.tier === "A")} | ${count((p) => p.tier === "A" && p.pass)} |
| B 빈칸 채우기 | ${count((p) => p.tier === "B")} | ${count((p) => p.tier === "B" && p.pass)} |
| **통과 합계** | ${pool.length} | **${pass.length}** |

한국어 미지원(또는 미표기): ${pass.filter((p) => p.korean !== true).map((p) => p.title).join(", ") || "없음"}

## 기준에 걸린 후보

${pool.filter((p) => !p.pass).length ? table(pool.filter((p) => !p.pass)) : "없음"}

## A · 유명작

${table(pool.filter((p) => p.tier === "A" && p.pass))}

## B · 빈칸 채우기

${table(pool.filter((p) => p.tier === "B" && p.pass))}

## 한국 샵에 없어서 뺀 유명작

오버쿡드 2 단품(합본 All You Can Eat로 대체), 레고 스타워즈 스카이워커 사가, 크래시·스파이로, 레이맨, 핫휠, 파티 애니멀즈, 디즈니 드림라이트 밸리, A Short Hike, 스밋코구라시.
국내 등급 15세라 뺀 것: 스타듀 밸리, 어몽 어스, 셀레스테.

## 검토 후 뺀 것

- 온라인 전용·과금: 포트나이트, 테트리스 99, 디즈니 스피드스톰, Drag x Drive (폴 가이즈는 인지도 때문에 주의 문구를 붙여 포함)
- 12세 전투·긴장감: 호그와트 레거시, 메트로이드 드레드, 디즈니 에픽 미키 리브러시드
- 너무 어려움: 컵헤드
- 별도 장비 필요: 마리오 카트 라이브 홈 서킷
- 평가가 엇갈리고 어려움: 토이 스토리 레트로 라운드업
- 마리오 계열 25개는 유지. 데이터를 채운 뒤 시뮬레이션으로 쏠림을 보고 다시 판단
`;
writeFileSync(join(outDir, "README.md"), md);
console.log(`candidates ${pool.length}, pass ${pass.length} (A ${count((p) => p.tier === "A" && p.pass)}, B ${count((p) => p.tier === "B" && p.pass)})`);
for (const p of pool.filter((x) => !x.pass)) console.log("  FAIL", p.tier, p.title, p.issues.join("; "));
