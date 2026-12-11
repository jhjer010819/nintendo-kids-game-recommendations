# 우리 아이 닌텐도 Guide

학부모가 아이 성향을 입력하면 닌텐도 스위치 타이틀을 추천하는 **정적** 웹사이트입니다.

## 온라인 (자동 배포)

푸시만 하면 GitHub Actions가 Vite로 빌드해 GitHub Pages에 올립니다.

- **Live:** <https://kidgame.mymallow.cloud/> (and <https://kidgame.mymallow.cloud/index.html>)
- **GitHub Pages (legacy path):** <https://jhjer010819.github.io/nintendo-kids-game-recommendations/> (custom domain preferred; build `base` is `/`)
- **Repo:** <https://github.com/jhjer010819/nintendo-kids-game-recommendations>

Pages → **Enforce HTTPS**를 켜 두면 `http://` 리다이렉트 이슈를 줄일 수 있습니다. `/`가 하얗게 보이면 강력 새로고침(캐시된 옛 HTML)을 하세요.

`main`에 푸시 → Actions → Deploy GitHub Pages → 약 1–2분 후 반영.

### 최초 1회 (Pages 소스)

GitHub 웹에서 아직 Pages가 안 켜져 있으면:

1. Repo → **Settings** → **Pages**
2. **Build and deployment** → **Source** = **GitHub Actions**

(권한 있으면 Actions 워크플로가 첫 배포를 끝낸 뒤 URL이 활성화됩니다.)

## 로컬에서 미리보기

```bash
git clone https://github.com/jhjer010819/nintendo-kids-game-recommendations.git
cd nintendo-kids-game-recommendations
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

브라우저에서 <http://127.0.0.1:5173> 접속.

> 모듈(`import`)과 `fetch(.../data/games.json)`을 쓰므로 **파일 직접 열기(file://)는 안 됩니다.**

빌드(로컬에서 Pages와 같은 `base` 경로로 확인):

```bash
npm run build
npm run preview -- --host 127.0.0.1 --port 5173
```

미리보기는 <http://127.0.0.1:5173/> 입니다.

## 페이지 구성

- `/` — Track A 히어로(맞춤 찾기 CTA) + 스크롤 아래 Track B(알고리즘·가이드 링크·푸터)
- `/about.html` `/contact.html` `/privacy.html` `/terms.html` — 소개·문의·개인정보·이용약관
- `/games/<slug>.html` — 부모용 심층 가이드 12편
- 서비스: **닌텐도 게임 추천** · 운영: 마이멜로(MyMallow) · 문의: contact@mymallow.cloud

예: <https://kidgame.mymallow.cloud/games/kirby-discovery.html>

## 파일 구성

```
.
  index.html                 # SPA 엔트리 (위저드)
  about.html / contact.html / privacy.html / terms.html
  games/*.html               # 심층 가이드 (Vite MPA)
  css/styles.css / css/seo-pages.css
  js/app.js / matching.js / site-paths.js
  public/data/games.json     # 편집 가능한 게임 카탈로그
  scripts/generate-static-pages.mjs
  vite.config.js             # base = / (custom domain kidgame.mymallow.cloud)
  public/CNAME               # kidgame.mymallow.cloud
  .github/workflows/deploy-pages.yml
```

## 게임 데이터 (`public/data/games.json`)

`games.json`은 직접 고치지 않고 생성합니다.

```bash
npm run pool         # 후보(scripts/game-pool/candidates.mjs)를 한국 닌텐도 카탈로그·eShop과 대조 → docs/game-pool/
npm run build:games  # pool.json + 게임별 값(scripts/game-pool/tags.mjs) → public/data/games.json
npm test
```

- 게임을 더하거나 빼려면 `candidates.mjs`에 후보를, `tags.mjs`에 값을 적습니다. 값 기준은 `docs/game-pool/RUBRIC.md`.
- 선정 기준과 전체 목록은 `docs/game-pool/README.md`.
- 기기 호환·국내 등급·한국어 지원·정가는 카탈로그에서 가져오므로 손으로 적지 않습니다.

| 필드 | 설명 |
|------|------|
| `id` / `title` / `store_title` | 영문 ID / 카드 표시 제목 / 한국 샵 등록 제목 |
| `min_age` / `max_age` | 권장 만 나이 (국내 12세 등급은 최소 12) |
| `reading_level` | `0` 거의 불필요 · `1` 기초 · `2` 대사 이해 필요 |
| `control_difficulty` | `"쉬움"` \| `"보통"` \| `"어려움"` |
| `frustration_friendly` | 실패해도 부담 적으면 `true` |
| `requires_motion` | 조이콘을 들고 움직여야만 하면 `true` |
| `switch_1_supported` / `switch_2_supported` / `lite_ok` | 기기 호환 |
| `switch_2_native` | 스위치 2 전용이거나 스위치 2 에디션이 있으면 `true` |
| `korean` | 한국어 지원 (`null`은 카탈로그에 표기 없음) |
| `rating` | 국내 심의 등급 |
| `popular` | 유명작(A) 여부. 점수가 같을 때 앞에 둠 |
| `characters` | 매칭용 캐릭터 이름 |
| `play_styles` | `adventure` · `puzzle` · `sports` · `racing` · `decorating` · `creative` · `body` · `music` (위저드 선택지 6개와의 대응은 `docs/game-pool/RUBRIC.md`) |
| `session_shape` | `short_match` 짧은 판 · `stage` 스테이지 · `open_ended` 자유 진행 |
| `mom_control.violence_level` | `strict` 싸움 없음 · `cartoon` 통통 튕김 · `action` 칼·무기 |
| `mom_control.coop_types` | `solo` · `helper` (부모가 2P로 도움) · `party` (3~4명 한 화면) |
| `mom_control.spend` | `none` 추가 결제 없음 · `dlc` 한 번 사는 유료 확장 · `ongoing` 구독·게임 내 결제 (`scripts/game-pool/safety.mjs`) |
| `mom_control.online` | `none` 집에서만 · `optional` 온라인 선택 · `core` 온라인 중심 (`scripts/game-pool/safety.mjs`) |
| `kind` | 결과 카드의 "어떤 게임인지" |
| `cautions` | 카드 주의 문구. `{ "text": "...", "when": { "control": ["beginner"] } }` |
| `guide_slug` | 부모 가이드 페이지가 있으면 그 slug |
| `price_krw` | 한국 eShop 정가 |
| `verify` | 아직 1차 출처로 확인하지 못한 값 (보수적으로 적어 둠) |

## 매칭 요약

1. **하드 필터**: Lite+모션, Switch 1에서 스위치 2 전용, 둘 다 미지원인 기기, 폭력 상한 초과, 권장 나이가 아이 연령대 상한보다 **2살 이상** 높음(1살 위까지는 남기고 주의 문구), 읽기 2단계 이상 부족 → 제외
2. **소프트 점수**: 연령·읽기·조작·좌절·끝맺음·협동·캐릭터·플레이스타일 가중치 합. **안 맞는 항목은 0점**이라 일치도가 고르게 퍼집니다.
   - 이 가족에게 게임 간 차이를 만들지 못하는 항목은 점수와 만점에서 모두 뺍니다: 폭력(상한만 걸고 점수 없음), 기기(스위치 2 보유자만 스위치 2용 타이틀에 작은 가산), 캐릭터 `없음`.
   - 연령: 연령대 하한부터 할 수 있으면 만점, 상한만 맞으면 일부, 유예 1년이면 조금. 더 어린 아이용 게임(최대 나이 < 하한)은 깎습니다.
   - 끝맺음: 고른 것보다 짧은 게임은 만점(끄기 쉬움), 한 단계 길면 일부, 두 단계 길면 0.
3. 읽기에서 `부모가 읽어줘요`는 유창(2)과 같이 보아, 동물의 숲 같은 대사 게임을 빼지 않습니다.
4. 좌절에서 `어려워도 계속 도전`은 실패에 관대한 게임을 깎지 않고, 같은 점수일 때만 어려운 게임을 앞에 둡니다.
5. 일치도 `%` = score / max × 100. **40% 미만은 버림**. 상위 **최대 5개**. 카드 이유는 아이 취향에 가까운 순서로 **최대 3개**. 일치도는 순위에만 쓰고 화면에는 보여주지 않습니다(상위 5개는 대부분 90% 이상이라 구분이 안 됨).
6. 놀이를 2개 이상 고르면 결과를 나눠 씁니다: 2개면 각 놀이 최소 2개, 3개 이상이면 최소 1개씩.

## 엄마 안심 지수

아이 답과 상관없이 게임 자체를 본 값이며 순위에는 쓰지 않습니다(`js/matching.js`의 `SAFETY_ITEMS`). 다섯 항목을 안심·보통·주의로 나눕니다. 보통은 좋은 게임에도 흔한 수준이라 감점으로 보이지 않게, 카드 오른쪽 위에는 **주의 개수만** 보여줍니다: 주의가 없으면 `엄마 안심`, 있으면 `주의할 점 N가지`. 카드 오른쪽 위 배지는 "엄마 안심 지수" 아래에 `아주 안심`(주의 0, 안심 4개 이상) · `안심`(주의 0) · `확인할 점 N가지`(주의 1개 이상)를 보여주고, 본문의 "엄마 안심 지수"는 다섯 항목을 아이콘과 두 줄 설명(예: "끝없이 이어져요", "추가 결제 없어요")으로 보여주며 주의 항목이 있으면 할 일 한 줄(예: "끌 시간을 미리 정해 주세요")을 붙입니다. 부모가 질문에서 이미 허용한 것(`칼·무기 OK`, 끝없이 이어지는 게임 선택)은 주의 대신 보통으로 보입니다. 카드의 "확인할 점"에는 주의 → 보통 순으로 나오고, 누르면 항목별 설명이 펼쳐집니다.

| 항목 | 안심 | 보통 | 주의 |
|---|---|---|---|
| 싸움 연출 | 싸움 없음 | 만화풍 싸움 | 칼·무기 |
| 끊기 쉬움 | 한 판이 짧음 | 스테이지 단위 | 계속 이어짐 |
| 실패 스트레스 | 실패해도 바로 이어짐 | 가끔 막힘 | 막히면 반복 (조작 어려움) |
| 돈 쓸 일 | 추가 결제 없음 | 유료 확장 있음 | 구독·게임 내 결제 |
| 온라인 | 집에서만 | 온라인 선택 | 온라인 중심 |
7. 저장 방식(`save_type` / `save_style`)은 점수에 쓰지 않습니다.

## 위저드 질문

1. 나이 / 글 읽기 / 조작 / 잘 안 풀릴 때
2. 싸움·폭력 연출 / 게임 끝맺음 / 같이 하기(복수) / 보유 기기
3. 캐릭터(복수, `없음`은 다른 캐릭터와 함께 고를 수 없고 빈 선택과 같은 중립 점수) / 좋아하는 놀이(복수, 6개: 모험·탐험, 퍼즐·두뇌, 대결·파티, 레이싱, 만들기·꾸미기, 몸으로·리듬)

### 캐릭터 선택지

1단계에서 고른 나이에 따라 6개 + `없음`이 바뀝니다(`js/matching.js`의 `CHARACTER_SETS`). 게임이 1~3개뿐인 캐릭터는 하나로 묶어 골랐을 때 결과가 실제로 달라지게 했습니다(`CHARACTER_GROUPS`). 나이를 바꾸면 새 목록에 없는 선택은 자동으로 해제됩니다.

**고른 캐릭터는 결과에 꼭 한 개 이상 나옵니다.** 점수로 5위 안에 못 들면, 다른 캐릭터를 대표하지 않는 가장 아래 결과와 바꿔 넣습니다. 이때는 적합도 40% 기준과 읽기 수준 필터를 넘어도 되고(글이 많으면 "부모가 읽어 주며 같이" 주의 문구가 먼저 붙음), 기기·폭력·나이 필터는 그대로 적용합니다.

| 나이 | 선택지 |
|---|---|
| 만 3~4세 | 마리오, 커비, 포켓몬, 만화 친구들(뽀로로·블루이·퍼피 구조대 등), 헬로키티·디즈니, 동물의 숲 |
| 만 5~7세 | 마리오, 커비, 포켓몬, 만화 친구들(짱구·도라에몽 포함), 소닉·레고, 동물의 숲 |
| 만 8~10세 | 마리오, 포켓몬, 커비, 레고·마인크래프트, 소닉, 동물의 숲 |
| 만 11세 이상 | 마리오, 포켓몬, 젤다, 레고·마인크래프트, 소닉, 동물의 숲 |
