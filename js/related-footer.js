/**
 * "같이 보면 좋은": 메인 사이트(mymallow.cloud)가 만든 추천 목록을 맨 아래에 보여 준다.
 * HTML에 이미 들어 있는 기본 목록을, 불러온 최신 목록으로 바꾼다. 불러오지 못하면 기본 목록을 그대로 둔다.
 */
import { naverGuideRowHtml } from "./naver-guide.js";

const TOOL_ID = "kidgame";
const RELATED_URL = "https://mymallow.cloud/tools/related.json";

let cached = null;

function safeHttps(value) {
  return typeof value === "string" && value.startsWith("https://");
}

function cleanItems(value, max) {
  if (!Array.isArray(value)) return [];
  const items = [];
  for (const item of value) {
    if (!item || typeof item.title !== "string" || !safeHttps(item.url)) continue;
    items.push({
      title: item.title,
      url: item.url,
      thumb: safeHttps(item.thumb) ? item.thumb : null,
      desc: typeof item.desc === "string" ? item.desc : "",
      meta: typeof item.meta === "string" ? item.meta : "",
    });
    if (items.length >= max) break;
  }
  return items;
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function row(item, kind) {
  const link = el("a", "rf-row");
  link.href = item.url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";

  const thumbClass = kind === "tool" ? "rf-thumb rf-thumb-tool" : "rf-thumb rf-thumb-post";
  if (item.thumb) {
    const img = el("img", thumbClass);
    img.src = item.thumb;
    img.alt = "";
    img.loading = "lazy";
    link.append(img);
  } else {
    const blank = el("span", thumbClass);
    blank.setAttribute("aria-hidden", "true");
    link.append(blank);
  }

  const text = el("span", "rf-text");
  text.append(el("span", kind === "tool" ? "rf-name" : "rf-name rf-name-post", item.title));
  if (kind === "tool" && item.desc) text.append(el("span", "rf-desc", item.desc));
  if (kind === "post" && item.meta) text.append(el("span", "rf-meta", item.meta));
  link.append(text);

  if (kind === "tool") {
    const chevron = el("span", "rf-chevron", "›");
    chevron.setAttribute("aria-hidden", "true");
    link.append(chevron);
  }
  return link;
}

function paint(section, entry) {
  const list = section.querySelector(".rf-list");
  if (!list) return;
  // 네이버 가이드 글은 불러온 목록과 상관없이 맨 위에 고정한다.
  const pinned = document.createElement("template");
  pinned.innerHTML = naverGuideRowHtml();
  list.replaceChildren(
    pinned.content.firstElementChild,
    ...entry.tools.map((item) => row(item, "tool")),
    ...entry.posts.map((item) => row(item, "post")),
  );
}

function paintAll() {
  if (!cached) return;
  document.querySelectorAll("[data-related-footer]").forEach((section) => {
    if (section.getAttribute("data-rf-live") === "1") return;
    section.setAttribute("data-rf-live", "1");
    paint(section, cached);
  });
}

async function load() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(RELATED_URL, { signal: controller.signal });
    if (!res.ok) return;
    const data = await res.json();
    const found = data && data.tools && data.tools[TOOL_ID];
    if (!found) return;
    const tools = cleanItems(found.relatedTools, 2).filter((item) => !item.url.includes(window.location.hostname));
    const posts = cleanItems(found.relatedPosts, 4);
    if (tools.length === 0 && posts.length === 0) return;
    cached = { tools, posts };
    paintAll();
  } catch {
    // 기본 목록을 그대로 둔다.
  } finally {
    clearTimeout(timer);
  }
}

// 추천 화면이 다시 그려지며 기본 목록이 돌아오면 최신 목록으로 다시 바꾼다.
const app = document.getElementById("app");
if (app) new MutationObserver(paintAll).observe(app, { childList: true, subtree: true });

load();
