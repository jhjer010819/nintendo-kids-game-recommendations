import {
  matchGames,
  isAboveAgeBand,
  characterOptionsFor,
  STYLE_GROUPS,
  styleHit,
  safetyIndex,
  CHARACTER_GROUPS,
  READING_RANK,
  SESSION_RANK,
} from "./matching.js";
import { withBase, GUIDE_LINKS } from "./site-paths.js";
import { loadCoupangFeed, decorateResults } from "./coupang.js";

const STEP_COUNT = 3;

const guideSlugs = new Set(GUIDE_LINKS.map((g) => g.slug));

const WIZARD = [
  {
    id: 1,
    kicker: "아이 정보",
    seconds: "약 30초",
    title: "우리 아이는 어떤가요?",
    desc: "평소 모습에 가장 가까운 걸 골라주세요. 고르면 어떤 기준으로 찾는지 바로 보여드려요.",
    nextReady: "다음 · 안심 조건 고르기 →",
    groups: [
      {
        id: "age",
        title: "나이",
        missing: "나이",
        options: [
          { value: "3-4", label: "만 3~4세", summary: "만 3~4세", hint: "글과 규칙이 거의 없는, 짧은 판으로 끝나는 게임 위주로 골라요." },
          { value: "5-7", label: "만 5~7세", summary: "만 5~7세", hint: "실패해도 금방 다시 시작되는 게임 위주로 골라요." },
          { value: "8-10", label: "만 8~10세", summary: "만 8~10세", hint: "규칙을 조금 따라가면 되는 게임 위주로 골라요." },
          { value: "11+", label: "만 11세 이상", summary: "만 11세 이상", hint: "스토리와 목표를 따라가는 게임까지 포함해 골라요." },
        ],
      },
      {
        id: "reading",
        title: "글 읽기",
        missing: "글 읽기",
        options: [
          { value: "none", label: "글자 몰라요", summary: "글자 모름", hint: "음성·그림만으로 진행되는 게임 위주로 골라요." },
          { value: "basic", label: "쉬운 단어 OK", summary: "쉬운 글", hint: "짧은 안내 문구 정도면 되는 게임 위주로 골라요." },
          { value: "fluent", label: "대사도 술술", summary: "대사도 OK", hint: "스토리 대사가 있는 게임까지 포함해 골라요." },
          { value: "parent", label: "부모가 읽어줘요", summary: "부모가 읽어줌", hint: "글은 부모가 읽어 주는 전제로, 대사가 있는 게임도 빼지 않아요." },
        ],
      },
      {
        id: "control",
        title: "컨트롤러 다루기",
        missing: "컨트롤러",
        help: "버튼만 누르는지, 캐릭터를 움직여 점프하는지, 화면 방향까지 직접 돌리는지 보면 돼요. 집에서 가장 자주 보이는 쪽에 가깝게 고르세요.",
        options: [
          { value: "beginner", label: "버튼 한두 개", summary: "버튼 위주", hint: "버튼 한두 개와 흔들기로 되는 게임 위주로 골라요." },
          { value: "average", label: "이동·점프", summary: "이동·점프", hint: "2D 위주에, 카메라가 알아서 따라오는 3D까지 골라요." },
          { value: "skilled", label: "3D 자유롭게", summary: "3D", hint: "화면을 직접 돌리고 버튼을 여러 개 쓰는 게임까지 포함해요." },
        ],
      },
      {
        id: "frustration",
        title: "잘 안 풀릴 때 우리 아이는?",
        missing: "졌을 때 반응",
        layout: "stack",
        options: [
          { value: "easy_quit", label: "속상해서 쉬고 싶어해요", summary: "실패에 민감", hint: "떨어져도 그 자리에서 바로 이어지는 게임 위주로 골라요." },
          { value: "normal", label: "다독이면 다시 해요", summary: "다독이면 다시", hint: "다독여 주면 다시 해보기 좋은 게임을 우선해요." },
          { value: "persistent", label: "어려워도 계속 도전해요", summary: "도전 좋아함", hint: "조금 어려운 구간이 있는 게임까지 포함해요." },
        ],
      },
    ],
  },
  {
    id: 2,
    kicker: "안심 조건",
    seconds: "약 40초",
    title: "어떤 선까지 괜찮을까요?",
    desc: "집에서 허용하는 선에 가장 가까운 걸 골라주세요. 고르면 어떤 게임을 빼는지 바로 보여드려요.",
    nextReady: "다음 · 취향 고르기 →",
    groups: [
      {
        id: "violence",
        title: "싸움·폭력 연출",
        missing: "싸움 연출",
        layout: "stack",
        help: "게임 속에서 캐릭터끼리 부딪히거나 싸우는 장면을 어디까지 괜찮게 보시나요?",
        options: [
          { value: "strict", label: "없는 게 좋아요", summary: "싸움 연출 없음", hint: "경쟁·생활·꾸미기처럼 싸우는 장면이 없는 게임만 남겨요." },
          { value: "cartoon", label: "통통 튕기는 정도 OK", summary: "가벼운 연출", hint: "밟거나 부딪히면 통 튀어나가는 정도까지 포함해요 (마리오·커비)." },
          { value: "action", label: "칼·무기 싸움도 OK", summary: "전투 연출 OK", hint: "검이나 무기로 적을 물리치는 장면까지 포함해요 (피 표현 없음)." },
        ],
      },
      {
        id: "session_shape",
        title: "게임 끝맺음",
        missing: "끝맺음",
        layout: "stack",
        help: "정한 시간에 끄기 쉬운 게임을 원하시면 짧은 판을 골라주세요.",
        options: [
          { value: "short_match", label: "짧게 한 판씩", summary: "짧은 판", hint: "5~10분이면 한 판이 끝나는 게임을 우선해요 (카트·파티·스포츠)." },
          { value: "stage", label: "스테이지 단위 OK", summary: "스테이지 단위", hint: "한 스테이지 끝날 때 멈추기 좋은 게임까지 (마리오 원더·커비)." },
          { value: "open_ended", label: "길게 이어져도 괜찮아요", summary: "자유 진행", hint: "끝이 정해지지 않은 생활·탐험 게임까지 포함해요 (동물의 숲·포켓몬)." },
        ],
      },
      {
        id: "coop_mode",
        title: "같이 하기",
        missing: "같이 하기",
        multi: true,
        help: "혼자도 하고 가끔 같이 한다면, 해당하는 것을 모두 고르세요.",
        options: [
          { value: "solo", label: "혼자도 해요", summary: "혼자도", hint: "아이 혼자 끝까지 할 수 있는 게임을 포함해요." },
          { value: "helper", label: "부모가 도와요", summary: "부모 도움", hint: "부모가 옆에서 조작을 나눠 가질 수 있는 게임을 포함해요." },
          { value: "party", label: "다 같이 해요", summary: "다 같이", hint: "한 화면에서 가족이 같이 하는 게임을 포함해요." },
        ],
      },
      {
        id: "hardware",
        title: "보유 기기",
        missing: "기기",
        help: "Lite는 휴대만 되는 기종이에요. TV에 꽂거나 본체를 흔들어야 하는 게임은 추천에서 빠져요.",
        options: [
          { value: "switch1", label: "Switch", summary: "Switch", hint: "지금 가진 스위치에서 되는 게임만 남겨요. 스위치 2 전용은 빠져요." },
          { value: "switch2", label: "Switch 2", summary: "Switch 2", hint: "스위치 2 게임을 우선하고, 이전 기종 게임도 함께 봐요." },
          { value: "lite", label: "Lite", summary: "Lite", hint: "휴대 전용이라 모션이나 TV가 필수인 게임은 빼요." },
        ],
      },
    ],
  },
  {
    id: 3,
    kicker: "취향",
    seconds: "약 20초",
    title: "어떤 놀이를 좋아하나요?",
    desc: "평소 마음에 드는 쪽에 가장 가까운 걸 골라주세요. 고르면 그 취향에 점수를 더 줘요.",
    nextReady: "결과 보기 →",
    groups: [
      {
        id: "characters",
        title: "좋아하는 캐릭터",
        missing: "캐릭터",
        multi: true,
        // Options follow the age picked in step 1 (CHARACTER_SETS in matching.js).
        optionsFor: (answers) => characterChoices(answers.age),
      },
      {
        id: "play_style",
        title: "좋아하는 놀이",
        missing: "플레이 스타일",
        multi: true,
        options: [
          ...Object.entries(STYLE_GROUPS).map(([value, group]) => ({
            value,
            label: group.label,
            summary: group.short,
            hint: group.hint,
          })),
        ],
      },
    ],
  },
];

const NO_CHARACTER = {
  value: "none",
  label: "없음",
  summary: "없음",
  exclusive: true,
  hint: "좋아하는 캐릭터가 없어도 돼요. 특정 시리즈를 더 추천하지 않아요.",
};

function characterChoices(age) {
  const picks = characterOptionsFor(age).map((key) => {
    const group = CHARACTER_GROUPS[key];
    return { value: key, label: group.label, summary: group.label, hint: group.hint };
  });
  return [...picks, NO_CHARACTER];
}

function groupOptions(group) {
  return group.optionsFor ? group.optionsFor(state.answers) : group.options;
}

/** Drop character picks the new age band does not offer. */
function pruneCharacters() {
  const allowed = new Set(characterChoices(state.answers.age).map((opt) => opt.value));
  state.answers.characters = (state.answers.characters || []).filter((key) => allowed.has(key));
}

function blankAnswers() {
  return {
    age: null,
    reading: null,
    control: null,
    frustration: null,
    violence: null,
    session_shape: null,
    coop_mode: [],
    hardware: null,
    characters: [],
    play_style: [],
  };
}

const state = {
  view: "landing",
  step: 1,
  slide: "forward",
  games: [],
  answers: blankAnswers(),
  results: [],
  lastPicked: {},
  busy: false,
  // 공유 링크로 들어와 본 결과인지
  shared: false,
};

const app = document.getElementById("app");
const landingMarkup = app?.querySelector(".landing-page")?.outerHTML ?? "";
let startRequested = false;

const ICONS = {
  check: '<path d="M20 6L9 17l-5-5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
  corner: '<path d="M15 10 20 15l-5 5"/><path d="M4 4v7a4 4 0 0 0 4 4h12"/>',
  alert: '<path d="M12 4l9 16H3L12 4z"/><path d="M12 10v4"/><path d="M12 17h.01"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  sword: '<path d="M14.5 4H20v5.5L9 20.5 3.5 15 14.5 4z"/><path d="M6 12l6 6"/><path d="M3 21l2.5-2.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.4 0-2.5.8-2.5 2s1.1 1.6 2.5 2 2.5.8 2.5 2-1.1 2-2.5 2c-1 0-2-.5-2.5-1.5"/><path d="M12 6.5v11"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
};

function icon(name) {
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ICONS[name] || ""}</svg>`;
}

async function init() {
  app.setAttribute("data-booted", "1");
  // 결과가 먼저 나와도 피드가 도착하면 카드에 버튼을 붙인다.
  loadCoupangFeed().then(() => {
    if (state.view === "results") decorateResults(app);
  });
  const hasLanding = Boolean(landingMarkup);
  if (sharedParams()) {
    app.innerHTML = `<div class="loading">공유받은 추천을 불러오는 중…</div>`;
  } else if (!hasLanding) {
    app.innerHTML = `<div class="loading">게임 목록을 불러오는 중…</div>`;
  } else {
    bindLanding();
  }
  try {
    const gamesUrl = new URL(
      `${import.meta.env.BASE_URL || "/"}data/games.json`,
      window.location.origin,
    ).href;
    const res = await fetch(gamesUrl);
    if (!res.ok) throw new Error("games.json load failed");
    state.games = await res.json();
  } catch (err) {
    app.innerHTML = `<div class="empty-state"><p>게임 데이터를 불러오지 못했습니다.<br>잠시 후 새로고침하거나 <a href="/index.html">/index.html</a>로 열어 보세요.</p></div>`;
    console.error(err);
    return;
  }
  if (openSharedResult()) return;
  if (startRequested) {
    beginWizard();
    return;
  }
  if (!hasLanding) render();
}

function render() {
  if (state.view === "landing") {
    app.innerHTML = renderLanding();
    bindLanding();
    return;
  }
  if (state.view === "results") {
    app.innerHTML = renderResults();
    bindResults();
    window.scrollTo(0, 0);
    return;
  }
  app.innerHTML = renderWizard();
  bindWizard();
  window.scrollTo(0, 0);
}

function renderLanding() {
  if (landingMarkup) return landingMarkup;
  return `
    <div class="landing-page">
      <section class="landing-hero" aria-label="시작">
        <div class="brand-mark" aria-hidden="true"><i class="fa-solid fa-gamepad"></i></div>
        <p class="brand-eyebrow">유아부터 초등까지, 아이 성향에 맞춘</p>
        <h1 class="brand-title">우리 아이 닌텐도 Guide</h1>
        <p class="brand-sub">아이 연령과 성향에 딱 맞는 안전한 스위치 게임을 엄마·아빠가 직접 골라보세요.</p>
        <button type="button" class="btn btn-primary" id="btn-start">
          딱 맞는 게임 찾기 <i class="fa-solid fa-arrow-right"></i>
        </button>
      </section>
    </div>
  `;
}

function beginWizard() {
  resetAnswers();
  state.view = "step";
  state.step = 1;
  state.slide = "forward";
  render();
}

function bindLanding() {
  document.getElementById("btn-start")?.addEventListener("click", () => {
    if (!state.games.length) {
      startRequested = true;
      return;
    }
    beginWizard();
  });
}

function currentStep() {
  return WIZARD[state.step - 1];
}

function groupFilled(group) {
  const value = state.answers[group.id];
  if (group.multi) return Array.isArray(value) && value.length > 0;
  return Boolean(value);
}

function selectedValues(group) {
  const value = state.answers[group.id];
  if (group.multi) return new Set(Array.isArray(value) ? value : []);
  return new Set(value ? [value] : []);
}

function activeHint(group) {
  const value = state.answers[group.id];
  if (group.multi) {
    const picked = Array.isArray(value) ? value : [];
    if (!picked.length) return "";
    const last = state.lastPicked[group.id];
    const key = picked.includes(last) ? last : picked[picked.length - 1];
    return groupOptions(group).find((opt) => opt.value === key)?.hint || "";
  }
  if (!value) return "";
  return groupOptions(group).find((opt) => opt.value === value)?.hint || "";
}

function progressPct() {
  return ((state.step - 1) / STEP_COUNT) * 100;
}

function chipColumns(group) {
  if (group.layout === "stack") return 1;
  return groupOptions(group).length === 3 ? 3 : 2;
}

function chipHtml(group) {
  const selected = selectedValues(group);
  const cols = chipColumns(group);
  const options = groupOptions(group);
  // "없음" spans the row only when the other chips leave no empty cell.
  const regular = options.filter((opt) => !opt.exclusive).length;
  const buttons = options
    .map((opt) => {
      const on = selected.has(opt.value);
      const wide = opt.exclusive && (cols === 1 || regular % cols === 0) ? " chip-wide" : "";
      return `
        <button type="button" class="chip${on ? " is-on" : ""}${wide}" data-group="${group.id}" data-value="${opt.value}" aria-pressed="${on ? "true" : "false"}">
          <span class="chip-check">${icon("check")}</span>
          <span class="chip-label">${opt.label}</span>
        </button>`;
    })
    .join("");
  return `<div class="chip-grid cols-${cols}" role="group" aria-labelledby="label-${group.id}">${buttons}</div>`;
}

function hintBlock(group) {
  const hint = activeHint(group);
  if (!hint) return "";
  return `<p class="hint">${icon("corner")}<span>${escapeHtml(hint)}</span></p>`;
}

function groupHtml(group) {
  const extras = [
    group.multi ? `<span class="q-note">여러 개 가능</span>` : "",
    group.help
      ? `<button type="button" class="help-btn" aria-expanded="false" aria-controls="help-${group.id}">${icon("help")}<span>헷갈려요</span></button>`
      : "",
  ].filter(Boolean).join("");
  const headExtra = extras ? `<div class="q-extra">${extras}</div>` : "";
  const help = group.help
    ? `<div class="help-panel" id="help-${group.id}" hidden><p>${escapeHtml(group.help)}</p></div>`
    : "";
  return `
    <section class="q-group" id="q-${group.id}">
      <div class="q-head">
        <h3 class="q-title" id="label-${group.id}">${group.title}</h3>
        ${headExtra}
      </div>
      ${help}
      ${chipHtml(group)}
      <div class="hint-slot" data-hint-for="${group.id}">${hintBlock(group)}</div>
    </section>`;
}

function nextLabel(step) {
  const missing = step.groups.filter((group) => !groupFilled(group));
  if (!missing.length) return { ready: true, text: step.nextReady };
  return { ready: false, text: `${missing.map((group) => group.missing).join(", ")}만 고르면 돼요` };
}

function renderWizard() {
  const step = currentStep();
  const pct = progressPct();
  const next = nextLabel(step);
  const slide = state.slide === "back" ? "slide-back" : "slide-forward";
  return `
    <div class="flow wizard-flow" data-step="${step.id}">
      <div class="step-stage">
        <div class="step-body ${slide}">
          <div class="prog-row">
            <p class="prog-kicker">${step.id} / ${STEP_COUNT} · ${step.kicker}</p>
            <p class="prog-time">${step.seconds}</p>
          </div>
          <div class="prog-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}" aria-label="완료한 단계">
            <span class="prog-fill" style="width:${pct}%"></span>
          </div>
          <h1 class="flow-title">${step.title}</h1>
          <p class="flow-desc">${step.desc}</p>
          <div class="q-card">
            ${step.groups.map(groupHtml).join("")}
          </div>
          <button type="button" class="next-btn ${next.ready ? "is-ready" : "is-pending"}" id="btn-next">${escapeHtml(next.text)}</button>
          <p class="fine-print">처음부터 다시 고르려면 결과 맨 아래의 다시하기를 눌러 주세요</p>
          <button type="button" class="back-link" id="btn-back">${step.id === 1 ? "처음으로" : "이전"}</button>
          <p id="step-status" class="sr-only" aria-live="polite"></p>
        </div>
      </div>
    </div>`;
}

function bindWizard() {
  const root = app.querySelector(".wizard-flow");
  if (!root) return;
  root.addEventListener("click", (event) => {
    const chip = event.target.closest(".chip");
    if (chip && root.contains(chip)) {
      onChip(chip);
      return;
    }
    const help = event.target.closest(".help-btn");
    if (help && root.contains(help)) {
      const panel = document.getElementById(help.getAttribute("aria-controls"));
      const open = help.getAttribute("aria-expanded") === "true";
      help.setAttribute("aria-expanded", open ? "false" : "true");
      if (panel) panel.hidden = open;
      return;
    }
    if (event.target.closest("#btn-next")) onNext();
    else if (event.target.closest("#btn-back")) onBack();
  });
}

function onChip(chip) {
  const step = currentStep();
  const group = step.groups.find((item) => item.id === chip.dataset.group);
  if (!group) return;
  const value = chip.dataset.value;
  if (group.multi) {
    const option = groupOptions(group).find((item) => item.value === value);
    const current = Array.isArray(state.answers[group.id]) ? state.answers[group.id] : [];
    const index = current.indexOf(value);
    let next;
    if (option?.exclusive) {
      next = index >= 0 ? [] : [value];
    } else {
      const exclusive = new Set(groupOptions(group).filter((item) => item.exclusive).map((item) => item.value));
      next = index >= 0
        ? current.filter((item) => item !== value)
        : current.filter((item) => !exclusive.has(item)).concat(value);
    }
    state.answers[group.id] = next;
    state.lastPicked[group.id] = next.includes(value) ? value : next[next.length - 1] || null;
  } else {
    state.answers[group.id] = value;
    state.lastPicked[group.id] = value;
    if (group.id === "age") pruneCharacters();
  }
  paintStep();
}

function paintStep() {
  const step = currentStep();
  for (const group of step.groups) {
    const selected = selectedValues(group);
    app.querySelectorAll(`.chip[data-group="${group.id}"]`).forEach((btn) => {
      const on = selected.has(btn.dataset.value);
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-pressed", on ? "true" : "false");
    });
    const slot = app.querySelector(`[data-hint-for="${group.id}"]`);
    if (slot) slot.innerHTML = hintBlock(group);
  }
  const next = nextLabel(step);
  const button = document.getElementById("btn-next");
  if (!button) return;
  button.textContent = next.text;
  button.classList.toggle("is-ready", next.ready);
  button.classList.toggle("is-pending", !next.ready);
}

function onNext() {
  if (state.busy) return;
  const step = currentStep();
  const missing = step.groups.filter((group) => !groupFilled(group));
  if (missing.length) {
    const target = document.getElementById(`q-${missing[0].id}`);
    if (target) {
      target.classList.remove("nudge");
      void target.offsetWidth;
      target.classList.add("nudge");
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    const status = document.getElementById("step-status");
    if (status) status.textContent = `${missing[0].title} 항목을 아직 고르지 않았어요.`;
    return;
  }
  if (state.step === STEP_COUNT) {
    state.busy = true;
    state.results = matchGames(state.games, state.answers);
    state.view = "results";
    state.slide = "forward";
    render();
    window.setTimeout(() => {
      state.busy = false;
    }, 220);
    return;
  }
  state.busy = true;
  state.slide = "forward";
  state.step += 1;
  render();
  window.setTimeout(() => {
    state.busy = false;
  }, 220);
}

function onBack() {
  if (state.busy) return;
  if (state.step === 1) {
    state.view = "landing";
    render();
    window.scrollTo(0, 0);
    return;
  }
  state.busy = true;
  state.slide = "back";
  state.step -= 1;
  render();
  window.setTimeout(() => {
    state.busy = false;
  }, 220);
}

/** Cautions shown on a card: situation notes first, then the game's own (max 2). */
function cautionNotes(game, answers) {
  const notes = [];
  if (isAboveAgeBand(game, answers)) {
    notes.push(`권장 나이(만 ${game.min_age}세)보다 조금 어려요. 처음에는 옆에서 같이 해 주세요.`);
  }
  if (String(game.rating || "").startsWith("12")) {
    notes.push("국내 12세 이용가예요. 전투 장면이 있는지 먼저 같이 봐 주세요.");
  }
  if (game.korean === false) {
    notes.push(
      (game.reading_level ?? 0) > 0
        ? "한국어를 지원하지 않아 메뉴와 글이 영어로 나와요."
        : "한국어를 지원하지 않지만, 글을 몰라도 하기 쉬운 게임이에요.",
    );
  }
  if (game.requires_motion) {
    notes.push("조이콘을 움직여야 해서, 테이블에 내려놓고 하기는 어려워요.");
  }
  const userS = SESSION_RANK[answers.session_shape];
  const gameS = SESSION_RANK[game.session_shape];
  // An open-ended game already says "끌 시간을 미리 정해 주세요" in 엄마 안심 체크.
  if (userS != null && gameS != null && gameS > userS && game.session_shape !== "open_ended") {
    notes.push("한 판이 고르신 것보다 길어질 수 있어요. 끌 시간을 미리 정해 주세요.");
  }
  const userR = READING_RANK[answers.reading] ?? 1;
  const readGap = (game.reading_level ?? 0) - userR;
  if (readGap >= 2) {
    // Only a picked character keeps a title this far above the reading level.
    notes.unshift("글이 많아서 혼자서는 어려워요. 부모가 옆에서 읽어 주면서 같이 해 주세요.");
  } else if (readGap > 0) {
    notes.push("화면에 글이 나와요. 부모가 한 줄씩 읽어 주면 진행이 쉬워요.");
  }
  if (answers.frustration === "easy_quit" && !game.frustration_friendly) {
    notes.push("같은 곳에서 막히면 속상해할 수 있어요. 오늘은 여기까지, 하고 미리 정해 주세요.");
  }
  // A game tip with a `when` condition was written for this situation, so it
  // goes before the generic notes; unconditional game tips go after them.
  const own = (game.cautions || []).filter((item) => item?.text && cautionApplies(item.when, answers));
  const targeted = own.filter((item) => item.when).map((item) => item.text);
  const general = own.filter((item) => !item.when).map((item) => item.text);
  return [...targeted, ...notes, ...general].slice(0, 2);
}

/** `when` maps an answer key to the values that show the caution. */
function cautionApplies(when, answers) {
  if (!when) return true;
  return Object.entries(when).every(([key, values]) => {
    const picked = answers[key];
    const list = Array.isArray(values) ? values : [values];
    if (Array.isArray(picked)) return picked.some((value) => list.includes(value));
    return list.includes(picked);
  });
}

function gameKind(game) {
  return String(game.kind || game.summary || "").trim();
}

function parentReason(reason, game, answers) {
  if (reason === "연령 적합") return `만 ${game.min_age}세부터 할 수 있어요`;
  if (reason === "조작 난이도 적합") {
    if (game.control_difficulty === "쉬움") return "버튼이 많지 않아서 조작이 맞아요";
    if (game.control_difficulty === "보통") return "이동과 점프면 돼서 조작이 맞아요";
    return "조작이 맞아요";
  }
  if (reason === "플레이 스타일 일치") {
    const picked = Array.isArray(answers.play_style) ? answers.play_style : [];
    const hits = picked
      .filter((style) => styleHit(style, game))
      .map((style) => STYLE_GROUPS[style]?.short)
      .filter(Boolean);
    return hits.length ? `${hits.join("·")} 놀이가 맞아요` : "놀이 방식이 맞아요";
  }
  const copy = {
    "읽기 수준 OK": "글 읽기가 맞아요",
    "부모가 읽어 주면 진행": "글은 부모가 읽어 주면 돼요",
    "실패해도 바로 이어짐": "실패해도 바로 이어져요",
    "허용한 연출보다 순한 편": "싸움 연출이 더 순해요",
    "끝맺음 맞음": "고르신 만큼의 길이로 끝나요",
    "함께 하기 맞음": "같이 하는 방식이 맞아요",
    "선호 캐릭터": "좋아하는 캐릭터가 나와요",
    "스위치 2 전용": "스위치 2에 맞춰 나온 게임이에요",
  };
  return copy[reason] || "";
}

function matchReasonsHtml(reasons, game, answers) {
  const phrases = (reasons || []).map((reason) => parentReason(reason, game, answers)).filter(Boolean);
  if (!phrases.length) return "";
  const items = phrases.map((phrase) => `<li>${escapeHtml(phrase)}</li>`).join("");
  return `
    <div class="match-block">
      <p class="match-label">이렇게 맞아요</p>
      <ul class="match-list">${items}</ul>
    </div>`;
}

function cautionHtml(notes) {
  if (!notes.length) return "";
  return `<div class="caution">${icon("alert")}<p>${escapeHtml(notes.join(" "))}</p></div>`;
}

const SAFETY_WORD = { safe: "안심", ok: "보통", watch: "주의" };
const SAFETY_ICON = { violence: "sword", stop: "clock", frustration: "heart", spend: "coin", online: "globe" };

/** 보통 is normal for most good games, so the tier only counts 주의. */
function safetyTier(safety) {
  if (safety.watch >= 2) return { key: "look", label: `확인할 점 ${safety.watch}가지` };
  if (safety.watch === 1) return { key: "check", label: "확인할 점 1가지" };
  if (safety.safe >= 4) return { key: "best", label: "아주 안심" };
  return { key: "safe", label: "안심" };
}

/** Tile captions say what the game is like, in two short lines. */
const SAFETY_TILE = {
  violence: { safe: "싸움<br>없어요", ok: "만화풍<br>싸움", watch: "칼·무기<br>싸움" },
  stop: { safe: "한 판이<br>짧아요", ok: "한 단계씩<br>끊겨요", watch: "끝없이<br>이어져요" },
  frustration: { safe: "실패해도<br>괜찮아요", ok: "가끔<br>막혀요", watch: "막히면<br>반복해요" },
  spend: { safe: "추가 결제<br>없어요", ok: "유료<br>확장팩", watch: "구독·<br>충전 결제" },
  online: { safe: "집에서만<br>놀아요", ok: "온라인<br>선택", watch: "온라인<br>중심" },
};

const SAFETY_TIP = {
  violence: "칼·무기 싸움이 있어요",
  stop: "끌 시간을 미리 정해 주세요",
  frustration: "막힐 때 옆에서 도와주세요",
  spend: "결제 비밀번호를 걸어 두세요",
  online: "온라인 설정을 확인해 주세요",
};

function safetyLine(safety) {
  const watch = safety.items.filter((i) => i.level === "watch").map((i) => SAFETY_TIP[i.key]);
  if (watch.length) return watch.join(" · ");
  if (safety.safe === safety.total) return "다섯 가지 모두 걱정 없어요";
  return "크게 걱정할 건 없어요";
}

/** 엄마 안심 지수: five icon tiles at a glance, a short explanation of each when opened. */
function safetyHtml(safety) {
  const tiles = safety.items
    .map(
      (i) => `<li class="safety-tile is-${i.level}" aria-label="${escapeHtml(`${i.label}: ${i.short}, ${SAFETY_WORD[i.level]}`)}">
        <span class="safety-badge">${icon(SAFETY_ICON[i.key])}${i.level === "watch" ? '<span class="safety-flag">!</span>' : ""}</span>
        <span class="safety-name">${SAFETY_TILE[i.key][i.raw]}</span>
      </li>`,
    )
    .join("");
  const rows = safety.items
    .map(
      (i) => `<li class="is-${i.level}">
        <span class="safety-level">${SAFETY_WORD[i.level]}</span>
        <span class="safety-text"><b>${escapeHtml(i.label)} · ${escapeHtml(i.short)}</b>${escapeHtml(i.detail)}</span>
      </li>`,
    )
    .join("");
  return `
    <details class="safety">
      <summary>
        <span class="safety-head"><b>엄마 안심 지수</b><span class="safety-line">${escapeHtml(safetyLine(safety))}</span></span>
        <ul class="safety-tiles" aria-label="안심 항목">${tiles}</ul>
      </summary>
      <ul class="safety-list">${rows}</ul>
    </details>`;
}

function resultCard(item, index) {
  const game = item.game;
  const notes = cautionNotes(game, state.answers);
  const top = index === 0;
  const href = guideSlugs.has(game.guide_slug) ? withBase(`games/${game.guide_slug}.html`) : "";
  const cta = href ? `<a class="guide-link" href="${href}">부모 가이드 전체 보기</a>` : "";
  // Same height as the two-line 엄마 안심 지수 badge beside it.
  const badge = `<span class="rank-pill" aria-label="추천 ${index + 1}위">${index + 1}위</span>`;
  const safety = safetyIndex(game, state.answers);
  const tier = safetyTier(safety);
  const pill = `<span class="safety-pill tier-${tier.key}" aria-label="엄마 안심 지수: ${tier.label}">${icon("shield")}<span class="safety-pill-text"><small>엄마 안심 지수</small>${tier.label}</span></span>`;
  const kind = gameKind(game);
  const kindHtml = kind ? `<p class="kind">${escapeHtml(kind)}</p>` : "";
  return `
    <article class="game-card" data-id="${escapeHtml(game.id)}">
      <div class="card-head${top ? "" : " is-quiet"}">
        <div class="card-kicker">
          ${badge}
          ${pill}
        </div>
        <h2 class="game-title">${escapeHtml(game.title)}</h2>
      </div>
      <div class="card-body">
        ${kindHtml}
        ${matchReasonsHtml(item.reasons, game, state.answers)}
        ${safetyHtml(safety)}
        ${cautionHtml(notes)}
        ${cta}
      </div>
    </article>`;
}

/* ===== 결과 공유: 고른 답과 추천된 게임을 주소에 담는다 ===== */

const MAX_SHARED = 8;
const SUMMARY_KEYS = ["age", "reading", "control", "violence", "hardware", "coop_mode"];

function allGroups() {
  return WIZARD.flatMap((step) => step.groups);
}

function sharedParams() {
  const params = new URLSearchParams(window.location.search);
  return params.get("g") ? params : null;
}

function shareUrl() {
  const params = new URLSearchParams();
  for (const group of allGroups()) {
    const value = state.answers[group.id];
    if (Array.isArray(value) ? value.length : value) {
      params.set(group.id, Array.isArray(value) ? value.join(",") : value);
    }
  }
  params.set("g", state.results.map((item) => item.game.id).join(","));
  // 쉼표는 그대로 두어 주소를 읽기 쉽게 한다.
  return `${window.location.origin}${window.location.pathname}?${params.toString().replace(/%2C/g, ",")}`;
}

/** 공유 주소에서 답을 읽는다. 지금 선택지에 없는 값은 버린다(나이에 따라 캐릭터 목록이 바뀌어서 순서대로 읽는다). */
function readSharedAnswers(params) {
  const saved = state.answers;
  const answers = blankAnswers();
  state.answers = answers;
  for (const group of allGroups()) {
    const raw = params.get(group.id);
    if (!raw) continue;
    const allowed = new Set(groupOptions(group).map((opt) => opt.value));
    const picked = raw.split(",").filter((value) => allowed.has(value));
    if (group.multi) answers[group.id] = picked;
    else if (picked.length) answers[group.id] = picked[0];
  }
  state.answers = saved;
  return answers;
}

function openSharedResult() {
  const params = sharedParams();
  if (!params) return false;
  const byId = new Map(state.games.map((game) => [game.id, game]));
  const ids = [...new Set(params.get("g").split(","))].filter((id) => byId.has(id)).slice(0, MAX_SHARED);
  if (!ids.length) {
    history.replaceState(null, "", window.location.pathname);
    app.innerHTML = renderLanding();
    bindLanding();
    return true;
  }
  const answers = readSharedAnswers(params);
  // 같은 답으로 다시 계산해 "이렇게 맞아요" 이유를 붙인다. 게임 목록과 순서는 보낸 사람이 본 그대로.
  const matched = new Map(matchGames(state.games, answers).map((entry) => [entry.game.id, entry]));
  state.answers = answers;
  state.results = ids.map((id) => matched.get(id) || { game: byId.get(id), reasons: [] });
  state.shared = true;
  state.view = "results";
  state.slide = "forward";
  render();
  if (typeof window.gtag === "function") window.gtag("event", "shared_result_open", { games: ids.length });
  return true;
}

function sharedSummary() {
  const groups = allGroups();
  const labels = [];
  for (const key of SUMMARY_KEYS) {
    const group = groups.find((g) => g.id === key);
    const value = state.answers[key];
    const values = Array.isArray(value) ? value : value ? [value] : [];
    for (const v of values) {
      const opt = groupOptions(group).find((o) => o.value === v);
      if (opt) labels.push(opt.summary || opt.label);
    }
  }
  return labels;
}

function showToast(message) {
  let toast = document.querySelector(".share-toast");
  if (!toast) {
    toast = document.createElement("p");
    toast.className = "share-toast";
    toast.setAttribute("role", "status");
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("is-on");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => toast.classList.remove("is-on"), 2200);
}

async function onShare() {
  const url = shareUrl();
  const text = `우리 아이 맞춤형 스위치 게임 ${state.results.length}개`;
  const track = (method) => {
    if (typeof window.gtag === "function") window.gtag("event", "share", { method, content_type: "result", shared_view: state.shared });
  };
  if (navigator.share) {
    try {
      await navigator.share({ title: text, text, url });
      track("share_sheet");
      return;
    } catch (err) {
      if (err && err.name === "AbortError") return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    track("copy");
    showToast("링크를 복사했어요");
  } catch {
    window.prompt("이 링크를 복사해 주세요", url);
  }
}

function renderResults() {
  const slide = state.slide === "back" ? "slide-back" : "slide-forward";
  const list = state.results.length
    ? state.results.map((item, index) => resultCard(item, index)).join("")
    : `<div class="game-card empty-card"><p class="pitch">이 조건에 맞는 게임이 충분하지 않아요. 나이·폭력·기기를 조금만 넓혀 보세요.</p></div>`;
  const tags = state.shared ? sharedSummary() : [];
  const banner = state.shared
    ? `<div class="shared-banner"><p class="shared-kicker">공유받은 추천이에요</p>${
        tags.length ? `<p class="shared-tags">${tags.map((t) => escapeHtml(t)).join(" · ")}</p>` : ""
      }</div>`
    : "";
  return `
    <div class="flow results-flow">
      <div class="step-stage">
        <div class="step-body ${slide}">
          <h1 class="flow-title results-title">우리 아이 게임 추천</h1>
          ${banner}
          <div class="result-list">${list}</div>
          ${state.results.length ? `<button type="button" class="share-btn" id="btn-share"><i class="fa-solid fa-share-nodes" aria-hidden="true"></i>공유하기</button>` : ""}
          <button type="button" class="restart-btn" id="btn-restart">${state.shared ? "우리 아이로 다시 추천받기" : "다시하기"}</button>
        </div>
      </div>
    </div>`;
}

function bindResults() {
  decorateResults(app);
  document.getElementById("btn-share")?.addEventListener("click", onShare);
  document.getElementById("btn-restart")?.addEventListener("click", () => {
    if (state.shared) {
      state.shared = false;
      history.replaceState(null, "", window.location.pathname);
    }
    beginWizard();
  });
}

function resetAnswers() {
  state.answers = blankAnswers();
  state.results = [];
  state.step = 1;
  state.lastPicked = {};
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

init();
