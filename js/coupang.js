// 쿠팡 파트너스 링크. 링크 목록은 mymallow.cloud에서 한 곳으로 관리한다(affiliate/build_kidgame.py).
// 끄려면 COUPANG_ENABLED를 false로 바꾸거나, 피드의 enabled를 false로 두면 된다.

export const COUPANG_ENABLED = true;

const FEED_URL = "https://mymallow.cloud/affiliate/kidgame.json";

let feed = null;
let loading = null;

/** 피드를 한 번만 불러온다. 실패하면 링크 없이 지나간다. */
export function loadCoupangFeed() {
  if (!COUPANG_ENABLED) return Promise.resolve(null);
  if (!loading) {
    loading = fetch(FEED_URL, { cache: "no-cache" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        feed = data && data.enabled && data.links ? data : null;
        return feed;
      })
      .catch(() => null);
  }
  return loading;
}

function escapeAttr(str) {
  return String(str).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

/** 결과 카드마다 쿠팡 버튼을 붙이고, 목록 아래에 고지 문구를 한 번 붙인다. 다시 불러도 겹치지 않는다. */
export function decorateResults(root) {
  if (!feed || !root) return;
  let added = 0;
  root.querySelectorAll(".game-card[data-id]").forEach((card) => {
    if (card.querySelector(".coupang-link")) return;
    const id = card.getAttribute("data-id");
    const link = feed.links[id];
    if (!link || !link.url) return;
    const body = card.querySelector(".card-body") || card;
    const title = card.querySelector(".game-title")?.textContent || "";
    const a = document.createElement("a");
    a.className = "coupang-link";
    a.href = link.url;
    a.target = "_blank";
    a.rel = "sponsored nofollow noopener";
    a.innerHTML = `${escapeAttr(feed.label || "쿠팡에서 가격 보기")}<span aria-hidden="true"> ↗</span>`;
    a.setAttribute("aria-label", `${title} ${feed.label || "쿠팡에서 가격 보기"} (쿠팡 파트너스 광고, 새 창)`);
    a.addEventListener("click", () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "affiliate_click", { slot: `kidgame:result:${id}`, game_id: id });
      }
    });
    body.appendChild(a);
    added += 1;
  });
  const list = root.querySelector(".result-list");
  if ((added || root.querySelector(".coupang-link")) && list && !root.querySelector(".coupang-disclosure")) {
    const p = document.createElement("p");
    p.className = "coupang-disclosure";
    p.textContent = feed.disclosure;
    list.insertAdjacentElement("afterend", p);
  }
}
