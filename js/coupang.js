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
        feed = data && data.enabled && (data.links || data.fallback) ? data : null;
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
    const link = (feed.links || {})[id] || {};
    const fallback = feed.fallback && feed.fallback.url ? feed.fallback : null;
    const body = card.querySelector(".card-body") || card;
    const title = card.querySelector(".game-title")?.textContent || "";
    const product = link.product && link.product.image && link.product.url ? link.product : null;
    // 맞는 상품이 없는 게임은 쿠팡의 "닌텐도 스위치 타이틀" 검색으로 보낸다.
    if (!product && !fallback) return;
    const a = document.createElement("a");
    a.target = "_blank";
    a.rel = "sponsored nofollow noopener";
    if (product) {
      // 상품 사진 카드: 사진, 상품 이름, 로켓배송, "쿠팡에서 보기"
      a.className = "coupang-link coupang-card";
      a.href = product.url;
      a.innerHTML = `
        <img class="coupang-card-img" src="${escapeAttr(product.image)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer-when-downgrade" width="72" height="72">
        <span class="coupang-card-text">
          <span class="coupang-card-name">${escapeAttr(product.name)}</span>
          <span class="coupang-card-meta">${product.rocket ? '<span class="coupang-rocket">로켓배송</span>' : ""}<span class="coupang-card-go">쿠팡에서 보기 →</span></span>
        </span>
        <span class="coupang-ad">광고</span>`;
      a.querySelector("img").addEventListener("error", (event) => event.currentTarget.remove());
    } else {
      a.className = "coupang-link";
      a.href = fallback.url;
      a.innerHTML = `${escapeAttr(fallback.label || "쿠팡에서 스위치 타이틀 보러가기")}<span aria-hidden="true"> ↗</span>`;
    }
    a.setAttribute("aria-label", `${title} ${product ? "쿠팡 상품 보기" : fallback.label} (쿠팡 파트너스 광고, 새 창)`);
    a.addEventListener("click", () => {
      if (typeof window.gtag === "function") {
        window.gtag("event", "affiliate_click", { slot: `kidgame:result:${id}`, game_id: id, kind: product ? "product" : "switch_titles" });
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
