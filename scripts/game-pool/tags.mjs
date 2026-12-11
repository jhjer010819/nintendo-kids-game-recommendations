/**
 * Per-game values for the recommender, keyed by the Korean catalog title in
 * candidates.mjs. Scale definitions: docs/game-pool/RUBRIC.md.
 *
 * Keys
 *   id     stable snake_case id (kept for the original 14 games)
 *   n      short display title
 *   age    [min_age, max_age]
 *   r      reading_level 0 | 1 | 2
 *   c      control_difficulty 쉬움 | 보통 | 어려움
 *   ff     frustration_friendly
 *   mo     requires_motion (Joy-Con must be held and moved)
 *   lite   override Lite compatibility (default: Switch 1 && !mo)
 *   ch     characters
 *   st     play_styles
 *   se     session_shape S short_match | T stage | O open_ended
 *   v      violence_level strict | cartoon | action
 *   co     coop_types solo | helper | party (local only)
 *   k      kind copy shown on the card
 *   ca     cautions: string or { text, when }
 *   guide  guide_slug of games/<slug>.html
 *   verify fields not yet confirmed from a primary source (kept conservative)
 *
 * Hardware (Switch 1 / Switch 2 / Switch 2 Edition), GRAC rating and Korean
 * support come from the catalog check in docs/game-pool/pool.json.
 */

const BEGINNER_KART = { control: ["beginner", "average"] };

export const TAGS = {
  // ── 마리오 ──────────────────────────────────────────────────────────
  "마리오 카트 8 디럭스": {
    id: "mario_kart8", n: "마리오 카트 8 디럭스", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "가족과 짧게 한 판씩 달리는 카트 놀이예요.",
    ca: [{ text: "커브가 어려우면 일시정지 메뉴에서 스마트 스티어링을 켜 주세요.", when: BEGINNER_KART }],
    guide: "mario-kart-8",
  },
  "슈퍼 마리오 오디세이": {
    id: "mario_odyssey", n: "슈퍼 마리오 오디세이", age: [6, 99], r: 1, c: "어려움", ff: true, mo: false,
    ch: ["마리오", "mario"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "마리오가 모자를 던지며 넓은 나라들을 돌아다니는 3D 모험이에요. 둘이 하면 한 명은 모자를 맡아요.",
    ca: ["화면을 직접 돌려야 해서 3D가 처음이면 어지러울 수 있어요. 보조 모드를 켜면 쉬워져요."],
    guide: "mario-odyssey",
  },
  "Super Mario Bros. Wonder(슈퍼 마리오브라더스 원더)": {
    id: "mario_wonder", n: "슈퍼 마리오브라더스 원더", age: [5, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "요시", "피치"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "마리오가 옆으로 뛰어가는 모험이에요. 꽃의 힘으로 길이 갑자기 바뀌어요.",
    guide: "mario-wonder",
  },
  "뉴 슈퍼 마리오브라더스 U 디럭스": {
    id: "nsmbu_deluxe", n: "뉴 슈퍼 마리오브라더스 U 디럭스", age: [5, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario", "루이지", "키노피오"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "옆으로 달리는 고전 마리오예요. 키노피코 같은 쉬운 캐릭터를 고르면 어린아이도 덜 떨어져요.",
  },
  "슈퍼 마리오 3D 월드 + 퓨리 월드": {
    id: "mario_3d_world", n: "슈퍼 마리오 3D 월드 + 퓨리 월드", age: [5, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "루이지", "피치", "키노피오"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "카메라가 알아서 따라오는 3D 마리오예요. 고양이 옷을 입고 벽을 타며 4명까지 같이 해요.",
  },
  "슈퍼 마리오 갤럭시 + 슈퍼 마리오 갤럭시 2": {
    id: "mario_galaxy", n: "슈퍼 마리오 갤럭시 1+2", age: [6, 99], r: 1, c: "어려움", ff: false, mo: false,
    ch: ["마리오", "mario", "요시"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "작은 별들을 뛰어다니는 우주 마리오 두 편이 들어 있어요. 둘째는 화면을 가리켜 별을 모으며 도와요.",
  },
  "슈퍼 마리오 메이커 2": {
    id: "mario_maker_2", n: "슈퍼 마리오 메이커 2", age: [7, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario"], st: ["creative", "adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "마리오 코스를 직접 만들고, 다른 사람이 만든 코스를 하는 놀이예요.",
    ca: ["다른 사람이 만든 코스는 온라인 가입이 필요하고, 어려운 코스가 많아요."],
  },
  "슈퍼 마리오 파티 잼버리": {
    id: "mario_party_jamboree", n: "슈퍼 마리오 파티 잼버리", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario", "요시", "피치"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "보드판을 돌며 짧은 미니게임으로 겨루는 가족 파티예요.",
    ca: ["주사위 운에 따라 순위가 크게 바뀌어서 지면 속상해할 수 있어요."],
  },
  "마리오 파티 슈퍼스타즈": {
    id: "mario_party_superstars", n: "마리오 파티 슈퍼스타즈", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario", "요시", "피치"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "예전 마리오 파티의 인기 보드와 미니게임을 버튼 조작으로 모은 파티예요.",
  },
  "슈퍼 마리오 파티": {
    id: "super_mario_party", n: "슈퍼 마리오 파티", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: true,
    ch: ["마리오", "mario", "요시", "피치"], st: ["sports", "body"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "조이콘을 하나씩 들고 흔들며 겨루는 미니게임 파티예요.",
    ca: ["조이콘을 본체에서 떼어 한 사람에 하나씩 들어야 해요."],
  },
  "마리오 테니스 에이스": {
    id: "mario_tennis_aces", n: "마리오 테니스 에이스", age: [6, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario", "피치", "요시"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "마리오 친구들과 테니스로 겨뤄요. 조이콘을 휘두르는 모드도 있어요.",
  },
  "마리오 골프 슈퍼 러시": {
    id: "mario_golf", n: "마리오 골프 슈퍼 러시", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "피치", "요시"], st: ["sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "차례대로 치는 골프와 다 같이 뛰어다니는 스피드 골프가 있어요.",
  },
  "마리오 스트라이커즈 배틀 리그": {
    id: "mario_strikers", n: "마리오 스트라이커즈 배틀 리그", age: [7, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario", "피치", "요시"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "몸싸움이 허용되는 마리오 축구예요. 한 판이 짧아요.",
  },
  "슈퍼 마리오 RPG": {
    id: "mario_rpg", n: "슈퍼 마리오 RPG", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario", "피치"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "차례대로 공격하는 마리오 RPG예요. 버튼 타이밍만 맞추면 돼서 조작이 쉬워요.",
  },
  "페이퍼 마리오 1000년의 문": {
    id: "paper_mario_ttyd", n: "페이퍼 마리오 1000년의 문", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario", "피치"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "종이로 된 마리오가 무대 위에서 차례대로 싸우는 RPG예요. 대사가 많아요.",
  },
  "페이퍼 마리오 종이접기 킹": {
    id: "paper_mario_origami", n: "페이퍼 마리오 종이접기 킹", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario"], st: ["adventure", "puzzle"], se: "O", v: "cartoon", co: ["solo"],
    k: "종이 세계를 다니며 고리 퍼즐로 싸우는 마리오 모험이에요.",
  },
  "마리오&루이지 RPG 브라더십!": {
    id: "mario_luigi_brothership", n: "마리오&루이지 RPG 브라더십!", age: [7, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "루이지"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "마리오와 루이지가 섬을 이어 가며 함께 싸우는 RPG예요.",
  },
  "프린세스 피치 Showtime!": {
    id: "princess_peach_showtime", n: "프린세스 피치 Showtime!", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["피치", "마리오", "mario"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo"],
    k: "피치 공주가 극장 무대마다 옷을 바꿔 입고 새 역할을 하는 모험이에요.",
  },
  "마리오 vs. 동키콩": {
    id: "mario_vs_dk", n: "마리오 vs. 동키콩", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "동키콩"], st: ["puzzle", "adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "열쇠를 들고 문까지 가는 길을 찾는 퍼즐 마리오예요. 한 판이 짧아요.",
  },
  "루이지 맨션 3": {
    id: "luigis_mansion_3", n: "루이지 맨션 3", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["루이지", "마리오", "mario"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "루이지가 청소기로 유령을 빨아들이며 호텔을 한 층씩 올라가요. 둘째는 끈적이 루이지로 같이 해요.",
    ca: ["어두운 유령 호텔이라 겁 많은 아이는 무서워할 수 있어요."],
  },
  "루이지 맨션 2 HD": {
    id: "luigis_mansion_2", n: "루이지 맨션 2 HD", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["루이지", "마리오", "mario"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo"],
    k: "루이지가 여러 저택을 미션 단위로 돌며 유령을 잡는 모험이에요.",
    ca: ["어두운 유령 저택이라 겁 많은 아이는 무서워할 수 있어요."],
  },
  "Captain Toad: Treasure Tracker": {
    id: "captain_toad", n: "캡틴 토드: 트레저 트래커", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["키노피오", "마리오", "mario"], st: ["puzzle", "adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "점프를 못 하는 키노피오가 작은 상자 같은 무대를 돌려 보며 길을 찾는 퍼즐이에요.",
  },
  "요시 크래프트 월드": {
    id: "yoshi_crafted", n: "요시 크래프티드 월드", age: [4, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["요시", "마리오", "mario"], st: ["adventure", "decorating"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "요시가 알을 던지며 천천히 나아가는 모험이에요. 날개로 떠 있을 수도 있어요.",
    guide: "yoshi-crafted-world",
  },
  "마리오＋래비드 킹덤 배틀": {
    id: "mario_rabbids_kingdom", n: "마리오＋래비드 킹덤 배틀", age: [9, 99], r: 2, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario", "래비드"], st: ["puzzle", "adventure"], se: "T", v: "action", co: ["solo", "helper"],
    k: "칸을 따라 움직이며 차례대로 싸우는 전략 게임이에요. 생각을 많이 해야 해요.",
    ca: ["장난감 같은 총으로 싸워요."],
  },
  "마리오 + 래비드 반짝이는 희망(MARIO + RABBIDS SPARKS OF HOPE)": {
    id: "mario_rabbids_sparks", n: "마리오 + 래비드 반짝이는 희망", age: [9, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["마리오", "mario", "래비드"], st: ["puzzle", "adventure"], se: "O", v: "action", co: ["solo"],
    k: "행성을 돌아다니며 차례대로 싸우는 전략 모험이에요. 1편보다 자유롭게 움직여요.",
    ca: ["장난감 같은 총으로 싸워요."],
  },

  // ── 커비 ────────────────────────────────────────────────────────────
  "별의 커비 디스커버리": {
    id: "kirby_discovery", n: "별의 커비 디스커버리", age: [4, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "동그란 커비가 길을 삼키며 앞으로 가는 모험이에요. 떨어져도 그 자리에서 다시 시작돼요.",
    ca: ["둘이 할 때 둘째는 커비가 아니라 다른 캐릭터로 해요."],
    guide: "kirby-discovery",
  },
  "별의 커비 스타 얼라이즈": {
    id: "kirby_star_allies", n: "별의 커비 스타 얼라이즈", age: [4, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "적을 친구로 만들어 4명이 함께 옆으로 나아가는 커비예요. 어려운 곳이 거의 없어요.",
  },
  "별의 커비 Wii 디럭스": {
    id: "kirby_wii_deluxe", n: "별의 커비 Wii 디럭스", age: [4, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "4명까지 같이 하는 옆으로 가는 커비 모험이에요. 떨어져도 친구가 구해 줘요.",
  },
  "커비 파이터즈 2": {
    id: "kirby_fighters2", n: "커비 파이터즈 2", age: [5, 10], r: 1, c: "보통", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "커비끼리 짧게 한 판씩 붙어 노는 놀이예요. 맞으면 통통 튀어요.",
    guide: "kirby-fighters-2",
  },
  "커비의 드림 뷔페": {
    id: "kirby_dream_buffet", n: "커비의 드림 뷔페", age: [4, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "커비가 데굴데굴 굴러 딸기를 먹으며 몸집을 키우는 짧은 경주 파티예요.",
  },

  // ── 동키콩 ──────────────────────────────────────────────────────────
  "동키콩 리턴즈 HD": {
    id: "dk_returns_hd", n: "동키콩 리턴즈 HD", age: [7, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["동키콩", "디디콩"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "동키콩이 정글을 옆으로 달리는 모험이에요. 쉬운 모드가 있지만 원래는 꽤 어려워요.",
  },
  "Donkey Kong Country: Tropical Freeze": {
    id: "dk_tropical_freeze", n: "동키콩 컨트리: 트로피컬 프리즈", age: [8, 99], r: 0, c: "어려움", ff: false, mo: false,
    ch: ["동키콩", "디디콩"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "얼어붙은 섬을 되찾는 옆으로 가는 동키콩이에요. 펑키 모드를 고르면 덜 어려워요.",
  },

  // ── 젤다 ────────────────────────────────────────────────────────────
  "젤다의 전설 브레스 오브 더 와일드": {
    id: "zelda_botw", n: "젤다의 전설 브레스 오브 더 와일드", age: [12, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["링크", "젤다"], st: ["adventure", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "넓은 들판을 마음대로 오르고 날아다니며 길을 만드는 탐험이에요.",
    ca: ["칼과 활로 몬스터와 싸우고, 무기가 부서져요."],
  },
  "젤다의 전설 티어스 오브 더 킹덤": {
    id: "zelda_totk", n: "젤다의 전설 티어스 오브 더 킹덤", age: [12, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["링크", "젤다"], st: ["adventure", "creative", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "물건을 붙여 탈것과 장치를 만들며 하늘·땅·지하를 탐험하는 젤다예요.",
    ca: ["칼과 활로 몬스터와 싸우고, 어두운 지하는 조금 무서울 수 있어요."],
  },
  "젤다의 전설 꿈꾸는 섬": {
    id: "zelda_links_awakening", n: "젤다의 전설 꿈꾸는 섬", age: [8, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["링크"], st: ["adventure", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "장난감 같은 섬을 돌며 던전 퍼즐을 푸는 위에서 보는 젤다예요.",
  },
  "젤다의 전설 지혜의 투영": {
    id: "zelda_echoes", n: "젤다의 전설 지혜의 투영", age: [8, 99], r: 2, c: "보통", ff: false, mo: false,
    ch: ["젤다", "링크"], st: ["adventure", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "젤다 공주가 물건을 복사해 길을 만들며 퍼즐을 푸는 탐험이에요.",
    guide: "zelda-echoes",
  },
  "젤다의 전설 스카이워드 소드 HD": {
    id: "zelda_skyward_hd", n: "젤다의 전설 스카이워드 소드 HD", age: [9, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["링크", "젤다"], st: ["adventure", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "하늘 섬에서 내려가 칼을 휘두르는 방향으로 싸우는 젤다예요. 버튼으로도 할 수 있어요.",
  },

  // ── 피크민 ──────────────────────────────────────────────────────────
  "피크민 4": {
    id: "pikmin_4", n: "피크민 4", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["피크민"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "작은 피크민들을 던지고 이끌며 보물을 모으는 탐험이에요. 하루 단위로 끊겨요.",
    ca: ["피크민이 먹히거나 사라지는 장면이 있어요."],
    guide: "pikmin-4",
  },
  "피크민 3 디럭스": {
    id: "pikmin_3_deluxe", n: "피크민 3 디럭스", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["피크민"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "세 명의 대원과 피크민으로 과일을 모으는 탐험이에요. 둘이 같이 할 수 있어요.",
    ca: ["피크민이 먹히거나 사라지는 장면이 있어요."],
  },
  "피크민 1+2": {
    id: "pikmin_1_2", n: "피크민 1+2", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["피크민"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo"],
    k: "피크민 첫 두 편을 담았어요. 1편은 날짜 제한이 있어서 조금 서둘러야 해요.",
  },

  // ── 닌텐도 기타 ─────────────────────────────────────────────────────
  "모여봐요 동물의 숲": {
    id: "animal_crossing", n: "모여봐요 동물의 숲", age: [5, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["동물주민", "animal"], st: ["decorating"], se: "O", v: "strict", co: ["solo", "helper", "party"],
    k: "싸우지 않고, 섬을 가꾸고 주민을 만나는 생활 놀이예요.",
    ca: ["실제 시간이 흐르는 게임이라 매일 조금씩 하게 돼요."],
    guide: "animal-crossing",
  },
  "슈퍼 스매시브라더스 얼티밋": {
    id: "smash_ultimate", n: "슈퍼 스매시브라더스 얼티밋", age: [8, 99], r: 1, c: "어려움", ff: false, mo: false,
    ch: ["마리오", "mario", "커비", "kirby", "피카츄", "pokemon", "링크", "소닉"], st: ["sports"], se: "S", v: "action", co: ["solo", "helper", "party"],
    k: "닌텐도 캐릭터들이 무대 밖으로 밀어내며 겨루는 대전이에요. 한 판이 짧아요.",
    ca: ["칼·총 같은 무기 아이템이 나오고, 지는 게 분명히 보여요."],
  },
  "스플래툰 3": {
    id: "splatoon3", n: "스플래툰 3", age: [8, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["잉클링"], st: ["sports", "adventure"], se: "S", v: "action", co: ["solo"],
    k: "잉크로 바닥을 칠해 영역을 넓히는 팀 놀이예요.",
    ca: ["대전은 온라인 가입이 필요하고, 승부 때문에 기분이 오르내릴 수 있어요."],
    guide: "splatoon-3",
  },
  "링 피트 어드벤처": {
    id: "ring_fit", n: "링 피트 어드벤처", age: [8, 99], r: 2, c: "보통", ff: true, mo: true,
    ch: [], st: ["body", "adventure"], se: "T", v: "strict", co: ["solo"],
    k: "링을 밀고 당기며 몸을 움직이는 운동 모험이에요.",
    ca: ["링과 다리 벨트가 함께 든 패키지가 필요해요."],
  },
  "Nintendo Switch Sports": {
    id: "nintendo_sports", n: "닌텐도 스위치 스포츠", age: [6, 99], r: 1, c: "보통", ff: true, mo: true,
    ch: [], st: ["sports", "body"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "조이콘을 움직여 볼링이나 테니스처럼 짧게 하는 스포츠예요.",
    ca: ["휘두를 공간을 넉넉히 비우고, 손목 끈을 꼭 걸어 주세요."],
    guide: "nintendo-switch-sports",
  },
  "Everybody 1-2-Switch!(에브리바디 원 투 스위치)": {
    id: "everybody_1_2_switch", n: "에브리바디 원 투 스위치", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: true,
    ch: [], st: ["sports", "body"], se: "S", v: "strict", co: ["party"],
    k: "화면보다 서로 얼굴을 보며 하는 몸풀기 파티 게임이에요. 많을수록 재미있어요.",
    ca: ["혼자서는 할 수 없어요. 조이콘이나 스마트폰으로 여럿이 해요."],
  },
  "끝내주게 춤춰라 메이드 인 와리오": {
    id: "warioware_move_it", n: "끝내주게 춤춰라 메이드 인 와리오", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: true,
    ch: ["와리오"], st: ["sports", "body"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "몇 초짜리 엉뚱한 동작을 따라 하는 몸으로 노는 미니게임 모음이에요.",
  },
  "즐거움을 나눠라 메이드 인 와리오": {
    id: "warioware_get_it_together", n: "즐거움을 나눠라 메이드 인 와리오", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["와리오"], st: ["sports", "puzzle"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "몇 초 안에 끝나는 엉뚱한 미니게임을 버튼으로 연달아 하는 게임이에요.",
  },
  "미토피아": {
    id: "miitopia", n: "미토피아", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["Mii"], st: ["adventure", "decorating"], se: "O", v: "cartoon", co: ["solo"],
    k: "가족 얼굴로 만든 캐릭터들이 모험하는 RPG예요. 싸움은 거의 자동으로 진행돼요.",
  },
  "친구모아 아일랜드 두근두근 라이프": {
    id: "tomodachi_life", n: "친구모아 아일랜드 두근두근 라이프", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["Mii"], st: ["decorating"], se: "O", v: "strict", co: ["solo"],
    k: "가족과 친구를 닮은 캐릭터가 섬에서 사는 모습을 지켜보고 돌봐 주는 생활 게임이에요.",
  },
  "매일매일 Nintendo Switch 두뇌 트레이닝": {
    id: "brain_training", n: "매일매일 두뇌 트레이닝", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "계산·기억 문제를 매일 몇 분씩 푸는 두뇌 훈련이에요. 화면에 손가락으로 답을 써요.",
  },
  "말랑말랑 두뇌학원": {
    id: "big_brain_academy", n: "말랑말랑 두뇌학원", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle", "sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "그림 맞히기·기억·계산 문제로 가족끼리 짧게 겨루는 두뇌 게임이에요. 난이도를 따로 정할 수 있어요.",
  },
  "차근차근 게임 코딩": {
    id: "game_builder_garage", n: "차근차근 게임 코딩", age: [9, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: [], st: ["creative", "puzzle"], se: "T", v: "strict", co: ["solo"],
    k: "블록을 이어 직접 게임을 만들며 코딩 원리를 배우는 프로그램이에요.",
  },
  "리듬 천국 미라클 스타즈": {
    id: "rhythm_heaven", n: "리듬 천국 미라클 스타즈", age: [6, 99], r: 1, c: "쉬움", ff: false, mo: false,
    ch: [], st: ["music", "sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "박자에 맞춰 버튼 하나를 누르는 엉뚱한 리듬 미니게임 모음이에요.",
  },
  "Snipperclips Plus: Cut it out, together!": {
    id: "snipperclips", n: "스니퍼클립스 플러스", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "T", v: "strict", co: ["solo", "helper", "party"],
    k: "종이 캐릭터끼리 서로 몸을 오려 모양을 맞추는 협동 퍼즐이에요. 둘이 할 때 제일 재미있어요.",
  },

  // ── 포켓몬 ──────────────────────────────────────────────────────────
  "포켓몬스터스칼렛・바이올렛": {
    id: "pokemon_scarlet", n: "포켓몬스터 스칼렛·바이올렛", age: [7, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "넓은 길을 다니며 포켓몬을 만나고 모으는 모험이에요.",
    ca: ["저장은 메뉴에서 직접 해요. 처음에는 부모가 같이 봐 주세요."],
    guide: "pokemon-scarlet",
  },
  "포켓몬스터소드 · 실드": {
    id: "pokemon_sword_shield", n: "포켓몬스터 소드·실드", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "체육관을 차례로 도전하며 포켓몬을 키우는 정통 포켓몬이에요.",
  },
  "포켓몬스터 레츠고! 피카츄 · 레츠고! 이브이": {
    id: "pokemon_letsgo", n: "포켓몬스터 레츠고! 피카츄·이브이", age: [5, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon", "피카츄"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo", "helper"],
    k: "공을 던져 포켓몬을 만나고 같이 길을 가는 놀이예요. 둘째가 들어와 같이 던질 수 있어요.",
    ca: ["TV에 연결해 하면 조이콘을 휘둘러 공을 던져요. 휴대 모드에서는 버튼으로 해요."],
  },
  "포켓몬스터 브릴리언트 다이아몬드・샤이닝 펄": {
    id: "pokemon_bdsp", n: "포켓몬스터 브릴리언트 다이아몬드·샤이닝 펄", age: [7, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "예전 신오 지방 이야기를 귀여운 그림으로 다시 만든 정통 포켓몬이에요.",
  },
  "Pokémon LEGENDS 아르세우스": {
    id: "pokemon_legends_arceus", n: "Pokémon LEGENDS 아르세우스", age: [8, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "옛날 들판에서 몰래 다가가 포켓몬을 잡고 도감을 채우는 탐험이에요.",
  },
  "Pokémon LEGENDS Z-A": {
    id: "pokemon_legends_za", n: "Pokémon LEGENDS Z-A", age: [8, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "도시를 돌아다니며 실시간으로 포켓몬 배틀을 하는 포켓몬이에요.",
  },
  "New 포켓몬 스냅": {
    id: "new_pokemon_snap", n: "New 포켓몬 스냅", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["adventure", "puzzle"], se: "T", v: "strict", co: ["solo"],
    k: "정해진 길을 타고 가며 포켓몬 사진을 찍는 놀이예요. 싸움이 없어요.",
  },
  "돌아온 명탐정 피카츄": {
    id: "detective_pikachu_returns", n: "돌아온 명탐정 피카츄", age: [8, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon", "피카츄"], st: ["adventure", "puzzle"], se: "T", v: "strict", co: ["solo"],
    k: "말하는 피카츄와 사건을 조사하는 추리 게임이에요. 읽을 글이 많아요.",
  },

  // ── Switch 2 ────────────────────────────────────────────────────────
  "마리오 카트 월드": {
    id: "mario_kart_world", n: "마리오 카트 월드", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마리오", "mario"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "스위치 2에서 짧게 한 판씩 달리는 카트 놀이예요. 코스 사이를 이어 달리는 넓은 세계도 있어요.",
    ca: [{ text: "자동 가속과 핸들 보조를 켜면 코스를 끝까지 달리기 쉬워요.", when: BEGINNER_KART }],
  },
  "동키콩 바난자": {
    id: "donkey_kong_bananza", n: "동키콩 바난자", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["동키콩"], st: ["adventure"], se: "O", v: "action", co: ["solo", "helper"],
    k: "스위치 2에서 주먹으로 길을 내며 탐험하는 놀이예요. 부모가 옆에서 도와줄 수 있어요.",
    ca: ["게임 안에서 돈을 쓰는 항목이 있어요."],
  },
  "커비의 에어 라이더": {
    id: "kirby_air_riders", n: "커비의 에어 라이더", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["커비", "kirby"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "커비가 별 모양 탈것을 타고 버튼 두 개로 달리는 경주예요. 한 판이 짧아요.",
  },
  "Nintendo Switch 2 웰컴 투어": {
    id: "switch2_welcome_tour", n: "Nintendo Switch 2 웰컴 투어", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle", "sports"], se: "S", v: "strict", co: ["solo"],
    k: "스위치 2의 기능을 짧은 체험과 퀴즈로 알아보는 안내 게임이에요.",
  },
  "마리오 테니스 피버": {
    id: "mario_tennis_fever", n: "마리오 테니스 피버", age: [6, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["마리오", "mario", "피치", "요시"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "스위치 2에서 마리오 친구들과 테니스로 겨뤄요.",
  },
  "요시와 신기한 도감": {
    id: "yoshi_mysterious_book", n: "요시와 신기한 도감", age: [4, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["요시", "마리오", "mario"], st: ["adventure", "puzzle"], se: "T", v: "cartoon", co: ["solo"],
    k: "그림책 속 생물들의 힘을 빌려 무대를 탐험하는 요시 모험이에요. 서두를 필요가 없어요.",
    ca: ["둘이 같이 하는 모드는 없어요."],
  },
  "Pokémon Pokopia": {
    id: "pokemon_pokopia", n: "Pokémon Pokopia", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["decorating", "creative"], se: "O", v: "strict", co: ["solo"], verify: ["co"],
    k: "메타몽이 포켓몬의 기술을 배워 땅을 고르고 집을 지으며 살 곳을 되살리는 생활 게임이에요. 싸움이 없어요.",
  },
  "스플래툰 레이더스": {
    id: "splatoon_raiders", n: "스플래툰 레이더스", age: [9, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["잉클링"], st: ["adventure"], se: "T", v: "action", co: ["solo"],
    k: "잉크 무기를 모으며 탐험 지역을 공략하는 스플래툰 모험이에요.",
    ca: ["같이 하기는 온라인으로만 돼요."],
  },
  "Nintendo Switch Sports Resort": {
    id: "switch_sports_resort", n: "닌텐도 스위치 스포츠 리조트", age: [6, 99], r: 1, c: "보통", ff: true, mo: true,
    ch: [], st: ["sports", "body"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "섬을 돌아다니며 양궁·탁구·농구 같은 종목을 조이콘을 움직여 하는 스포츠 모음이에요.",
    ca: ["휘두를 공간을 넉넉히 비우고, 손목 끈을 꼭 걸어 주세요."],
  },
  "스타폭스": {
    id: "star_fox", n: "스타폭스", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["폭스"], st: ["adventure"], se: "T", v: "action", co: ["solo", "helper"],
    k: "우주 비행기를 타고 정해진 길을 날며 적을 쏘는 슈팅이에요. 둘이 하면 한 명은 조종, 한 명은 조준해요.",
  },
  "젤다의 전설 시간의 오카리나": {
    id: "zelda_ocarina", n: "젤다의 전설 시간의 오카리나", age: [12, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["링크", "젤다"], st: ["adventure", "puzzle"], se: "O", v: "action", co: ["solo"],
    k: "스위치 2로 새로 만든 고전 젤다예요. 던전 퍼즐을 풀며 시간을 오가요.",
    ca: ["칼로 몬스터와 싸우고, 어두운 던전이 조금 무서울 수 있어요."],
  },

  // ── 서드파티 ────────────────────────────────────────────────────────
  "Minecraft": {
    id: "minecraft", n: "마인크래프트", age: [12, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["마인크래프트", "스티브"], st: ["creative", "decorating", "adventure"], se: "O", v: "action", co: ["solo", "helper", "party"],
    k: "블록을 캐고 쌓아 무엇이든 만드는 게임이에요. 크리에이티브 모드에서는 몬스터 없이 만들기만 해요.",
    ca: ["서바이벌 모드는 밤에 몬스터가 나와요. 마켓에서 돈을 쓰는 항목이 있어요."],
  },
  "Minecraft Dungeons": {
    id: "minecraft_dungeons", n: "마인크래프트 던전스", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마인크래프트"], st: ["adventure"], se: "T", v: "action", co: ["solo", "helper", "party"],
    k: "마인크래프트 세계에서 위에서 내려다보며 몬스터를 물리치는 모험이에요. 4명까지 같이 해요.",
  },
  "Minecraft Dungeons II": {
    id: "minecraft_dungeons_2", n: "마인크래프트 던전스 II", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["마인크래프트"], st: ["adventure"], se: "O", v: "action", co: ["solo", "helper", "party"],
    k: "넓어진 마인크래프트 세계를 돌며 몬스터를 물리치는 모험 2편이에요. 한 화면에서 4명까지 해요.",
  },
  "Overcooked! All You Can Eat": {
    id: "overcooked", n: "오버쿡드! 올 유 캔 잇", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: [], st: ["sports", "puzzle"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "정신없는 주방에서 손발을 맞춰 요리를 내는 협동 게임이에요. 1·2편이 다 들어 있어요.",
    ca: ["시간에 쫓기다 보면 서로 탓하며 다툴 수 있어요. 보조 모드로 시간을 늘릴 수 있어요."],
  },
  "Moving Out": {
    id: "moving_out", n: "무빙 아웃", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: [], st: ["sports", "puzzle"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "가구를 들어 트럭에 싣는 이삿짐 협동 게임이에요. 창문 밖으로 던져도 돼요.",
  },
  "Moving Out 2": {
    id: "moving_out_2", n: "무빙 아웃 2", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: [], st: ["sports", "puzzle"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "여러 세계를 오가며 이삿짐을 나르는 협동 게임 2편이에요.",
  },
  "Unravel Two": {
    id: "unravel_two", n: "언래블 투", age: [7, 99], r: 0, c: "보통", ff: true, mo: false,
    ch: [], st: ["puzzle", "adventure"], se: "T", v: "strict", co: ["solo", "helper"],
    k: "실로 이어진 털실 인형 둘이 서로 당기고 매달리며 길을 찾는 협동 퍼즐이에요.",
  },
  "It Takes Two": {
    id: "it_takes_two", n: "잇 테이크 투", age: [12, 99], r: 2, c: "어려움", ff: true, mo: false,
    ch: [], st: ["adventure", "puzzle"], se: "T", v: "action", co: ["helper"],
    k: "인형이 된 부부가 둘이서만 할 수 있는 협동 모험이에요. 장마다 놀이 방식이 바뀌어요.",
    ca: ["반드시 둘이 해야 해요. 부모의 이혼 이야기가 나오고, 무기로 싸우는 장면이 있어요."],
  },
  "휴먼: 폴 플랫": {
    id: "human_fall_flat", n: "휴먼: 폴 플랫", age: [6, 99], r: 0, c: "보통", ff: true, mo: false,
    ch: [], st: ["puzzle", "adventure"], se: "T", v: "strict", co: ["solo", "helper"],
    k: "흐물흐물한 인형을 움직여 물건을 잡고 오르며 길을 찾는 물리 퍼즐이에요. 넘어지는 게 웃겨요.",
  },
  "Untitled Goose Game": {
    id: "untitled_goose", n: "언타이틀드 구스 게임", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["거위"], st: ["puzzle", "adventure"], se: "T", v: "strict", co: ["solo", "helper"],
    k: "말썽꾸러기 거위가 되어 마을 사람들에게 장난을 치는 퍼즐이에요.",
  },
  "저스트 댄스 2024 에디션": {
    id: "just_dance_2024", n: "저스트 댄스 2024 에디션", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: true,
    ch: [], st: ["body", "music"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "화면 속 댄서를 따라 춤추는 한 곡짜리 댄스 게임이에요.",
    ca: ["더 많은 곡은 유료 구독이에요. 키즈 모드를 켜면 아이용 곡만 나와요."],
  },
  "소닉 슈퍼스타즈": {
    id: "sonic_superstars", n: "소닉 슈퍼스타즈", age: [6, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["소닉"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper", "party"],
    k: "옆으로 빠르게 달리는 고전 소닉을 4명까지 같이 하는 모험이에요.",
  },
  "소닉 컬러즈 얼티밋（Sonic Colors: Ultimate）": {
    id: "sonic_colors", n: "소닉 컬러즈 얼티밋", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["소닉"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo"],
    k: "우주 놀이공원을 소닉이 빠르게 달리는 모험이에요. 떨어지면 다시 이어 주는 기능이 있어요.",
  },
  "소닉 프론티어": {
    id: "sonic_frontiers", n: "소닉 프론티어", age: [9, 99], r: 2, c: "어려움", ff: false, mo: false,
    ch: ["소닉"], st: ["adventure"], se: "O", v: "cartoon", co: ["solo"],
    k: "넓은 섬을 자유롭게 달리며 수수께끼를 푸는 3D 소닉이에요.",
  },
  "소닉×섀도우 제너레이션즈": {
    id: "sonic_x_shadow", n: "소닉×섀도우 제너레이션즈", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: ["소닉", "섀도우"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo"],
    k: "소닉과 섀도우가 2D·3D 코스를 번갈아 달리는 모험이에요.",
  },
  "소닉 레이싱 크로스월드: Nintendo Switch 2 Edition": {
    id: "sonic_racing_crossworlds", n: "소닉 레이싱 크로스월드", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["소닉"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "스위치 2에서 소닉 친구들과 차를 타고 달리는 카트 레이싱이에요.",
  },
  "팀 소닉 레이싱": {
    id: "team_sonic_racing", n: "팀 소닉 레이싱", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["소닉"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "셋이 한 팀이 되어 서로 밀어 주며 달리는 소닉 카트 레이싱이에요.",
  },
  "LEGO® Harry Potter™ Collection": {
    id: "lego_harry_potter", n: "LEGO 해리 포터 컬렉션", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["레고", "해리 포터"], st: ["adventure", "puzzle"], se: "T", v: "action", co: ["solo", "helper"],
    k: "레고로 만든 호그와트에서 마법으로 물건을 부수고 조립하는 모험이에요. 해리 포터 일곱 권 이야기가 다 들어 있어요.",
  },
  "LEGO® Party!": {
    id: "lego_party", n: "LEGO 파티!", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["레고"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "레고 미니피겨로 보드판을 돌며 미니게임을 겨루는 파티 게임이에요.",
  },
  "LEGO® Voyagers": {
    id: "lego_voyagers", n: "LEGO 보이저스", age: [7, 99], r: 0, c: "보통", ff: true, mo: false,
    ch: ["레고"], st: ["puzzle", "adventure", "creative"], se: "T", v: "strict", co: ["helper"],
    k: "레고 블록 둘이 서로 붙잡고 조립하며 길을 여는 2인 협동 퍼즐이에요. 글이 없어요.",
    ca: ["반드시 둘이 해야 해요."],
  },
  "레고 무비 2 비디오게임": {
    id: "lego_movie_2", n: "레고 무비 2 비디오게임", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["레고"], st: ["adventure", "creative"], se: "T", v: "cartoon", co: ["solo", "helper"],
    k: "레고 무비 2 세계를 돌며 블록을 모아 조립하는 모험이에요.",
  },
  "레고 마블 슈퍼히어로즈 2": {
    id: "lego_marvel_2", n: "레고 마블 슈퍼히어로즈 2", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["레고", "마블"], st: ["adventure"], se: "T", v: "action", co: ["solo", "helper"],
    k: "레고로 된 마블 영웅들을 바꿔 가며 악당을 막는 모험이에요. 영웅이 아주 많이 나와요.",
  },
  "레고® 월드 [LEGO® Worlds]": {
    id: "lego_worlds", n: "레고 월드", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["레고"], st: ["creative", "decorating", "adventure"], se: "O", v: "cartoon", co: ["solo", "helper"],
    k: "레고 블록으로 땅과 건물을 마음대로 만드는 열린 세계예요.",
  },
  "SUPER BOMBERMAN R 2": {
    id: "super_bomberman_r2", n: "슈퍼 봄버맨 R 2", age: [6, 99], r: 1, c: "쉬움", ff: false, mo: false,
    ch: ["봄버맨"], st: ["sports", "puzzle"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "폭탄을 놓아 벽을 부수고 상대를 맞히는 짧은 대전이에요. 4명이 한 화면에서 해요.",
  },
  "뿌요뿌요™테트리스®２": {
    id: "puyo_tetris_2", n: "뿌요뿌요 테트리스 2", age: [7, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: [], st: ["puzzle", "sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "뿌요뿌요와 테트리스로 가족끼리 겨루는 퍼즐 대전이에요.",
  },
  "태고의 달인 쿵딱! 원더풀 페스티벌": {
    id: "taiko_wonderful_festival", n: "태고의 달인 원더풀 페스티벌", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["동이"], st: ["music", "sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "노래에 맞춰 북을 두드리는 리듬 게임이에요. 쉬운 난이도는 어린아이도 따라 해요.",
    ca: ["더 많은 곡은 유료 이용권이에요."],
  },
  "디즈니 일루전 아일랜드": {
    id: "disney_illusion_island", n: "디즈니 일루전 아일랜드", age: [5, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["미키", "디즈니"], st: ["adventure"], se: "T", v: "strict", co: ["solo", "helper", "party"],
    k: "미키와 친구들이 섬을 뛰어다니며 길을 넓혀 가는 모험이에요. 적을 공격하지 않고 피하기만 해요.",
  },
  "Hello Kitty Island Adventure": {
    id: "hello_kitty_island", n: "헬로키티 아일랜드 어드벤처", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["헬로키티", "산리오"], st: ["decorating", "adventure"], se: "O", v: "strict", co: ["solo"], verify: ["co"],
    k: "산리오 친구들과 섬을 꾸미고 선물을 주고받는 생활 모험이에요.",
  },
  "팩맨 월드 2 리팩（PAC-MAN WORLD 2 Re-PAC）": {
    id: "pacman_world_2", n: "팩맨 월드 2 리팩", age: [6, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["팩맨"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo"],
    k: "팩맨이 3D 세계를 뛰어다니는 모험이에요.",
  },
  "Slime Rancher: Plortable Edition": {
    id: "slime_rancher", n: "슬라임 랜처", age: [8, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["슬라임"], st: ["decorating", "adventure"], se: "O", v: "strict", co: ["solo"],
    k: "말랑한 슬라임을 빨아들여 농장에서 키우는 1인칭 목장 게임이에요.",
  },
  "목장이야기 Welcome! 원더풀 라이프": {
    id: "story_of_seasons_wonderful_life", n: "목장이야기 Welcome! 원더풀 라이프", age: [8, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["decorating"], se: "O", v: "strict", co: ["solo"],
    k: "시골 목장에서 농사짓고 동물을 키우며 여러 해를 사는 생활 게임이에요.",
  },
  "드래곤 퀘스트 I & II HD-2D Remake": {
    id: "dragon_quest_1_2", n: "드래곤 퀘스트 I & II HD-2D", age: [9, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["슬라임"], st: ["adventure"], se: "O", v: "action", co: ["solo"],
    k: "차례대로 싸우는 고전 RPG 두 편을 새로 만들었어요. 대사가 많아요.",
  },
  "Fitness Boxing 3: Your Personal Trainer": {
    id: "fitness_boxing_3", n: "피트니스 복싱 3", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: true,
    ch: [], st: ["body", "music"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "음악에 맞춰 조이콘을 쥐고 펀치를 내미는 운동 게임이에요. 상대와 싸우지는 않아요.",
  },
  "데이브 더 다이버 (DAVE THE DIVER)": {
    id: "dave_the_diver", n: "데이브 더 다이버", age: [12, 99], r: 2, c: "보통", ff: true, mo: false,
    ch: ["데이브"], st: ["adventure", "decorating"], se: "O", v: "action", co: ["solo"],
    k: "낮에는 바다에서 물고기를 잡고 밤에는 초밥집을 운영하는 게임이에요.",
    ca: ["작살·총으로 물고기를 잡아요."],
  },
  "옛날 옛적에 괴혼": {
    id: "katamari_once_upon", n: "옛날 옛적에 괴혼", age: [5, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["왕자"], st: ["puzzle", "adventure"], se: "S", v: "strict", co: ["solo"], verify: ["co"],
    k: "공을 굴려 물건을 붙이며 점점 크게 만드는 엉뚱한 게임이에요. 한 판이 짧아요.",
  },
  "Fall Guys": {
    id: "fall_guys", n: "폴 가이즈", age: [7, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["폴 가이즈"], st: ["sports"], se: "S", v: "cartoon", co: ["solo"], verify: ["co"],
    k: "젤리 같은 캐릭터들이 장애물 코스를 넘어지며 통과하는 짧은 대결이에요.",
    ca: ["온라인 전용이라 인터넷이 필요하고, 다른 나라 사람들과 겨뤄요.", "무료지만 게임 안에서 옷을 사는 항목이 있어요."],
  },

  // ── 키즈 IP ─────────────────────────────────────────────────────────
  "뽀로로 대운동회 (Pororo Sports Day)": {
    id: "pororo_sports_day", n: "뽀로로 대운동회", age: [3, 8], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["뽀로로"], st: ["sports"], se: "S", v: "strict", co: ["solo", "helper", "party"], verify: ["co", "age"],
    k: "뽀로로 친구들과 달리기·공 던지기 같은 짧은 운동회 종목을 하는 게임이에요.",
  },
  "블루이: 비디오 게임": {
    id: "bluey_videogame", n: "블루이: 비디오 게임", age: [3, 8], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["블루이"], st: ["adventure"], se: "T", v: "strict", co: ["solo", "helper", "party"],
    k: "블루이네 집과 동네를 돌아다니며 애니메이션 속 놀이를 하는 게임이에요.",
    ca: ["금방 끝나는 짧은 게임이에요."],
  },
  "퍼피 구조대™: 디노 월드": {
    id: "paw_patrol_dino_world", n: "퍼피 구조대: 디노 월드", age: [4, 8], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["퍼피 구조대"], st: ["adventure"], se: "T", v: "strict", co: ["solo", "helper"], verify: ["co"],
    k: "퍼피 구조대가 공룡 섬에서 탈것을 바꿔 타며 구조 임무를 하는 모험이에요.",
  },
  "짱구는 못 말려『탄광마을의 흰둥이』": {
    id: "shinchan_coal_town", n: "짱구는 못 말려 탄광마을의 흰둥이", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["짱구"], st: ["decorating", "adventure"], se: "O", v: "strict", co: ["solo"],
    k: "짱구가 시골 탄광마을에서 곤충을 잡고 밭을 가꾸며 여름을 보내는 생활 모험이에요.",
  },
  "짱구는 못말려! 나와 박사의 여름 방학 ~끝나지 않는 7일간의 여행~": {
    id: "shinchan_summer", n: "짱구는 못말려! 나와 박사의 여름 방학", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["짱구"], st: ["decorating", "adventure"], se: "O", v: "strict", co: ["solo"],
    k: "짱구가 시골에서 곤충 채집·낚시를 하며 일주일을 보내는 여름 방학 게임이에요.",
  },
  "도라에몽 진구의 목장이야기 대자연의 왕국과 모두의 집": {
    id: "doraemon_story_of_seasons", n: "도라에몽 진구의 목장이야기 대자연의 왕국", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["도라에몽"], st: ["decorating"], se: "O", v: "strict", co: ["solo"],
    k: "진구가 농사짓고 동물을 키우며 마을 사람들과 지내는 목장 생활 게임이에요.",
  },
  "다마고치 원더 샵": {
    id: "tamagotchi_wonder_shop", n: "다마고치 원더 샵", age: [5, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["다마고치"], st: ["decorating"], se: "S", v: "strict", co: ["solo"], verify: ["co"],
    k: "다마고치 손님에게 가게 일을 해 주는 짧은 미니게임 모음이에요.",
  },
  "헬로키티 파티 랜드": {
    id: "hello_kitty_party_land", n: "헬로키티 파티 랜드", age: [4, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["헬로키티", "산리오"], st: ["sports"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "산리오 친구들과 보드판을 돌며 쉬운 미니게임을 같이 하는 파티예요. 겨루기보다 협동이 많아요.",
  },

  // ── B · 유아·저연령 ────────────────────────────────────────────────
  "Pokémon Café ReMix": {
    id: "pokemon_cafe_remix", n: "Pokémon Café ReMix", age: [4, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon", "피카츄"], st: ["puzzle"], se: "S", v: "strict", co: ["solo"],
    k: "화면을 손가락으로 문질러 같은 그림을 모으는 포켓몬 카페 퍼즐이에요.",
    ca: ["휴대 모드에서 화면을 직접 만져서 해요. 무료지만 게임 안에서 돈을 쓰는 항목이 있어요."],
  },
  "Pokémon Friends": {
    id: "pokemon_friends", n: "Pokémon Friends", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["포켓몬", "pokemon"], st: ["puzzle", "decorating"], se: "S", v: "strict", co: ["solo"],
    k: "짧은 두뇌 퍼즐을 풀어 포켓몬 인형을 만들고 방을 꾸미는 게임이에요.",
    ca: ["추가 퍼즐은 유료로 사는 방식이에요."],
  },
  "Bluey's Quest For The Gold Pen": {
    id: "bluey_gold_pen", n: "블루이: 황금 펜을 찾아서", age: [3, 8], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["블루이"], st: ["adventure", "puzzle"], se: "T", v: "strict", co: ["solo"],
    k: "블루이와 빙고가 손으로 그린 세계를 위에서 내려다보며 물건을 모으는 모험이에요.",
    ca: ["둘이 같이 하는 모드는 없어요."],
  },
  "기간토사우루스 더 게임 (Gigantosaurus The Game)": {
    id: "gigantosaurus", n: "기간토사우루스 더 게임", age: [4, 8], r: 0, c: "쉬움", ff: true, mo: false,
    ch: ["공룡"], st: ["adventure", "racing"], se: "T", v: "cartoon", co: ["solo", "helper", "party"], verify: ["co"],
    k: "아기 공룡들이 정글을 탐험하고 경주도 하는 유아용 모험이에요.",
  },
  "The Smurfs - Dreams": {
    id: "smurfs_dreams", n: "개구쟁이 스머프: 드림즈", age: [5, 99], r: 1, c: "보통", ff: true, mo: false,
    ch: ["스머프"], st: ["adventure"], se: "T", v: "cartoon", co: ["solo", "helper"], verify: ["co"],
    k: "스머프가 꿈속 세계를 뛰어다니는 3D 모험이에요.",
  },
  "산리오캐릭터즈 마법 술래잡기": {
    id: "sanrio_magic_tag", n: "산리오캐릭터즈 마법 술래잡기", age: [5, 10], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["헬로키티", "산리오"], st: ["sports"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "산리오 캐릭터마다 다른 마법을 쓰며 술래를 피하는 술래잡기예요. 한 판이 짧아요.",
  },

  // ── B · 싸움 없음 ──────────────────────────────────────────────────
  "열일하는 UFO": {
    id: "ufo_at_work", n: "열일하는 UFO", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "작은 UFO가 집게로 물건을 옮기는 짧은 미션 모음이에요. 둘이 같이 할 수 있어요.",
  },
  "Good Job!": {
    id: "good_job", n: "Good Job!", age: [6, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "사장님 아들이 되어 사무실 물건을 옮기는 퍼즐이에요. 부숴도 되고 조심해도 돼요.",
  },
  "Chicory: A Colorful Tale": {
    id: "chicory", n: "치커리: 컬러풀 테일", age: [8, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["adventure", "creative", "puzzle"], se: "T", v: "strict", co: ["solo", "helper"],
    k: "색이 사라진 세상을 붓으로 칠하며 다니는 색칠 모험이에요. 둘째는 붓을 같이 들 수 있어요.",
    ca: ["주인공이 자신감을 잃는 이야기가 나와요."],
  },
  "TOEM": {
    id: "toem", n: "TOEM", age: [7, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["adventure", "puzzle"], se: "T", v: "strict", co: ["solo"],
    k: "흑백 세상을 여행하며 사진을 찍어 사람들의 부탁을 들어주는 모험이에요.",
  },
  "목장이야기 Let's! 바람의 그랜드 바자르": {
    id: "story_of_seasons_bazaar", n: "목장이야기 Let's! 바람의 그랜드 바자르", age: [8, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["decorating"], se: "O", v: "strict", co: ["solo"],
    k: "농사지은 것을 장터에서 팔며 마을을 살리는 목장 생활 게임이에요.",
  },
  "디즈니 매지컬 월드 2: 인챈티드 에디션": {
    id: "disney_magical_world_2", n: "디즈니 매지컬 월드 2", age: [6, 99], r: 2, c: "쉬움", ff: true, mo: false,
    ch: ["미키", "디즈니"], st: ["decorating", "adventure"], se: "O", v: "cartoon", co: ["solo"], verify: ["co"],
    k: "디즈니 캐릭터들이 사는 마을에서 카페를 운영하고 옷을 꾸미는 생활 게임이에요.",
  },
  "Townscaper": {
    id: "townscaper", n: "타운스케이퍼", age: [4, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["creative", "decorating"], se: "S", v: "strict", co: ["solo"],
    k: "물 위를 눌러 알록달록한 집을 쌓아 마을을 만드는 장난감 같은 게임이에요. 목표도 글도 없어요.",
  },

  // ── B · 퍼즐 ───────────────────────────────────────────────────────
  "BOXBOY! + BOXGIRL!(박스보이! + 박스걸!)": {
    id: "boxboy", n: "박스보이! + 박스걸!", age: [7, 99], r: 0, c: "보통", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "T", v: "strict", co: ["solo", "helper"],
    k: "몸에서 상자를 뽑아 다리를 놓고 길을 만드는 짧은 퍼즐이에요. 둘이 하는 모드도 있어요.",
  },
  "Dorfromantik": {
    id: "dorfromantik", n: "도프로맨틱", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle", "decorating"], se: "S", v: "strict", co: ["solo"],
    k: "육각형 땅 조각을 이어 붙여 숲과 마을을 넓혀 가는 차분한 퍼즐이에요.",
  },
  "Mini Motorways": {
    id: "mini_motorways", n: "미니 모터웨이", age: [8, 99], r: 0, c: "쉬움", ff: false, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo"],
    k: "집과 건물 사이에 길을 그려 차가 막히지 않게 하는 퍼즐이에요.",
  },
  "Tetris® Effect: Connected": {
    id: "tetris_effect", n: "테트리스 이펙트: 커넥티드", age: [7, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle", "music"], se: "S", v: "strict", co: ["solo"],
    k: "음악과 빛이 함께 움직이는 테트리스예요. 편하게 하는 모드가 있어요.",
  },
  "PICROSS S CLIMAX": {
    id: "picross_s_climax", n: "피크로스 S CLIMAX", age: [8, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "숫자 힌트를 보고 칸을 칠해 그림을 완성하는 네모로직 퍼즐이에요.",
  },

  // ── B · 몸으로 놀기 ────────────────────────────────────────────────
  "Jump Rope Challenge": {
    id: "jump_rope_challenge", n: "줄넘기 챌린지", age: [5, 99], r: 0, c: "쉬움", ff: true, mo: true,
    ch: [], st: ["body"], se: "S", v: "strict", co: ["solo", "helper"],
    k: "조이콘을 쥐고 제자리에서 뛰며 줄넘기를 하는 무료 운동 게임이에요.",
  },
  "Disney 미라니스 피트니스": {
    id: "disney_miraness_fitness", n: "Disney 미라니스 피트니스", age: [7, 99], r: 1, c: "쉬움", ff: true, mo: true,
    ch: ["미키", "디즈니"], st: ["body", "music"], se: "S", v: "strict", co: ["solo"],
    k: "미키와 함께 춤·복싱 동작으로 몸을 움직이는 운동 게임이에요.",
  },

  // ── B · 짧은 판·파티 ───────────────────────────────────────────────
  "ARMS": {
    id: "arms", n: "ARMS", age: [8, 99], r: 1, c: "보통", ff: false, mo: false,
    ch: [], st: ["sports", "body"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "늘어나는 팔로 펀치를 날리는 대전이에요. 조이콘을 휘두르거나 버튼으로 해요.",
  },
  "Garfield Kart 2 - All You Can Drift": {
    id: "garfield_kart_2", n: "가필드 카트 2", age: [5, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["가필드"], st: ["sports", "racing"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "가필드와 친구들이 달리는 쉬운 카트 레이싱이에요.",
  },
  "Rabbids 서유기: 광란의 파티": {
    id: "rabbids_party_of_legends", n: "래비드 서유기: 광란의 파티", age: [6, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: ["래비드"], st: ["sports"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "엉뚱한 래비드들과 짧은 미니게임으로 겨루는 파티 게임이에요.",
  },
  "MONOPOLY®": {
    id: "monopoly", n: "모노폴리", age: [8, 99], r: 1, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "O", v: "strict", co: ["solo", "helper", "party"],
    k: "보드게임 모노폴리를 화면에서 하는 게임이에요. 땅을 사고 통행료를 받아요.",
    ca: ["한 판이 길어요. 시간을 정해 두고 하세요."],
  },
  "UNO": {
    id: "uno", n: "UNO", age: [6, 99], r: 0, c: "쉬움", ff: true, mo: false,
    ch: [], st: ["puzzle"], se: "S", v: "strict", co: ["solo", "helper", "party"],
    k: "카드게임 우노를 가족이 한 화면에서 하는 게임이에요.",
  },
  "PAC-MAN MUSEUM+": {
    id: "pacman_museum", n: "팩맨 뮤지엄+", age: [6, 99], r: 0, c: "쉬움", ff: false, mo: false,
    ch: ["팩맨"], st: ["puzzle"], se: "S", v: "cartoon", co: ["solo", "helper", "party"],
    k: "고전 팩맨 게임 14개를 모은 오락실 컬렉션이에요. 한 판이 짧아요.",
  },
};
