/** 위쪽 바의 "메뉴" 버튼: 고르는 법과 마이멜로의 다른 도구를 담은 창을 열고 닫는다. */
const btn = document.querySelector(".site-menu-btn");
const menu = document.getElementById("site-menu");
const backdrop = document.querySelector(".site-menu-backdrop");

function setOpen(open) {
  if (!btn || !menu) return;
  btn.setAttribute("aria-expanded", open ? "true" : "false");
  menu.hidden = !open;
  if (backdrop) backdrop.hidden = !open;
  document.documentElement.classList.toggle("site-menu-open", open);
  if (open) menu.querySelector(".site-menu-item")?.focus();
  else btn.focus({ preventScroll: true });
}

btn?.addEventListener("click", () => setOpen(menu.hidden));
backdrop?.addEventListener("click", () => setOpen(false));
menu?.querySelector(".site-menu-close")?.addEventListener("click", () => setOpen(false));
menu?.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  if (typeof window.gtag === "function") {
    window.gtag("event", "menu_click", { link_url: link.href });
  }
  // 같은 페이지(홈) 링크를 누르면 위저드 중이어도 처음 화면으로 간다.
  setOpen(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu && !menu.hidden) setOpen(false);
});
