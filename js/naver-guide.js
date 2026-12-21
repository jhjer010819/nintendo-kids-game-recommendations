/** 네이버 블로그에 쓴 부모용 가이드 글. 같이 보면 좋은 목록 맨 위, 메뉴 맨 아래, 추천 결과 아래에 건다. */
export const NAVER_GUIDE = {
  title: "게임 잘 모르는 엄마들을 위한 닌텐도 게임 추천 가이드",
  url: "https://blog.naver.com/life_note26/224460568002",
  thumb: "/images/naver-guide.jpg",
  meta: "네이버 블로그 ↗",
};

/** 같이 보면 좋은 목록과 같은 모양의 한 줄 링크. */
export function naverGuideRowHtml() {
  const g = NAVER_GUIDE;
  return `<a class="rf-row" href="${g.url}" target="_blank" rel="noopener" data-naver-guide><img class="rf-thumb rf-thumb-post" src="${g.thumb}" alt="" loading="lazy" /><span class="rf-text"><span class="rf-name rf-name-post">${g.title}</span><span class="rf-meta rf-meta-naver">${g.meta}</span></span></a>`;
}
