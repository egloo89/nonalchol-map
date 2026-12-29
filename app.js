// =====================================================
// 논알콜 맥주 술집 맵 - 카카오맵 버전
// =====================================================

let map = null;
let markers = [];
let infoOverlays = [];
let infoOverlayMap = new Map(); // place.id → CustomOverlay
let places = [];
let currentInfoWindow = null;
let geocoderResult = null;
let currentPoiPlace = null;
const selectedFilters = {
  kind: new Set(),
  brand: new Set(),
  region: new Set(),
  venue: new Set(),
};
let filtersExpanded = false;
let currentSearch = "";
let currentUser = null; // { uid, nickname }
let hasFitBounds = false; // 첫 로드 시 마커 범위 자동 조정 여부
let userLocationOverlay = null; // 현재 위치 파란 원 마커
let userLatLng = null; // 현재 위치 버튼으로 찾은 내 위치 (목록 거리 표시용)
let clusterer = null; // 가까운 NON 마커를 숫자 원으로 묶는다
let lastFiltered = []; // 필터·검색을 통과한 가게 (목록을 지도 화면에 맞춰 다시 그릴 때 사용)
let activePlaceId = null;
let allPlacesRaw = [];          // 숨김 처리 전 전체 가게 (Firestore + 코드에 든 가게)
let hiddenPlaceIds = new Set(); // 운영자가 '지도에서 숨기기' 한 가게 (폐업 등)
// 프리미엄 가게 (premium/{가게ID}): 강조 핀·인증 배지·사진·이벤트 문구·목록 맨 위. 기간(until)이 지난 건 무시한다.
let premiumById = new Map();
const isPremium = (p) => !!(p && premiumById.has(String(p.id)));
// 가게 하나를 공유한 링크(?place=가게ID)로 들어오면 그 가게를 바로 연다
const LINKED_PLACE_ID = (() => { try { return new URL(location.href).searchParams.get("place"); } catch (e) { return null; } })();
// ─── 찜한 가게 ───
// 기본은 이 기기(localStorage)에 저장한다. 구글 로그인 사용자는 favs/{uid} 문서에도 저장해 폰을 바꿔도 남는다.
// (카카오·네이버 로그인은 Firebase 인증이 아니라서 서버 규칙으로 본인 확인을 할 수 없다 → 기기에만 저장)
const FAV_KEY = "nam_favs";
const FAV_MAX = 500;
let favOnly = false;
let favIds = new Set((() => {
  try {
    const a = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
    return Array.isArray(a) ? a.filter((x) => typeof x === "string" && x.length > 0 && x.length <= 128).slice(0, FAV_MAX) : [];
  } catch (e) { return []; }
})());
let lastNonMarkerClick = 0; // NON 마커 클릭 시각 (맵 클릭 이벤트 중복 방지)
let isMapBlocked = false;
let scheduleMapLayout = function () {};
let mapAdjusting = false;

const NON_PIN_WIDTH_PX = 31;
const NON_PIN_HEIGHT_PX = 37;
const MIN_MAP_EDGE_PX = 1;
const MAP_READY_FALLBACK_MS = 8000;

const BRANDS = [
  "논알콜 맥주 (종류 무관)",
  "논알콜 칵테일 (종류 무관)",
  "논알콜 와인 (종류 무관)",
  "카스 제로 (0.0)",
  "하이네켄 제로 (0.0)",
  "하이트 제로 (0.00)",
  "테라 제로 (0.00)",
  "클라우드 클리어 제로",
  "버드와이저 제로",
  "칼스버그 0.0",
  "코로나 선플로우 (Sunbrew)",
  "에르딩거 알코올프리",
  "파울라너 알코올프리",
  "바이엔슈테판 알코올프리",
  "칭따오 논알콜",
  "아사히 드라이 제로",
  "산 미구엘 0.0",
  "레페 브뤼 논알콜",
  "기타",
];

const BRAND_ICONS = {
  "전체": "🍺",
  "논알콜 맥주 (종류 무관)": "🍻",
  "논알콜 칵테일 (종류 무관)": "🍹",
  "논알콜 와인 (종류 무관)": "🍷",
  "논알콜 하이볼 (종류 무관)": "🥃",
  "논알콜 사와 (종류 무관)": "🍋",
  "하이트 제로 (0.00)": "🟠",
  "테라 제로 (0.00)": "🌱",
  "카스 제로 (0.0)": "🔵",
  "클라우드 클리어 제로": "🟡",
  "하이네켄 제로 (0.0)": "🟢",
  "버드와이저 제로": "🔴",
  "칼스버그 0.0": "🟣",
  "코로나 선플로우 (Sunbrew)": "🌟",
  "에르딩거 알코올프리": "⚪",
  "파울라너 알코올프리": "🔷",
  "바이엔슈테판 알코올프리": "🏔️",
  "칭따오 논알콜": "🟤",
  "아사히 드라이 제로": "🔶",
  "산 미구엘 0.0": "🌊",
  "레페 브뤼 논알콜": "🍶",
  "기타": "➕",
};

// 브랜드별 태그 배경·글자·테두리 색상
const BRAND_COLORS = {
  "논알콜 맥주 (종류 무관)":      { bg: "#fef3c7", color: "#92400e", border: "#fcd34d" },
  "논알콜 칵테일 (종류 무관)":    { bg: "#f3e8ff", color: "#6b21a8", border: "#d8b4fe" },
  "논알콜 와인 (종류 무관)":      { bg: "#fce7f3", color: "#9d174d", border: "#f9a8d4" },
  "논알콜 하이볼 (종류 무관)":    { bg: "#fef3e2", color: "#9a5b13", border: "#f5c27a" },
  "논알콜 사와 (종류 무관)":      { bg: "#f7fee7", color: "#3f6212", border: "#bef264" },
  "카스 제로 (0.0)":             { bg: "#dbeafe", color: "#1e40af", border: "#93c5fd" },
  "하이네켄 제로 (0.0)":          { bg: "#dcfce7", color: "#166534", border: "#86efac" },
  "하이트 제로 (0.00)":           { bg: "#ffedd5", color: "#9a3412", border: "#fdba74" },
  "테라 제로 (0.00)":             { bg: "#e7f8ef", color: "#0f5132", border: "#34d399" },
  "클라우드 클리어 제로":          { bg: "#fef9c3", color: "#854d0e", border: "#fde047" },
  "버드와이저 제로":               { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5" },
  "칼스버그 0.0":                  { bg: "#ede9fe", color: "#5b21b6", border: "#c4b5fd" },
  "코로나 선플로우 (Sunbrew)":     { bg: "#fef3c7", color: "#78350f", border: "#fbbf24" },
  "에르딩거 알코올프리":           { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1" },
  "파울라너 알코올프리":           { bg: "#e0f2fe", color: "#075985", border: "#7dd3fc" },
  "바이엔슈테판 알코올프리":       { bg: "#f0fdf4", color: "#14532d", border: "#6ee7b7" },
  "칭따오 논알콜":                 { bg: "#ecfeff", color: "#164e63", border: "#67e8f9" },
  "아사히 드라이 제로":            { bg: "#fff7ed", color: "#c2410c", border: "#fb923c" },
  "산 미구엘 0.0":                 { bg: "#f0fdfa", color: "#134e4a", border: "#5eead4" },
  "레페 브뤼 논알콜":              { bg: "#fdf2f8", color: "#831843", border: "#f0abfc" },
  "기타":                          { bg: "#f8fafc", color: "#64748b", border: "#e2e8f0" },
};

const BEER_PRODUCTS = new Set([
  "카스 제로 (0.0)",
  "하이네켄 제로 (0.0)",
  "하이트 제로 (0.00)",
  "테라 제로 (0.00)",
  "클라우드 클리어 제로",
  "버드와이저 제로",
  "칼스버그 0.0",
  "코로나 선플로우 (Sunbrew)",
  "에르딩거 알코올프리",
  "파울라너 알코올프리",
  "바이엔슈테판 알코올프리",
  "칭따오 논알콜",
  "아사히 드라이 제로",
  "산 미구엘 0.0",
]);

const DRINK_KINDS = [
  { id: "beer", label: "논알콜 맥주", icon: "🍺" },
  { id: "wine", label: "논알콜 와인", icon: "🍷" },
  { id: "cocktail", label: "칵테일·하이볼", icon: "🍹" },
  { id: "sawa", label: "사와", icon: "🍋" },
];

const GENERIC_BRANDS = new Set([
  "논알콜 맥주 (종류 무관)",
  "논알콜 와인 (종류 무관)",
  "논알콜 칵테일 (종류 무관)",
  "논알콜 사와 (종류 무관)",
  "논알콜 하이볼 (종류 무관)",
]);

// 한국 술집은 바(칵테일이 주메뉴) / 펍(호프·맥주집) / 이자카야·포차 / 요리주점·술집으로 나눈다
const VENUE_TYPES = [
  { id: "bar", label: "바", icon: "🍸" },
  { id: "hof", label: "펍", icon: "🍺" },
  { id: "izakaya", label: "이자카야·포차", icon: "🏮" },
  { id: "jujeom", label: "요리주점·술집", icon: "🍶" },
  { id: "restaurant", label: "식당", icon: "🍽️" },
  { id: "cafe", label: "카페", icon: "☕" },
  { id: "shop", label: "판매점", icon: "🏪" },
];

// 카카오 업종 또는 기사로 종류가 확인된 기존 가게만 적는다.
const VENUE_BY_NAME = {
  "야키토리고우": "bar",
  "야몽야몽": "restaurant",
  "로우샹로우": "restaurant",
  "연남마실": "bar",
  "맥주는 별책부록": "restaurant",
  "카페 물리노": "cafe",
  "232Seoul": "bar",
  "와이낫 칵테일바": "bar",
  "Artist Bottle Club": "shop",
  "NOLO!": "bar",
  "오늘하루이야기": "bar",
  "베를리너 부어스트": "restaurant",
  "Perlen": "cafe",
  "선유혼합음료": "cafe",
};

// 주소에 시·도가 없는 기존 가게. 카카오 coord2regioncode 결과.
const REGION_BY_NAME = {
  "야몽야몽": "서울",
  "로우샹로우": "서울",
  "맥주는 별책부록": "서울",
  "베를리너 부어스트": "서울",
};

const SIDO_PREFIXES = [
  ["서울", "서울"],
  ["부산", "부산"],
  ["대구", "대구"],
  ["인천", "인천"],
  ["광주", "광주"],
  ["대전", "대전"],
  ["울산", "울산"],
  ["세종", "세종"],
  ["제주", "제주"],
  ["경기", "경기"],
  ["강원", "강원"],
  ["충청북", "충북"],
  ["충북", "충북"],
  ["충청남", "충남"],
  ["충남", "충남"],
  ["전북", "전북"],
  ["전라북", "전북"],
  ["전라남", "전남"],
  ["전남", "전남"],
  ["경상북", "경북"],
  ["경북", "경북"],
  ["경상남", "경남"],
  ["경남", "경남"],
];

function parseSido(address) {
  const compact = String(address || "").replace(/\s/g, "");
  for (const [prefix, label] of SIDO_PREFIXES) {
    if (compact.startsWith(prefix)) return label;
  }
  return "";
}

function placeKey(place) {
  return String(place.name || "").replace(/\s+/g, "").toLowerCase();
}

function placeKindIds(place) {
  const ids = new Set(place.kinds || []);
  (place.brands || []).forEach((brand) => {
    if (brand.includes("사와")) ids.add("sawa");
    else if (brand.includes("와인")) ids.add("wine");
    else if (brand.includes("칵테일") || brand.includes("하이볼")) ids.add("cocktail");
    else if (brand.includes("맥주") || BEER_PRODUCTS.has(brand)) ids.add("beer");
  });
  return ids;
}

// 가게 종류(바·펍/식당/카페/판매점): 저장된 값 → 이름 목록 → 이름·설명 낱말로 추정
const VENUE_RULES = [
  ["shop", /바틀\s?숍|보틀\s?숍|bottle\s?shop|리쿼|liquor|주류\s?(판매|전문점|마트)|마트|편의점|판매점|맥주직판점/i],
  ["bar", /펍|pub|호프|포차|이자카야|주점|술집|칵테일|와인\s?바|위스키|하이볼\s?바|\bbar\b|[가-힣a-z]바$|바\s|탭하우스|taproom|생활맥주|브루어리|brewery|비어(바|홀|펍)?/i],
  ["cafe", /카페|cafe|café|커피|coffee|베이커리|bakery|브런치|디저트|티하우스|tea\s?house/i],
  ["restaurant", /식당|레스토랑|restaurant|치킨|피자|고기|갈비|삼겹|국밥|횟집|이탈리안|양식|일식|중식|한식|돈까스|돈가스|라멘|버거|바베큐|bbq|스테이크|비스트로|bistro|오마카세|야키토리|꼬치|분식|족발|곱창/i],
];
const IZAKAYA_RE = /이자카야|izakaya|포차|포장마차|오뎅바|야키토리|꼬치|쿠시|토리|선술집|사케|간빠이|칸빠이|居酒屋|酒場|焼鳥|나카스|로바타/i;
const HOF_RE = /호프|펍|pub|맥주|비어|beer|탭하우스|taproom|브루|brew|생활맥주|대포|치킨|크래프트|craft|ale|ipa/i;
const JUJEOM_RE = /요리주점|주점|술집|주막|막걸리|전통주|한잔|酒|다이닝|dining|이터리|bistro|비스트로/i;
const BAR_NAME_RE = /칵테일|cocktail|목테일|모크테일|mocktail|와인\s?바|위스키|whisky|whiskey|라운지|lounge|스피크이지|혼술바|몰트|\bbar\b|[가-힣a-z]바(\s|$)|^바\s/i;
const BAR_DESC_RE = /칵테일\s?(바|전문)|바텐더|시그니처 칵테일|칵테일을\s?주|와인\s?바|위스키\s?바|라운지|호텔.{0,6}바|루프탑\s?바|스피크이지|목테일|모크테일|기능성 칵테일|혼술바/i;
// 술집을 바 / 호프·펍 / 이자카야·포차 / 요리주점·술집으로 나눈다. 애매하면 요리주점·술집
function pubKind(text) {
  if (IZAKAYA_RE.test(text)) return "izakaya";
  if (HOF_RE.test(text)) return "hof";
  if (JUJEOM_RE.test(text)) return "jujeom";
  return "";
}
function splitBarPub(place) {
  const name = String(place.name || ""), desc = String(place.description || "");
  const byName = pubKind(name);
  if (byName) return byName;
  if (BAR_NAME_RE.test(name)) return "bar";
  if (BAR_DESC_RE.test(desc)) return "bar";
  const byDesc = pubKind(desc);
  if (byDesc) return byDesc;
  const kinds = placeKindIds(place);
  if ((kinds.has("cocktail") || kinds.has("wine")) && !kinds.has("beer")) return "bar";
  return "jujeom";
}
function placeVenue(place) {
  let v = "";
  if (VENUE_TYPES.some((venue) => venue.id === place.venueType)) v = place.venueType;
  else if (VENUE_BY_NAME[place.name]) v = VENUE_BY_NAME[place.name];
  else {
    const name = String(place.name || ""), desc = String(place.description || "");
    // 이름이 더 정확하므로 이름을 먼저 보고, 없으면 설명을 본다
    outer: for (const text of [name, desc]) {
      for (const [id, re] of VENUE_RULES) if (re.test(text)) { v = id; break outer; }
    }
  }
  return v === "bar" || v === "pub" ? splitBarPub(place) : v;
}

function venueTagHtml(place) {
  const venue = VENUE_TYPES.find((v) => v.id === placeVenue(place));
  return venue ? `<span class="venue-tag venue-${venue.id}">${venue.icon} ${escapeHtml(venue.label)}</span>` : "";
}

function placeRegion(place) {
  return place.region || parseSido(place.address) || REGION_BY_NAME[place.name] || "";
}

function hasActiveFilter() {
  return selectedFilters.kind.size > 0
    || selectedFilters.brand.size > 0
    || selectedFilters.region.size > 0
    || selectedFilters.venue.size > 0
    || favOnly
    || Boolean(currentSearch);
}

function brandTagHtml(brand) {
  const c = BRAND_COLORS[brand];
  const style = c
    ? `style="background:${c.bg};color:${c.color};border-color:${c.border}"`
    : "";
  return `<span class="brand-tag" ${style}>${escapeHtml(brand)}</span>`;
}

function initFirebase() {
  if (window.db) return true; // 이미 초기화됨 (중복 호출 방지)
  if (!window.firebase) {
    showMapMessage("Firebase 라이브러리를 불러오지 못했습니다.", true);
    return false;
  }
  try {
    if (!firebase.apps || firebase.apps.length === 0) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    window.db = firebase.firestore();
    initAuth();
    return true;
  } catch (e) {
    showMapMessage("Firebase 설정 오류: firebase-config.js의 설정값을 확인해 주세요.", true);
    console.error(e);
    return false;
  }
}

// ─── 인증 ──────────────────────────────────────────

const EXTERNAL_USER_KEY = "nonUser"; // localStorage: 카카오/네이버 등 클라이언트 로그인

function initAuth() {
  const auth = firebase.auth();

  // 카카오 SDK 초기화 (지도 SDK와 동일한 JS 키 사용)
  if (window.Kakao && typeof KAKAO_MAP_KEY !== "undefined" && !Kakao.isInitialized()) {
    try { Kakao.init(KAKAO_MAP_KEY); } catch (e) { console.warn("Kakao init 실패", e); }
  }
  // 카카오 로그인 리다이렉트 복귀 처리
  handleKakaoRedirect();
  // 네이버 로그인 SDK 초기화 + 콜백 처리
  initNaver();

  auth.onAuthStateChanged(async (user) => {
    if (user) {
      // 구글 로그인 사용자
      syncFavsFromCloud(user.uid);
      const doc = await db.collection("users").doc(user.uid).get();
      if (doc.exists && doc.data().nickname) {
        currentUser = { uid: user.uid, nickname: doc.data().nickname, photoURL: user.photoURL || "", email: user.email || "" };
        updateAuthUI(currentUser.nickname, currentUser.photoURL);
      } else {
        currentUser = { uid: user.uid, email: user.email || "" };
        showNicknameModal(user);
      }
    } else {
      // 구글 미로그인 → 클라이언트(카카오/네이버) 로그인 복원
      const ext = loadExternalUser();
      if (ext) {
        currentUser = ext;
        updateAuthUI(ext.nickname, ext.photoURL);
      } else {
        currentUser = null;
        updateAuthUI(null);
      }
    }
  });

  document.getElementById("btn-login")?.addEventListener("click", openAuthModal);
  document.getElementById("btn-logout")?.addEventListener("click", logout);
  document.getElementById("auth-modal-close")?.addEventListener("click", closeAuthModal);
  document.getElementById("auth-modal-overlay")?.addEventListener("click", (e) => {
    if (e.target === e.currentTarget) closeAuthModal();
  });

  // 구글 로그인
  document.getElementById("btn-google-login")?.addEventListener("click", async () => {
    setAuthError("");
    try {
      await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
      closeAuthModal();
    } catch (e) {
      setAuthError(getAuthErrorMsg(e.code));
    }
  });

  // 카카오 로그인
  document.getElementById("btn-kakao-login")?.addEventListener("click", kakaoLogin);

  // 네이버 로그인
  document.getElementById("btn-naver-login")?.addEventListener("click", naverLogin);
}

// ─── 카카오 로그인 ─────────────────────────────────
// 1) 브라우저: JavaScript 키(KAKAO_MAP_KEY, 도메인 제한됨)로 Kakao.Auth.authorize → 인가 코드
// 2) 서버(/api/kakao-token): REST API 키 + 클라이언트 시크릿으로 토큰 발급 (키는 Vercel 환경변수에만 있음)
// REST API 키는 브라우저 코드·저장소에 두지 않는다.
const KAKAO_STATE_KEY = "kakaoState";

function kakaoRedirectUri() {
  // 서버(api/kakao-token.js)의 허용 목록과 카카오 콘솔 Redirect URI 에 등록된 주소
  return location.origin + (location.pathname === "/index.html" ? "/index.html" : "/");
}

function kakaoLogin() {
  setAuthError("");
  if (!window.Kakao || typeof KAKAO_MAP_KEY === "undefined" || !KAKAO_MAP_KEY) {
    setAuthError("카카오 로그인을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.");
    return;
  }
  try {
    if (!Kakao.isInitialized()) Kakao.init(KAKAO_MAP_KEY);
    // 로그인 위조(CSRF) 방지: 돌아왔을 때 같은 값인지 확인한다
    const state = Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
    try { sessionStorage.setItem(KAKAO_STATE_KEY, state); } catch (e) {}
    Kakao.Auth.authorize({ redirectUri: kakaoRedirectUri(), state });
  } catch (e) {
    console.error("카카오 로그인 시작 오류", e);
    setAuthError("카카오 로그인을 시작하지 못했습니다.");
  }
}

async function handleKakaoRedirect() {
  const params = new URLSearchParams(location.search);
  const code = params.get("code");
  if (!code) return;
  let expected = null;
  try { expected = sessionStorage.getItem(KAKAO_STATE_KEY); } catch (e) {}
  // 로그인 위조 방지 값이 다르거나 사라졌으면(카카오톡 앱에서 다른 탭으로 돌아온 경우 등) 처리하지 않는다.
  // ?code 는 카카오 로그인만 쓴다 (네이버는 주소 # 뒤로 돌아온다).
  if (!expected || params.get("state") !== expected) {
    history.replaceState({}, "", location.pathname);
    showToast("카카오 로그인을 다시 시도해 주세요.", "error");
    return;
  }
  try { sessionStorage.removeItem(KAKAO_STATE_KEY); } catch (e) {}
  // URL 정리 (코드 노출 방지 / 새로고침 시 재요청 방지)
  history.replaceState({}, "", location.pathname);

  try {
    const res = await fetch("/api/kakao-token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, redirectUri: kakaoRedirectUri() }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.profile) {
      console.error("카카오 로그인 서버 오류", res.status, data.error);
      showToast(data.error === "not_configured" ? "카카오 로그인 점검 중입니다. 구글·네이버 로그인을 이용해 주세요." : "카카오 로그인에 실패했습니다.", "error");
      return;
    }
    const { id, nickname, photoURL, email } = data.profile;
    if (data.accessToken && window.Kakao?.Auth?.setAccessToken) {
      try { Kakao.Auth.setAccessToken(data.accessToken); } catch (e) {}
    }
    setExternalUser("kakao", String(id), nickname, photoURL, email);
    showToast(`${nickname}님 환영합니다!`, "success");
  } catch (e) {
    console.error("카카오 로그인 처리 오류", e);
    showToast("카카오 로그인 중 오류가 발생했습니다.", "error");
  }
}

// ─── 네이버 로그인 (네이버 JS SDK, 클라이언트 전용) ──
let naverLoginInstance = null;

function initNaver() {
  if (typeof NAVER_CLIENT_ID === "undefined" || !NAVER_CLIENT_ID) return;
  if (!window.naver || !window.naver.LoginWithNaverId) return;

  naverLoginInstance = new naver.LoginWithNaverId({
    clientId: NAVER_CLIENT_ID,
    callbackUrl: location.origin + "/index.html",
    isPopup: false,
    loginButton: { color: "green", type: 3, height: 48 },
    callbackHandle: true,
  });
  naverLoginInstance.init();

  // 콜백 복귀 처리 (URL 해시에 access_token 포함 시)
  if (location.hash.indexOf("access_token") !== -1) {
    naverLoginInstance.getLoginStatus((status) => {
      if (!status) return;
      const u = naverLoginInstance.user;
      const email = u.getEmail() || "";
      const nickname = u.getNickName() || u.getName() || "네이버사용자";
      const photoURL = u.getProfileImage() || "";
      const id = u.getId();
      setExternalUser("naver", id, nickname, photoURL, email);
      showToast(`${nickname}님 환영합니다!`, "success");
      history.replaceState({}, "", location.pathname);
    });
  }
}

function naverLogin() {
  setAuthError("");
  if (!naverLoginInstance) {
    setAuthError("네이버 로그인 준비 중입니다. (Client ID 등록 필요)");
    return;
  }
  // SDK가 생성한 숨은 네이버 버튼을 대신 클릭
  const btn = document.querySelector("#naverIdLogin a");
  if (btn) btn.click();
  else setAuthError("네이버 로그인을 시작할 수 없습니다.");
}

// ─── 찜한 가게: 저장·동기화 ────────────────────────
const isFav = (id) => favIds.has(String(id));
function saveLocalFavs() {
  try { localStorage.setItem(FAV_KEY, JSON.stringify([...favIds])); } catch (e) {}
}
let favPushTimer = null;
function pushFavsToCloud() {
  const u = window.firebase && firebase.auth && firebase.auth().currentUser;
  if (!u || !window.db) return;
  clearTimeout(favPushTimer);
  // 여러 번 연달아 눌러도 1.5초 뒤 한 번만 저장한다 (쓰기 횟수 절약)
  favPushTimer = setTimeout(() => {
    db.collection("favs").doc(u.uid).set({
      ids: [...favIds].slice(0, FAV_MAX),
      updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).catch((e) => console.warn("[favs] 저장 실패", e && e.code));
  }, 1500);
}
// 구글 로그인 직후: 기기에 있던 찜과 서버에 있던 찜을 합친다 (읽기 1번)
async function syncFavsFromCloud(uid) {
  if (!window.db || !uid) return;
  try {
    const snap = await db.collection("favs").doc(uid).get();
    const cloud = snap.exists && Array.isArray(snap.data().ids) ? snap.data().ids : [];
    const before = favIds.size;
    cloud.forEach((id) => { if (typeof id === "string" && id && id.length <= 128 && favIds.size < FAV_MAX) favIds.add(id); });
    saveLocalFavs();
    if (favIds.size !== cloud.length) pushFavsToCloud();
    if (favIds.size !== before) refreshFavUI();
  } catch (e) { console.warn("[favs] 불러오기 실패", e && e.code); }
}
function refreshFavUI() {
  renderFilterBar();
  // '찜한 가게만' 보는 중이 아니면 마커는 그대로 두고(열린 정보창 유지) 목록의 별 표시만 다시 그린다
  if (favOnly) applyFilters();
  else renderSidebarForView();
}
function toggleFav(place) {
  const id = String(place.id);
  if (favIds.has(id)) {
    favIds.delete(id);
    if (favOnly && favIds.size === 0) favOnly = false;
  } else {
    if (favIds.size >= FAV_MAX) { showToast(`찜은 ${FAV_MAX}곳까지 할 수 있어요.`, "error"); return isFav(id); }
    favIds.add(id);
    if (window.NAMStats && window.NAMStats.hit) window.NAMStats.hit("fav_add");
    nudgeLoginForFav();
  }
  saveLocalFavs();
  pushFavsToCloud();
  refreshFavUI();
  return isFav(id);
}
// 처음 찜했을 때 한 번만: 구글로 로그인하면 폰을 바꿔도 남는다고 알려 준다 (강요하지 않는다)
function nudgeLoginForFav() {
  if (window.firebase && firebase.auth && firebase.auth().currentUser) return;
  try { if (localStorage.getItem("nam_fav_nudged")) { showToast("⭐ 찜했어요", "success"); return; } localStorage.setItem("nam_fav_nudged", "1"); } catch (e) {}
  showLoginNudge("⭐ 찜했어요! 구글로 로그인하면 폰을 바꿔도 찜한 가게가 그대로 남아요.");
}
function showLoginNudge(text) {
  let el = document.getElementById("login-nudge");
  if (!el) {
    el = document.createElement("div");
    el.id = "login-nudge";
    el.setAttribute("role", "status");
    el.innerHTML = `<span class="ln-text"></span><div class="ln-btns"><button type="button" class="ln-later">나중에</button><button type="button" class="ln-login">로그인</button></div>`;
    document.body.appendChild(el);
    el.querySelector(".ln-later").addEventListener("click", () => el.classList.remove("show"));
    el.querySelector(".ln-login").addEventListener("click", () => { el.classList.remove("show"); openAuthModal(); });
  }
  el.querySelector(".ln-text").textContent = text;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 9000);
}

// ─── 외부 로그인(카카오/네이버) 사용자 상태 ────────
function setExternalUser(provider, id, nickname, photoURL = "", email = "") {
  currentUser = { uid: `${provider}:${id}`, nickname, provider, photoURL, email };
  localStorage.setItem(EXTERNAL_USER_KEY, JSON.stringify(currentUser));
  updateAuthUI(nickname, photoURL);
  closeAuthModal();
}

// 관리자 여부 + 관리자 링크 노출 제어
// 관리자 목록은 이메일 지문(SHA-256)만 있어서 확인이 비동기다. 결과를 기억해 두고, 처음 확인이 끝나면 링크를 다시 그린다.
const adminCheckCache = new Map();
function isAdminUser(u) {
  const email = String((u && u.email) || "").trim().toLowerCase();
  if (!email || typeof isAdminEmailAsync !== "function") return false;
  if (adminCheckCache.has(email)) return adminCheckCache.get(email);
  adminCheckCache.set(email, false);
  isAdminEmailAsync(email).then((ok) => {
    adminCheckCache.set(email, ok);
    if (ok) updateAdminLink();
  });
  return false;
}

function updateAdminLink() {
  const show = isAdminUser(currentUser);
  const link = document.getElementById("btn-admin-link");
  if (link) link.style.display = show ? "" : "none";
  const mobileLink = document.getElementById("mobile-btn-admin-dd");
  if (mobileLink && currentUser) mobileLink.style.display = show ? "" : "none";
}

function loadExternalUser() {
  try {
    const raw = localStorage.getItem(EXTERNAL_USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function logout() {
  const ext = loadExternalUser();
  localStorage.removeItem(EXTERNAL_USER_KEY);
  if (ext?.provider === "kakao" && window.Kakao?.Auth?.getAccessToken?.()) {
    try { Kakao.Auth.logout(); } catch {}
  }
  currentUser = null;
  updateAuthUI(null);
  // 구글 로그인 상태도 해제
  if (firebase.auth().currentUser) firebase.auth().signOut();
}

function openAuthModal() {
  setAuthError("");
  document.getElementById("auth-modal-overlay").classList.add("active");
}

function closeAuthModal() {
  document.getElementById("auth-modal-overlay").classList.remove("active");
}

function setAuthError(msg) {
  const el = document.getElementById("auth-error");
  if (el) el.textContent = msg;
}

function getAuthErrorMsg(code) {
  const map = {
    "auth/popup-closed-by-user": "로그인이 취소되었습니다.",
    "auth/cancelled-popup-request": "로그인이 취소되었습니다.",
    "auth/popup-blocked": "팝업이 차단되었습니다. 팝업 허용 후 다시 시도해 주세요.",
    "auth/too-many-requests": "잠시 후 다시 시도해 주세요.",
  };
  return map[code] || "오류가 발생했습니다. 다시 시도해 주세요.";
}

function updateAuthUI(nickname, photoURL) {
  const loggedOut = document.getElementById("auth-logged-out");
  const loggedIn = document.getElementById("auth-logged-in");
  const nicknameEl = document.getElementById("user-nickname");
  const avatarEl = document.getElementById("user-avatar");

  // 모바일 아바타 업데이트
  const mobilePhoto = document.getElementById("mobile-user-photo");
  const mobileIcon = document.getElementById("mobile-avatar-icon");
  const mobileUserName = document.getElementById("mobile-user-name");
  const mobileLogoutBtn = document.getElementById("mobile-btn-logout-dd");
  const mobileLoginBtn = document.getElementById("mobile-btn-login-dd");
  const mobileAdminLink = document.getElementById("mobile-btn-admin-dd");

  if (nickname) {
    loggedOut.style.display = "none";
    loggedIn.style.display = "flex";
    if (nicknameEl) nicknameEl.textContent = nickname;
    if (avatarEl) {
      if (photoURL) {
        avatarEl.onerror = () => { avatarEl.style.display = "none"; };
        avatarEl.src = photoURL;
        avatarEl.style.display = "block";
      } else {
        avatarEl.removeAttribute("src");
        avatarEl.style.display = "none";
      }
    }
    // 모바일 아바타
    if (mobilePhoto && photoURL) {
      mobilePhoto.src = photoURL;
      mobilePhoto.onload = () => mobilePhoto.classList.add("loaded");
      mobilePhoto.onerror = () => mobilePhoto.classList.remove("loaded");
    }
    if (mobileIcon) mobileIcon.style.display = mobilePhoto?.src ? "none" : "";
    if (mobileUserName) mobileUserName.textContent = nickname;
    if (mobileLogoutBtn) mobileLogoutBtn.style.display = "";
    if (mobileLoginBtn) mobileLoginBtn.style.display = "none";
    if (mobileAdminLink) mobileAdminLink.style.display = isAdminUser(currentUser) ? "" : "none";
  } else {
    loggedOut.style.display = "flex";
    loggedIn.style.display = "none";
    // 모바일: 로그아웃 상태
    if (mobilePhoto) { mobilePhoto.classList.remove("loaded"); mobilePhoto.removeAttribute("src"); }
    if (mobileIcon) mobileIcon.style.display = "";
    if (mobileUserName) mobileUserName.textContent = "";
    if (mobileLogoutBtn) mobileLogoutBtn.style.display = "none";
    if (mobileLoginBtn) mobileLoginBtn.style.display = "";
    if (mobileAdminLink) mobileAdminLink.style.display = "none";
  }
  updateAdminLink();
}

function showNicknameModal(user) {
  const overlay = document.getElementById("nickname-modal-overlay");
  if (!overlay) return;
  overlay.classList.add("active");
  document.getElementById("input-nickname").value = "";

  document.getElementById("btn-save-nickname").onclick = async () => {
    const nickname = document.getElementById("input-nickname").value.trim();
    if (nickname.length < 2) {
      showToast("닉네임을 2자 이상 입력해 주세요.", "error");
      return;
    }
    try {
      await db.collection("users").doc(user.uid).set({
        nickname,
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      currentUser = { uid: user.uid, nickname };
      updateAuthUI(nickname);
      overlay.classList.remove("active");
      showToast(`${nickname}님 환영합니다!`, "success");
    } catch (e) {
      console.error(e);
      showToast("저장 중 오류가 발생했습니다.", "error");
    }
  };
}

// ─── 처음 보여 줄 곳 ───────────────────────────────
// 1) 위치 권한을 이미 허락했으면 내 위치 주변  2) 전에 보던 곳  3) 처음이면 서울 + "내 주변부터 볼까요?" 안내
const LAST_VIEW_KEY = "nam_last_view_kr";
const NEAR_ASKED_KEY = "nam_near_asked";
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function goMyLocation(silent) {
  if (!navigator.geolocation) { if (!silent) showToast("위치 정보를 지원하지 않는 브라우저입니다.", "error"); return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      if (!map) return;
      const latlng = new kakao.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
      map.setCenter(latlng);
      map.setLevel(5);
      showUserLocation(latlng);
    },
    () => { if (!silent) showToast("위치 정보를 가져올 수 없습니다.", "error"); },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 120000 }
  );
}
function showNearPrompt() {
  if (lsGet(NEAR_ASKED_KEY) || !navigator.geolocation || document.getElementById("near-prompt")) return;
  const wel = document.getElementById("welcome-overlay");
  if (wel && wel.classList.contains("active")) {
    // 환영 창이 떠 있으면 닫힌 뒤에 보여 준다
    const obs = new MutationObserver(() => { if (!wel.classList.contains("active")) { obs.disconnect(); setTimeout(showNearPrompt, 600); } });
    obs.observe(wel, { attributes: true, attributeFilter: ["class"] });
    return;
  }
  const el = document.createElement("div");
  el.id = "near-prompt";
  el.setAttribute("role", "dialog");
  el.innerHTML = '<span class="np-ic">📍</span><span class="np-t">내 주변 논알콜 가게부터 볼까요?</span>' +
    '<button type="button" class="np-go">내 위치로</button><button type="button" class="np-x" aria-label="닫기">×</button>';
  document.body.appendChild(el);
  const done = () => { lsSet(NEAR_ASKED_KEY, "1"); el.remove(); };
  el.querySelector(".np-go").addEventListener("click", () => { done(); goMyLocation(false); });
  el.querySelector(".np-x").addEventListener("click", done);
}
function startView() {
  const fallback = () => {
    let v = null;
    try { v = JSON.parse(lsGet(LAST_VIEW_KEY) || "null"); } catch (e) {}
    if (v && isFinite(v.lat) && isFinite(v.lng) && v.level >= 1 && v.level <= 14) {
      map.setCenter(new kakao.maps.LatLng(v.lat, v.lng));
      map.setLevel(v.level);
    } else {
      map.setCenter(new kakao.maps.LatLng(37.5565, 126.978));
      map.setLevel(8);
      setTimeout(() => { if (!granted) showNearPrompt(); }, 1200);
    }
  };
  let granted = false;
  fallback();
  try {
    navigator.permissions.query({ name: "geolocation" }).then((st) => { if (st.state === "granted") { granted = true; goMyLocation(true); } }).catch(() => {});
  } catch (e) {}
}

// ─── 카카오맵 초기화 ───────────────────────────────

function initMap() {
  if (!window.kakao || !window.kakao.maps) {
    showMapMessage("카카오맵을 불러오지 못했습니다.", true);
    return;
  }

  const container = document.getElementById("map");
  map = new kakao.maps.Map(container, {
    center: new kakao.maps.LatLng(37.5665, 126.978),
    level: 5,
  });

  kakao.maps.event.addListener(map, "click", (mouseEvent) => {
    // NON 마커 클릭 직후(500ms) 발생한 맵 클릭은 무시 (모바일 touch 지연 대응)
    if (Date.now() - lastNonMarkerClick < 500) return;
    if (currentInfoWindow) {
      closeInfoWindow();
      return;
    }
    searchAndShowPoiInfo(mouseEvent.latLng);
  });

  // 가까운 마커 묶기 (라이브러리가 없거나 실패하면 묶지 않고 그대로 표시)
  try {
    if (kakao.maps.MarkerClusterer) {
      clusterer = new kakao.maps.MarkerClusterer({
        map,
        averageCenter: true,
        minLevel: 6,      // 레벨 6 이상(넓게 볼 때)만 묶는다. 가까이 보면 NON 핀이 그대로 보인다
        gridSize: 48,
        calculator: [10, 30],
        styles: [
          { width: "34px", height: "34px", background: "rgba(37,99,235,0.9)", border: "2px solid #fff", borderRadius: "50%", color: "#fff", textAlign: "center", fontWeight: "800", fontSize: "13px", lineHeight: "30px", boxShadow: "0 2px 6px rgba(37,99,235,0.45)" },
          { width: "42px", height: "42px", background: "rgba(29,78,216,0.92)", border: "2px solid #fff", borderRadius: "50%", color: "#fff", textAlign: "center", fontWeight: "800", fontSize: "14px", lineHeight: "38px", boxShadow: "0 2px 8px rgba(29,78,216,0.5)" },
          { width: "50px", height: "50px", background: "rgba(30,64,175,0.94)", border: "2px solid #fff", borderRadius: "50%", color: "#fff", textAlign: "center", fontWeight: "800", fontSize: "15px", lineHeight: "46px", boxShadow: "0 2px 10px rgba(30,64,175,0.55)" },
        ],
      });
    }
  } catch (e) {
    console.warn("[clusterer] 사용 불가, 마커를 묶지 않고 표시합니다", e);
    clusterer = null;
  }

  // 지도를 움직이거나 확대·축소하면 아래 목록을 지금 보이는 지역 기준으로 다시 그린다
  let idleTimer = null, saveTimer = null;
  kakao.maps.event.addListener(map, "idle", () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!hasFitBounds) return;
      const c = map.getCenter();
      lsSet(LAST_VIEW_KEY, JSON.stringify({ lat: +c.getLat().toFixed(5), lng: +c.getLng().toFixed(5), level: map.getLevel() }));
    }, 800);
    clearTimeout(idleTimer);
    idleTimer = setTimeout(renderSidebarForView, 120);
  });

  bindMapLayout();
  revealMapWhenTilesReady();

  // Firebase가 아직 준비 안 됐으면 먼저 초기화 (로드 순서 경쟁 방지)
  if (!window.db) initFirebase();
  loadPlaces();
}

// relayout은 가로·세로가 바뀔 때만 동작하고, 세로가 늘면 중심 좌표를 함께 옮긴다.
// 타일 격자는 그 이동을 따라 다시 깔리지 않아 오른쪽·아래가 빈 타일(white.png)로 남는다.
function copyLatLng(latlng) {
  return new kakao.maps.LatLng(latlng.getLat(), latlng.getLng());
}

function refillMapTiles() {
  if (!map || mapAdjusting) return;
  const level = map.getLevel();
  const other = level > 1 ? level - 1 : level + 1;
  if (other === level) return;
  mapAdjusting = true;
  try {
    map.setLevel(other, { animate: false });
    map.setLevel(level, { animate: false });
  } finally {
    mapAdjusting = false;
  }
}

// 줌을 너무 멀리 빼면 지도 그림이 뷰포트보다 작아 가장자리가 하얗게 빈다.
// 긴 변 1000px 이상이면 최대 13레벨, 1900px 이상이면 최대 12레벨이다.
function maxLevelForMapSize(width, height) {
  const longEdge = Math.max(width, height);
  if (longEdge >= 1900) return 12;
  if (longEdge >= 1000) return 13;
  return 14;
}

function applyZoomCap(width, height) {
  const maxLevel = maxLevelForMapSize(width, height);
  if (map.setMaxLevel) map.setMaxLevel(maxLevel);
  if (map.getLevel() <= maxLevel) return;
  mapAdjusting = true;
  try {
    map.setLevel(maxLevel, { animate: false });
  } finally {
    mapAdjusting = false;
  }
}

function bindMapLayout() {
  const container = document.getElementById("map-container");
  const mapEl = document.getElementById("map");
  if (!container || !mapEl || !map) return;

  let frame = 0;
  let lastWidth = 0;
  let lastHeight = 0;
  let centerBeforeResize = null;

  // 카카오의 resize 리스너(버블)보다 먼저 중심을 잡아 둔다.
  window.addEventListener("resize", () => {
    if (!map || centerBeforeResize) return;
    centerBeforeResize = copyLatLng(map.getCenter());
  }, true);

  const sync = () => {
    if (!map) return;
    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width < MIN_MAP_EDGE_PX || height < MIN_MAP_EDGE_PX) return;
    if (width === lastWidth && height === lastHeight) {
      centerBeforeResize = null;
      return;
    }
    const resized = lastWidth > 0;
    const center = resized ? (centerBeforeResize || copyLatLng(map.getCenter())) : null;
    centerBeforeResize = null;
    lastWidth = width;
    lastHeight = height;
    mapEl.style.width = width + "px";
    mapEl.style.height = height + "px";
    map.relayout();
    applyZoomCap(width, height);
    if (!center) return;
    map.setCenter(center);
    refillMapTiles();
    map.setCenter(center);
  };

  const schedule = () => {
    window.clearTimeout(frame);
    frame = window.setTimeout(sync, 60);
  };
  scheduleMapLayout = schedule;

  if (window.ResizeObserver) {
    const observer = new ResizeObserver(schedule);
    observer.observe(container);
  }
  window.addEventListener("resize", schedule);
  window.addEventListener("orientationchange", schedule);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", schedule);
  }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(schedule);
  }
  schedule();
}

function revealMapWhenTilesReady() {
  const reveal = () => hideMapMessage();
  kakao.maps.event.addListener(map, "tilesloaded", reveal);
  window.setTimeout(reveal, MAP_READY_FALLBACK_MS);
}

function closeInfoWindow() {
  if (currentInfoWindow) {
    currentInfoWindow.setMap(null);
    currentInfoWindow = null;
  }
}

// ─── 기존 카카오맵 POI 클릭 정보 표시 ─────────────

function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function searchAndShowPoiInfo(latlng) {
  if (!window.kakao?.maps?.services) return;

  // NON 등록된 가게 근처(80m 이내) 클릭은 POI 팝업 표시 안 함
  const clickLat = latlng.getLat();
  const clickLng = latlng.getLng();
  const nearbyNon = places.some((p) => {
    const lat = Number(p.lat);
    const lng = Number(p.lng);
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) return false;
    return haversineDistance(clickLat, clickLng, lat, lng) < 150;
  });
  if (nearbyNon) return;

  // 줌 레벨에 따른 검색 반경 조정 (정확도 향상)
  const levelRadii = { 1: 8, 2: 12, 3: 18, 4: 24, 5: 30, 6: 40, 7: 50 };
  const radius = levelRadii[map.getLevel()] ?? 30;

  const ps = new kakao.maps.services.Places();
  ps.categorySearch("FD6", (data, status) => {
    if (status === kakao.maps.services.Status.OK && data.length > 0) {
      showPoiInfoWindow(data[0], new kakao.maps.LatLng(data[0].y, data[0].x));
    }
  }, { location: latlng, radius, sort: kakao.maps.services.SortBy.DISTANCE, useMapBounds: false });
}

function showPoiInfoWindow(place, position) {
  // 비동기 검색 대기 중 NON 정보창이 열렸으면 POI 팝업 취소
  if (currentInfoWindow) return;
  currentPoiPlace = place;
  const infoEl = document.createElement("div");
  infoEl.innerHTML = buildPoiContent(place);

  infoEl.querySelector(".iw-close")?.addEventListener("click", (e) => {
    e.stopPropagation();
    kakao.maps.event.preventMap();
    closeInfoWindow();
  });
  infoEl.querySelector(".btn-register-nonalcohol")?.addEventListener("click", (e) => {
    e.stopPropagation();
    kakao.maps.event.preventMap();
    closeInfoWindow();
    openModalWithPlaceData(place);
  });

  const overlay = new kakao.maps.CustomOverlay({
    position,
    content: infoEl,
    map,
    yAnchor: 1.15,
    zIndex: 5,
  });
  currentInfoWindow = overlay;
}

function buildPoiContent(place) {
  const category = place.category_name
    ? escapeHtml(place.category_name.split(" > ").pop())
    : "";
  const address = escapeHtml(place.road_address_name || place.address_name || "");
  const name = escapeHtml(place.place_name);
  const phone = place.phone ? escapeHtml(place.phone) : "";
  const url = place.place_url ? escapeHtml(place.place_url) : "";

  return `
    <div class="info-window poi-info-window">
      <button class="iw-close">✕</button>
      <div class="iw-name">${name}</div>
      ${category ? `<div class="iw-category">${category}</div>` : ""}
      <div class="iw-address">📍 ${keepNumbersTogether(address)}</div>
      ${phone ? `<div class="iw-meta">📞 ${phone}</div>` : ""}
      ${url ? `<div class="iw-meta"><a href="${url}" target="_blank" rel="noopener">카카오맵에서 보기 →</a></div>` : ""}
      <button class="btn-register-nonalcohol">🍺 논알콜 등록하기</button>
    </div>
  `;
}

function openModalWithPlaceData(place) {
  openModal();
  document.getElementById("input-name").value = place.place_name || "";
  document.getElementById("input-address").value = place.road_address_name || place.address_name || "";
  if (place.phone) document.getElementById("input-phone").value = place.phone;
  geocoderResult = { lat: parseFloat(place.y), lng: parseFloat(place.x) };
  updateCoordsDisplay(geocoderResult.lat, geocoderResult.lng);
}

// ─── Firestore: 가게 불러오기 ──────────────────────

let prevPlaceCount = -1;

// ─── 가게 목록: 한 번 읽고 휴대폰에 저장해 두기 ─────────────
// Firestore 읽기 비용을 줄이려고 실시간 감시(onSnapshot) 대신 이렇게 한다.
//  1) 저장해 둔 목록이 있으면 바로 지도에 그린다 (읽기 0번)
//  2) 저장한 지 6시간이 안 됐으면 '새로 추가된 가게'만 물어본다 (새 가게가 없으면 읽기 1번)
//  3) 6시간이 지났거나 저장본이 없으면 전체를 한 번 읽어 다시 저장한다 (수정·삭제·숨김 반영)
//  주소에 ?refresh=1 을 붙이면 저장본을 무시하고 전체를 새로 읽는다.
const PLACES_CACHE_KEY = "nam_places_cache_v1";
const HIDDEN_CACHE_KEY = "nam_hidden_cache_v1";
const PLACES_FULL_REFRESH_MS = 6 * 60 * 60 * 1000;

function cacheRead(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
    return v && typeof v.at === "number" && Array.isArray(v.items) ? v : null;
  } catch (e) { return null; }
}
function cacheWrite(key, items, at) {
  try { localStorage.setItem(key, JSON.stringify({ at, items })); } catch (e) {}
}
function forceRefreshRequested() {
  try { return new URLSearchParams(location.search).get("refresh") === "1"; } catch (e) { return false; }
}
// Firestore Timestamp 등은 저장할 수 없으니 { seconds, nanoseconds } 모양으로 바꿔 둔다 (기존 코드가 .seconds 를 쓴다)
function plainValue(v) {
  if (v && typeof v.toMillis === "function" && typeof v.seconds === "number") {
    return { seconds: v.seconds, nanoseconds: v.nanoseconds || 0 };
  }
  if (Array.isArray(v)) return v.map(plainValue);
  if (v && typeof v === "object") {
    const o = {};
    for (const k of Object.keys(v)) o[k] = plainValue(v[k]);
    return o;
  }
  return v;
}
function placeFromDoc(doc) {
  return plainValue({ id: doc.id, ...doc.data() });
}

let dbPlaces = [];

function applyPlaces(fromDbList, { announce = false } = {}) {
  const fromDb = fromDbList
    .slice()
    .sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
  const seen = new Set(fromDb.map(placeKey));
  const curatedSource = typeof CURATED_PLACES !== "undefined" ? CURATED_PLACES : [];
  const curated = curatedSource.filter((place) => !seen.has(placeKey(place)));
  allPlacesRaw = fromDb.concat(curated);
  places = allPlacesRaw.filter((p) => !hiddenPlaceIds.has(p.id));
  console.log("[loadPlaces] 가게 수:", places.length);

  // 새 가게가 승인/추가됐으면 알려준다
  if (announce && prevPlaceCount !== -1 && places.length > prevPlaceCount) {
    const newest = places[0]; // 가장 최근 추가된 가게
    if (newest && Number(newest.lat) && Number(newest.lng)) {
      showToast(`새 가게 '${newest.name}'가 지도에 추가됐어요!`, "success");
    }
  }
  prevPlaceCount = places.length;

  updateCount(places.length);
  renderFilterBar();
  applyFilters();
}

async function loadPlaces() {
  loadHiddenPlaces();
  loadPremium();
  const cached = forceRefreshRequested() ? null : cacheRead(PLACES_CACHE_KEY);
  if (cached) {
    dbPlaces = cached.items;
    applyPlaces(dbPlaces);
  }
  try {
    const now = Date.now();
    if (!cached || now - cached.at > PLACES_FULL_REFRESH_MS) {
      // 전체를 한 번 읽어 저장
      const snap = await db.collection("places").get();
      dbPlaces = snap.docs.map(placeFromDoc);
      cacheWrite(PLACES_CACHE_KEY, dbPlaces, now);
      applyPlaces(dbPlaces, { announce: !!cached });
      return;
    }
    // 저장본 이후에 새로 추가된 가게만 읽는다
    const newestMs = dbPlaces.reduce((m, p) => Math.max(m, (p.createdAt?.seconds || 0) * 1000 + Math.floor((p.createdAt?.nanoseconds || 0) / 1e6)), 0);
    if (!newestMs) return;
    const snap = await db.collection("places")
      .where("createdAt", ">", firebase.firestore.Timestamp.fromMillis(newestMs))
      .get();
    if (snap.empty) return;
    const byId = new Map(dbPlaces.map((p) => [p.id, p]));
    snap.docs.forEach((doc) => byId.set(doc.id, placeFromDoc(doc)));
    dbPlaces = Array.from(byId.values());
    cacheWrite(PLACES_CACHE_KEY, dbPlaces, cached.at); // 전체 새로 읽기 시각은 그대로 둔다
    applyPlaces(dbPlaces, { announce: true });
  } catch (err) {
    console.error("[loadPlaces] Firestore 오류 (보안 규칙 확인 필요):", err.code, err.message);
    if (!cached) showToast("데이터를 불러오는 중 오류가 발생했습니다. (F12 콘솔 확인)", "error");
  }
}

// 운영자가 숨긴 가게 목록 (hidden_places/{가게ID}). 가게 목록과 같은 방식으로 6시간마다 한 번만 읽는다.
// 읽지 못해도 지도는 그대로 동작한다.
async function loadHiddenPlaces() {
  if (!window.db) return;
  const applyHidden = (ids) => {
    hiddenPlaceIds = new Set(ids);
    if (!allPlacesRaw.length) return;
    places = allPlacesRaw.filter((p) => !hiddenPlaceIds.has(p.id));
    prevPlaceCount = places.length;
    updateCount(places.length);
    renderFilterBar();
    applyFilters();
  };
  const cached = forceRefreshRequested() ? null : cacheRead(HIDDEN_CACHE_KEY);
  if (cached) applyHidden(cached.items);
  if (cached && Date.now() - cached.at <= PLACES_FULL_REFRESH_MS) return;
  try {
    const snap = await db.collection("hidden_places").get();
    const ids = snap.docs.map((d) => d.id);
    cacheWrite(HIDDEN_CACHE_KEY, ids, Date.now());
    applyHidden(ids);
  } catch (e) {}
}

// 프리미엄 가게 목록 읽기 (운영자만 쓸 수 있고 누구나 읽는다). 개수가 적어서 열 때마다 읽는다.
function safeHttpsUrl(u) {
  try { const x = new URL(String(u)); return x.protocol === "https:" ? x.href : ""; } catch (e) { return ""; }
}
async function loadPremium() {
  if (!window.db) return;
  try {
    const snap = await db.collection("premium").get();
    const now = Date.now(), m = new Map();
    snap.docs.forEach((d) => {
      const x = d.data() || {};
      const until = x.until && x.until.toMillis ? x.until.toMillis() : 0;
      if (until < now) return;
      m.set(d.id, {
        event: typeof x.event === "string" ? x.event.slice(0, 80) : "",
        photos: (Array.isArray(x.photos) ? x.photos : []).map(safeHttpsUrl).filter(Boolean).slice(0, 3),
      });
    });
    premiumById = m;
    if (m.size && allPlacesRaw.length) applyFilters();
  } catch (e) {}
}

// ─── Firestore: 가게 추가 ──────────────────────────

async function addPlace(data) {
  await db.collection("places").add({
    ...data,
    createdAt: firebase.firestore.FieldValue.serverTimestamp(),
  });
}

// ─── 마커 렌더링 (카카오 CustomOverlay) ──────────

function clearMarkers() {
  if (clusterer) clusterer.clear();
  markers.forEach((m) => m.setMap(null));
  infoOverlays.forEach((o) => o.setMap(null));
  markers = [];
  infoOverlays = [];
  infoOverlayMap.clear();
  currentInfoWindow = null;
}

function renderMarkers(filtered) {
  clearMarkers();
  const list = filtered ?? places;

  const bounds = new kakao.maps.LatLngBounds();
  let validCount = 0;
  let lastPos = null;

  list.forEach((place) => {
    // 좌표가 문자열로 저장된 경우도 대비해 숫자로 변환
    const lat = Number(place.lat);
    const lng = Number(place.lng);
    if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) {
      console.warn("[renderMarkers] 좌표 없음/이상 → 건너뜀:", place.name, place.lat, place.lng);
      return;
    }

    const position = new kakao.maps.LatLng(lat, lng);
    bounds.extend(position);
    lastPos = position;
    validCount++;

    const markerEl = createNonMarkerElement(isPremium(place));

    const marker = new kakao.maps.CustomOverlay({
      position,
      content: markerEl,
      map: clusterer ? null : map,
      yAnchor: 1,
      zIndex: isPremium(place) ? 4 : 3,
    });

    // 정보창 (CustomOverlay)
    const infoContent = buildInfoWindowContent(place);
    const infoEl = document.createElement("div");
    infoEl.innerHTML = infoContent;

    const infoOverlay = new kakao.maps.CustomOverlay({
      position,
      content: infoEl,
      map: null,
      yAnchor: 1.15,
      zIndex: 5,
      clickable: true,
    });

    // 마커 터치/클릭 (touchstart로 모바일에서 더 빨리 감지)
    const openNonInfo = (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      lastNonMarkerClick = Date.now();
      closeInfoWindow();
      infoOverlay.setMap(map);
      currentInfoWindow = infoOverlay;
      if (window.NAMStats) window.NAMStats.setPlace(place.id);
      highlightCard(place.id);
      map.panTo(position);
    };
    markerEl.addEventListener("touchstart", (e) => {
      lastNonMarkerClick = Date.now(); // 클릭 핸들러보다 먼저 타임스탬프 기록
    }, { passive: true });
    markerEl.addEventListener("click", openNonInfo);
    markerEl.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      openNonInfo(e);
    });

    infoEl.querySelector(".iw-close")?.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      closeInfoWindow();
    });

    infoEl.querySelector(".iw-fav")?.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      const on = toggleFav(place);
      const b = e.currentTarget;
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "★ 찜함" : "☆ 찜하기";
    });
    infoEl.querySelector(".iw-share")?.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      if (window.NAMStats && window.NAMStats.placeHit) window.NAMStats.placeHit("shares", place.id);
      openShare(place);
    });
    infoEl.querySelectorAll(".iw-owner, .iw-meta a").forEach((a) => a.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
    }));
    infoEl.querySelector(".iw-report")?.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      openCorrection(place);
    });

    // 정보창 내 네이버맵 링크 클릭 (카카오 이벤트 차단 후 새 탭 이동)
    infoEl.querySelector(".btn-naver-map")?.addEventListener("click", (e) => {
      e.stopPropagation();
      kakao.maps.event.preventMap();
      // 기본 앵커 동작(target=_blank)으로 이동 — preventDefault 하지 않음
    });

    markers.push(marker);
    infoOverlays.push(infoOverlay);
    infoOverlayMap.set(place.id, infoOverlay);
  });

  if (clusterer) {
    try {
      clusterer.addMarkers(markers);
    } catch (e) {
      console.warn("[clusterer] 추가 실패, 묶지 않고 표시합니다", e);
      clusterer = null;
      markers.forEach((m) => m.setMap(map));
    }
  }

  console.log(`[renderMarkers] 표시된 마커 ${validCount}개 / 전체 ${list.length}개`);

  // 첫 로드 시: 공유받은 가게 링크면 그 가게로, 아니면 서울 지역이 보이도록
  if (validCount > 0 && !hasFitBounds) {
    const linked = LINKED_PLACE_ID && places.find((p) => p.id === LINKED_PLACE_ID);
    setTimeout(() => {
      map.relayout();
      if (linked) {
        focusPlace(linked.id);
      } else {
        startView();
        // 금주 기록 화면의 '근처 논알콜 가게 찾기'(/?near=1)로 들어오면 내 위치로 바로 이동
        try {
          if (new URL(location.href).searchParams.get("near") === "1") {
            history.replaceState({}, "", location.pathname);
            setTimeout(() => document.getElementById("mobile-location-btn")?.click(), 400);
          }
        } catch (e) {}
      }
    }, 200);
    hasFitBounds = true;
  }
}

// 사장님 문의: 안내 페이지(혜택·가격·리포트 예시)로 보내고, 거기서 가게 이름·ID가 채워진 문의 메일을 연다
function ownerMailto(place) {
  return "/for-owners?place=" + encodeURIComponent(place.id || "") + "&name=" + encodeURIComponent(place.name || "");
}

function buildInfoWindowContent(place) {
  const prem = premiumById.get(String(place.id));
  const brandsHtml = (place.brands || []).map(brandTagHtml).join("");

  const naverQuery = [place.name, place.address].filter(Boolean).join(" ");
  const naverUrl = "https://map.naver.com/p/search/" + encodeURIComponent(naverQuery);

  return `
    <div class="info-window${prem ? " premium" : ""}">
      <button type="button" class="iw-close" aria-label="정보창 닫기">✕</button>
      ${prem ? `<div class="iw-verified">✅ 논알콜맵 인증 가게</div>` : ""}
      <div class="iw-name">${escapeHtml(place.name)}</div>
      ${venueTagHtml(place) ? `<div class="iw-venue">${venueTagHtml(place)}</div>` : ""}
      ${prem && prem.event ? `<div class="iw-event">🎉 ${escapeHtml(prem.event)}</div>` : ""}
      ${prem && prem.photos.length ? `<div class="iw-photos">${prem.photos.map((u) => `<img src="${escapeHtml(u)}" alt="" loading="lazy" referrerpolicy="no-referrer">`).join("")}</div>` : ""}
      <div class="iw-address">📍 ${keepNumbersTogether(escapeHtml(place.address))}</div>
      ${brandsHtml ? `<div class="iw-brands">${brandsHtml}</div>` : ""}
      ${cleanDescription(place.description) ? `<div class="iw-desc">${escapeHtml(cleanDescription(place.description))}</div>` : ""}
      ${place.phone ? `<div class="iw-meta">📞 <a href="tel:${escapeHtml(String(place.phone).replace(/[^0-9+]/g, ""))}">${escapeHtml(place.phone)}</a></div>` : ""}
      ${place.hours ? `<div class="iw-meta">🕐 ${escapeHtml(place.hours)}</div>` : ""}
      <a href="${naverUrl}" target="_blank" rel="noopener" class="btn-naver-map">네이버맵 바로가기</a>
      <div class="iw-actions">
        <button type="button" class="iw-fav${isFav(place.id) ? " on" : ""}" data-id="${escapeHtml(place.id)}" aria-pressed="${isFav(place.id)}">${isFav(place.id) ? "★ 찜함" : "☆ 찜하기"}</button>
        <button type="button" class="iw-share" data-id="${escapeHtml(place.id)}">📤 공유</button>
        <button type="button" class="iw-report" data-id="${escapeHtml(place.id)}">⚠️ 정보가 달라요</button>
      </div>
      <a class="iw-owner" href="${escapeHtml(ownerMailto(place))}">사장님이세요? 가게 홍보 문의 →</a>
    </div>
  `;
}

// ─── 사이드바 렌더링 ───────────────────────────────

function renderSidebar(list) {
  lastFiltered = list;
  renderSidebarForView();
}

function formatDistance(m) {
  if (m < 1000) return `${Math.round(m / 10) * 10}m`;
  return `${(m / 1000).toFixed(m < 10000 ? 1 : 0)}km`;
}

function placeCardHtml(p, distM) {
  const desc = cleanDescription(p.description);
  return `
      <div class="place-card${p.id === activePlaceId ? " active" : ""}${isPremium(p) ? " premium" : ""}" role="button" tabindex="0" data-id="${escapeHtml(String(p.id))}" aria-label="${escapeHtml(p.name)} 지도에서 보기">
        <div class="name">${isFav(p.id) ? '<span class="card-fav" title="찜한 가게" aria-label="찜한 가게">★</span>' : ""}${isPremium(p) ? '<span class="card-verified" title="논알콜맵 인증 가게">✅ 인증</span>' : ""}${escapeHtml(p.name)}${venueTagHtml(p)}${distM != null ? `<span class="dist">내 위치에서 ${formatDistance(distM)}</span>` : ""}</div>
        <div class="address">📍 ${escapeHtml(p.address)}</div>
        <div class="brands">
          ${(p.brands || []).map(brandTagHtml).join("")}
        </div>
        ${desc ? `<div class="meta">${escapeHtml(desc.slice(0, 60))}${desc.length > 60 ? "..." : ""}</div>` : ""}
      </div>`;
}

// 가게 카드 클릭/Enter → 지도에서 보기 (데이터를 onclick 문자열에 넣지 않고 data-id 로 전달)
function bindPlaceListEvents(container) {
  if (container.dataset.bound) return;
  container.dataset.bound = "1";
  const open = (e) => {
    const card = e.target.closest(".place-card[data-id]");
    if (card) focusPlace(card.dataset.id);
  };
  container.addEventListener("click", open);
  container.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); }
  });
}

// 목록: 지금 지도에 보이는 가게만, 가까운 순서로. 검색 중이면 화면 밖 결과까지 모두.
function renderSidebarForView() {
  const container = document.getElementById("place-list");
  if (!container) return;
  bindPlaceListEvents(container);
  const list = lastFiltered;

  if (list.length === 0) {
    const isFiltering = hasActiveFilter();
    container.innerHTML = isFiltering
      ? `
      <div id="empty-state">
        <div class="icon">🔍</div>
        <p>조건에 맞는 가게가 없어요.<br>다른 브랜드를 선택하거나<br>필터를 초기화해 보세요.</p>
      </div>
      `
      : `
      <div id="empty-state">
        <div class="icon">🗺️</div>
        <p>아직 등록된 가게가 없어요.<br>논알콜 맥주를 파는 술집을<br>첫 번째로 추가해 보세요!</p>
      </div>
      `;
    return;
  }

  const valid = list.filter((p) => isFinite(Number(p.lat)) && isFinite(Number(p.lng)) && Number(p.lat) !== 0);
  if (!map || !window.kakao?.maps) {
    container.innerHTML = list.map((p) => placeCardHtml(p, null)).join("");
    return;
  }

  const center = map.getCenter();
  const ref = userLatLng || center;
  const refLat = ref.getLat(), refLng = ref.getLng();
  const withDist = valid.map((p) => ({ p, d: haversineDistance(refLat, refLng, Number(p.lat), Number(p.lng)) }))
    .sort((a, b) => a.d - b.d);
  const showDist = (d) => (userLatLng ? d : null);

  let header, items;
  if (currentSearch) {
    items = withDist;
    header = `검색 결과 <b>${items.length}곳</b> · ${userLatLng ? "내 위치에서" : "지도 중심에서"} 가까운 순`;
  } else {
    const bounds = map.getBounds();
    const inView = withDist.filter(({ p }) => bounds.contain(new kakao.maps.LatLng(Number(p.lat), Number(p.lng))));
    if (inView.length) {
      // 프리미엄 가게는 지금 화면 안에서 맨 위
      items = inView.slice().sort((a, b) => (isPremium(b.p) - isPremium(a.p)) || (a.d - b.d));
      const outside = withDist.length - inView.length;
      header = `지금 지도에 보이는 가게 <b>${inView.length}곳</b> · 가까운 순${outside ? `<span class="lh-sub">화면 밖 ${outside}곳은 지도를 옮기면 보여요</span>` : ""}`;
    } else {
      items = withDist.slice(0, 5);
      header = `이 화면에는 가게가 없어요 · <b>가장 가까운 ${items.length}곳</b><span class="lh-sub">눌러서 그 가게로 이동하세요</span>`;
    }
  }

  container.innerHTML = `<div class="list-head">${header}</div>` +
    items.map(({ p, d }) => placeCardHtml(p, showDist(d))).join("");
}

function highlightCard(id) {
  activePlaceId = id;
  document.querySelectorAll(".place-card").forEach((el) => {
    el.classList.toggle("active", el.dataset.id === id);
  });
  const activeCard = document.querySelector(`.place-card[data-id="${id}"]`);
  if (activeCard) activeCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

window.focusPlace = function (id) {
  const place = places.find((p) => p.id === id);
  if (!place || !place.lat || !place.lng) return;

  highlightCard(id);
  const position = new kakao.maps.LatLng(Number(place.lat), Number(place.lng));
  // 줌 먼저 맞춘 뒤 즉시 중심 이동 (panTo 애니메이션이 첫 클릭에서 끊기는 문제 방지)
  map.setLevel(3);
  map.setCenter(position);

  const overlay = infoOverlayMap.get(id);
  if (overlay) {
    closeInfoWindow();
    overlay.setMap(map);
    currentInfoWindow = overlay;
    if (window.NAMStats) window.NAMStats.setPlace(id);
  }
};

function updateCount(n) {
  const el = document.getElementById("place-count");
  if (el) el.textContent = `${n}개 가게`;
}

// ─── 필터 ──────────────────────────────────────────

function countPlaces(pick) {
  const counts = new Map();
  places.forEach((place) => {
    pick(place).forEach((key) => {
      if (!key) return;
      counts.set(key, (counts.get(key) || 0) + 1);
    });
  });
  return counts;
}

function byDemand(a, b) {
  return b.count - a.count || a.label.localeCompare(b.label, "ko");
}

function buildFilterChips() {
  const chips = [{ group: "all", value: "전체", label: "전체", icon: "✨" }];
  if (favIds.size > 0) chips.push({ group: "fav", value: "1", label: `찜한 가게 ${favIds.size}`, icon: "⭐" });

  // 가게 종류(바·펍·식당·카페·판매점)를 맨 앞에: 어떤 곳인지가 가장 먼저 궁금하다
  const venueCounts = countPlaces((place) => [placeVenue(place)]);
  VENUE_TYPES
    .map((venue) => ({ ...venue, count: venueCounts.get(venue.id) || 0 }))
    .filter((venue) => venue.count > 0)
    .forEach((venue) => chips.push({ group: "venue", value: venue.id, label: venue.label, icon: venue.icon }));

  const kindCounts = countPlaces((place) => placeKindIds(place));
  DRINK_KINDS
    .map((kind) => ({ ...kind, count: kindCounts.get(kind.id) || 0 }))
    .filter((kind) => kind.count > 0)
    .sort(byDemand)
    .forEach((kind) => chips.push({ group: "kind", value: kind.id, label: kind.label, icon: kind.icon }));

  const brandCounts = countPlaces((place) => (place.brands || []).filter((brand) => !GENERIC_BRANDS.has(brand)));
  [...brandCounts.entries()]
    .map(([value, count]) => ({ value, count, label: value, icon: BRAND_ICONS[value] || "🏷️" }))
    .sort(byDemand)
    .forEach((brand) => chips.push({ group: "brand", value: brand.value, label: brand.label, icon: brand.icon }));

  const regionCounts = countPlaces((place) => [placeRegion(place)]);
  [...regionCounts.entries()]
    .map(([value, count]) => ({ value, count, label: value, icon: "📍" }))
    .sort(byDemand)
    .forEach((region) => chips.push({ group: "region", value: region.value, label: region.label, icon: region.icon }));


  return chips;
}

function chipIsActive(chip) {
  if (chip.group === "all") {
    return selectedFilters.kind.size + selectedFilters.brand.size + selectedFilters.region.size + selectedFilters.venue.size === 0 && !favOnly;
  }
  if (chip.group === "fav") return favOnly;
  return selectedFilters[chip.group]?.has(chip.value);
}

function renderFilterBar() {
  const container = document.getElementById("filter-bar");
  if (!container) return;
  const chips = buildFilterChips();
  container.classList.toggle("expanded", filtersExpanded);
  container.innerHTML = chips.map((chip) => `
    <button type="button"
      class="filter-chip${chipIsActive(chip) ? " active" : ""}"
      data-group="${escapeHtml(chip.group)}"
      data-value="${escapeHtml(chip.value)}">
      <span class="chip-icon" aria-hidden="true">${chip.icon}</span>
      <span class="chip-label">${escapeHtml(chip.label)}</span>
    </button>`).join("") +
    `<button type="button" id="filter-toggle" class="filter-toggle">더 보기</button>`;

  container.querySelectorAll(".filter-chip").forEach((button) => {
    button.addEventListener("click", () => toggleFilterChip(button.dataset.group, button.dataset.value));
  });
  document.getElementById("filter-toggle").addEventListener("click", () => {
    filtersExpanded = !filtersExpanded;
    layoutFilterChips();
  });
  layoutFilterChips();
}

function toggleFilterChip(group, value) {
  if (group === "all") {
    selectedFilters.kind.clear();
    selectedFilters.brand.clear();
    selectedFilters.region.clear();
    selectedFilters.venue.clear();
    favOnly = false;
    currentSearch = "";
    const input = document.getElementById("search-input");
    if (input) input.value = "";
  } else if (group === "fav") {
    favOnly = !favOnly;
  } else if (selectedFilters[group].has(value)) {
    selectedFilters[group].delete(value);
  } else {
    selectedFilters[group].add(value);
  }
  syncFilterChipStates();
  applyFilters();
}

function syncFilterChipStates() {
  document.querySelectorAll("#filter-bar .filter-chip").forEach((button) => {
    const group = button.dataset.group;
    const value = button.dataset.value;
    const active = group === "all"
      ? selectedFilters.kind.size + selectedFilters.brand.size + selectedFilters.region.size + selectedFilters.venue.size === 0 && !favOnly
      : group === "fav" ? favOnly : selectedFilters[group].has(value);
    button.classList.toggle("active", active);
  });
}

function layoutFilterChips() {
  const bar = document.getElementById("filter-bar");
  const toggle = document.getElementById("filter-toggle");
  if (!bar || !toggle) return;
  const chips = [...bar.querySelectorAll(".filter-chip")];
  chips.forEach((chip) => { chip.hidden = false; });
  bar.classList.toggle("expanded", filtersExpanded);
  scheduleMapLayout();
  if (!chips.length) {
    toggle.hidden = true;
    return;
  }
  if (filtersExpanded) {
    toggle.hidden = false;
    toggle.textContent = "접기";
    return;
  }
  toggle.hidden = false;
  toggle.textContent = "더 보기";
  const firstTop = chips[0].offsetTop;
  const wrapped = (el) => el.offsetTop > firstTop + 6;
  let guard = 0;
  while ((chips.some((chip) => !chip.hidden && wrapped(chip)) || wrapped(toggle)) && guard < chips.length) {
    const visible = chips.filter((chip) => !chip.hidden);
    const overflow = [...visible].reverse().find((chip) => wrapped(chip));
    const last = overflow || visible[visible.length - 1];
    if (!last || last === chips[0]) break;
    last.hidden = true;
    guard += 1;
  }
  const hiddenCount = chips.filter((chip) => chip.hidden).length;
  toggle.hidden = hiddenCount === 0;
  if (hiddenCount > 0) toggle.textContent = `+${hiddenCount}`;
}

window.addEventListener("resize", () => layoutFilterChips());

function placeMatchesSearch(place, query) {
  if (!query) return true;
  const venue = VENUE_TYPES.find((item) => item.id === placeVenue(place));
  const kinds = [...placeKindIds(place)].map((id) => DRINK_KINDS.find((kind) => kind.id === id)?.label || "");
  const haystack = [
    place.name,
    place.address,
    placeRegion(place),
    venue?.label || "",
    ...(place.brands || []),
    ...kinds,
  ].join(" ").toLowerCase();
  return haystack.includes(query);
}

function getFilteredPlaces() {
  return places.filter((place) => {
    const kinds = placeKindIds(place);
    const matchesKind = selectedFilters.kind.size === 0 || [...selectedFilters.kind].some((id) => kinds.has(id));
    const matchesBrand = selectedFilters.brand.size === 0 || (place.brands || []).some((brand) => selectedFilters.brand.has(brand));
    const matchesRegion = selectedFilters.region.size === 0 || selectedFilters.region.has(placeRegion(place));
    const matchesVenue = selectedFilters.venue.size === 0 || selectedFilters.venue.has(placeVenue(place));
    const matchesFav = !favOnly || favIds.has(String(place.id));
    return matchesKind && matchesBrand && matchesRegion && matchesVenue && matchesFav && placeMatchesSearch(place, currentSearch);
  });
}

function applyFilters() {
  const filtered = getFilteredPlaces();
  if (map) renderMarkers(filtered);
  renderSidebar(filtered);
  updateFilterStatus(filtered.length);
}

// 적용 중인 필터를 사이드바 상단에 표시
function updateFilterStatus(shownCount) {
  const el = document.getElementById("filter-status");
  if (!el) return;

  const hasFilter = hasActiveFilter();
  if (!hasFilter) {
    el.style.display = "none";
    updateCount(places.length);
    return;
  }

  const parts = [];
  selectedFilters.kind.forEach((id) => {
    const kind = DRINK_KINDS.find((item) => item.id === id);
    if (kind) parts.push(`<span class="fs-tag">${kind.icon} ${escapeHtml(kind.label)}</span>`);
  });
  selectedFilters.brand.forEach((brand) => parts.push(`<span class="fs-tag">🏷️ ${escapeHtml(brand)}</span>`));
  selectedFilters.region.forEach((region) => parts.push(`<span class="fs-tag">📍 ${escapeHtml(region)}</span>`));
  selectedFilters.venue.forEach((id) => {
    const venue = VENUE_TYPES.find((item) => item.id === id);
    if (venue) parts.push(`<span class="fs-tag">${venue.icon} ${escapeHtml(venue.label)}</span>`);
  });
  if (favOnly) parts.push(`<span class="fs-tag">⭐ 찜한 가게</span>`);
  if (currentSearch) parts.push(`<span class="fs-tag">🔍 "${escapeHtml(currentSearch)}"</span>`);

  el.innerHTML = `
    <div class="fs-info">${parts.join("")}<span class="fs-count">${shownCount}개 표시</span></div>
    <button type="button" id="btn-clear-filter">초기화 ✕</button>
  `;
  el.style.display = "flex";
  document.getElementById("btn-clear-filter").addEventListener("click", clearFilters);
  updateCount(shownCount);
}

function clearFilters() {
  selectedFilters.kind.clear();
  selectedFilters.brand.clear();
  selectedFilters.region.clear();
  selectedFilters.venue.clear();
  favOnly = false;
  currentSearch = "";
  const input = document.getElementById("search-input");
  if (input) input.value = "";
  syncFilterChipStates();
  applyFilters();
}

// ─── 검색 ──────────────────────────────────────────

document.getElementById("search-input").addEventListener("input", function () {
  currentSearch = this.value.trim().toLowerCase();
  applyFilters();
});

document.getElementById("place-list").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const card = event.target.closest(".place-card");
  if (!card) return;
  event.preventDefault();
  window.focusPlace(card.dataset.id);
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || isAnyModalOpen()) return;
  closeInfoWindow();
});

// ─── 가게 추가 모달 ────────────────────────────────

document.getElementById("btn-add-place").addEventListener("click", openModal);

function openModal() {
  document.getElementById("modal-overlay").classList.add("active");
  document.getElementById("add-form").reset();
  geocoderResult = null;
  updateCoordsDisplay(null, null);
  document.querySelectorAll(".brand-checkbox").forEach((el) => el.classList.remove("checked"));
  document.getElementById("brand-other-input").style.display = "none";
  // 로그인된 경우 닉네임 자동 입력
  if (currentUser?.nickname) {
    document.getElementById("input-added-by").value = currentUser.nickname;
  }
}

function closeModal() {
  document.getElementById("modal-overlay").classList.remove("active");
}

document.getElementById("modal-close").addEventListener("click", closeModal);
document.getElementById("btn-cancel").addEventListener("click", closeModal);
document.getElementById("modal-overlay").addEventListener("click", (e) => {
  if (e.target === e.currentTarget) closeModal();
});

document.querySelectorAll(".brand-checkbox").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    el.classList.toggle("checked");
    if (el.dataset.value === "기타") {
      document.getElementById("brand-other-input").style.display =
        el.classList.contains("checked") ? "block" : "none";
    }
  });
});

// ─── 주소 → 좌표 변환 (카카오 Geocoder) ──────────

document.getElementById("btn-search-address").addEventListener("click", () => {
  const address = document.getElementById("input-address").value.trim();
  if (!address) {
    showToast("주소를 먼저 입력해 주세요.");
    return;
  }

  const btn = document.getElementById("btn-search-address");
  btn.textContent = "검색 중...";
  btn.disabled = true;

  const geocoder = new kakao.maps.services.Geocoder();
  geocoder.addressSearch(address, (result, status) => {
    btn.textContent = "주소 확인";
    btn.disabled = false;

    if (status === kakao.maps.services.Status.OK && result.length > 0) {
      geocoderResult = {
        lat: parseFloat(result[0].y),
        lng: parseFloat(result[0].x),
      };
      updateCoordsDisplay(geocoderResult.lat, geocoderResult.lng);
      showToast("주소 확인 완료!", "success");
    } else {
      showToast("주소를 찾을 수 없습니다. 더 구체적으로 입력해 주세요.", "error");
      geocoderResult = null;
      updateCoordsDisplay(null, null);
    }
  });
});

function updateCoordsDisplay(lat, lng) {
  const el = document.getElementById("coords-display");
  if (lat && lng) {
    el.innerHTML = `위치 확인됨 → <span>위도 ${lat.toFixed(5)}, 경도 ${lng.toFixed(5)}</span>`;
    el.style.borderColor = "#10b981";
  } else {
    el.innerHTML = "주소를 입력하고 <b>주소 확인</b> 버튼을 눌러주세요.";
    el.style.borderColor = "";
  }
}

// ─── 폼 제출 ───────────────────────────────────────

document.getElementById("add-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("input-name").value.trim();
  const address = document.getElementById("input-address").value.trim();

  if (!name || !address) {
    showToast("가게 이름과 주소는 필수입니다.", "error");
    return;
  }
  if (!geocoderResult) {
    showToast("주소 확인 버튼을 눌러 위치를 확인해 주세요.", "error");
    return;
  }

  const brands = [];
  document.querySelectorAll(".brand-checkbox.checked").forEach((el) => {
    const val = el.dataset.value;
    if (val === "기타") {
      const custom = document.getElementById("input-other-brand").value.trim();
      if (custom) brands.push(custom);
    } else {
      brands.push(val);
    }
  });

  if (brands.length === 0) {
    showToast("논알콜 맥주 종류를 1개 이상 선택해 주세요.", "error");
    return;
  }

  const btn = document.getElementById("btn-submit");
  btn.textContent = "등록 중...";
  btn.disabled = true;

  try {
    await addPlace({
      name,
      address,
      lat: geocoderResult.lat,
      lng: geocoderResult.lng,
      brands,
      description: document.getElementById("input-description").value.trim(),
      phone: document.getElementById("input-phone").value.trim(),
      hours: document.getElementById("input-hours").value.trim(),
      addedBy: document.getElementById("input-added-by").value.trim() || "익명",
    });

    closeModal();
    loadPlaces(); // 방금 추가한 가게만 새로 읽어 저장본에 더한다
    showToast(`'${name}' 가게가 등록되었습니다!`, "success");
    map.panTo(new kakao.maps.LatLng(geocoderResult.lat, geocoderResult.lng));
    map.setLevel(3);
  } catch (err) {
    console.error(err);
    showToast("등록 중 오류가 발생했습니다. 다시 시도해 주세요.", "error");
  } finally {
    btn.textContent = "가게 등록하기";
    btn.disabled = false;
  }
});

// ─── 가게 제보 ─────────────────────────────────────

let reportGeocoderResult = null;

function initReportModal() {
  const overlay = document.getElementById("report-modal-overlay");
  if (!overlay) return;

  // 브랜드 체크박스 동적 생성
  document.getElementById("report-brands").innerHTML = BRANDS
    .map((b) => `
      <label class="brand-checkbox" data-value="${escapeHtml(b)}">
        <input type="checkbox" /><span class="cb-icon">${BRAND_ICONS[b] || "🍺"}</span> ${escapeHtml(b)}
      </label>
    `)
    .join("");

  document.querySelectorAll("#report-brands .brand-checkbox").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      el.classList.toggle("checked");
      if (el.dataset.value === "기타") {
        document.getElementById("report-other-input").style.display =
          el.classList.contains("checked") ? "block" : "none";
      }
    });
  });

  document.getElementById("btn-report-place").addEventListener("click", openReportModal);
  document.getElementById("btn-report-place-mobile")?.addEventListener("click", openReportModal);
  document.getElementById("report-modal-close").addEventListener("click", closeReportModal);
  document.getElementById("btn-report-cancel").addEventListener("click", closeReportModal);
  // 배경 클릭으로는 닫히지 않음 (X 버튼만으로 닫기)

  const REPORT_PAGE_SIZE = 5;
  let reportResults = [];
  let reportPage = 1;

  // 검색 실행 (버튼 클릭 / 엔터 공통)
  function runReportSearch() {
    const raw = document.getElementById("report-search-input").value.trim();
    if (!raw) { showToast("가게 이름이나 주소를 입력해 주세요."); return; }

    const btn = document.getElementById("btn-report-address");
    btn.textContent = "검색 중...";
    btn.disabled = true;
    const resetBtn = () => { btn.textContent = "검색"; btn.disabled = false; };

    if (!window.kakao?.maps?.services) {
      resetBtn();
      showToast("카카오맵 서비스를 불러오는 중입니다. 잠시 후 다시 시도해 주세요.", "error");
      return;
    }

    const ps = new kakao.maps.services.Places();
    ps.keywordSearch(raw, (data, status) => {
      resetBtn();
      if (status !== kakao.maps.services.Status.OK || !data.length) {
        showToast("검색 결과가 없습니다. 다른 키워드나 주소로 시도해 보세요.", "error");
        return;
      }
      reportResults = sortByRegion(data);
      reportPage = 1;
      renderReportResults();
    }, { size: 15 });
  }

  // 서울·경기·인천 우선 정렬
  function sortByRegion(data) {
    const PRIORITY = ["서울", "경기", "인천"];
    const regionRank = (p) => {
      const addr = p.road_address_name || p.address_name || "";
      const idx = PRIORITY.findIndex((r) => addr.startsWith(r));
      return idx === -1 ? PRIORITY.length : idx;
    };
    return data
      .map((p, i) => ({ p, i, rank: regionRank(p) }))
      .sort((a, b) => a.rank - b.rank || a.i - b.i)
      .map((x) => x.p);
  }

  function renderReportResults() {
    const resultsEl = document.getElementById("report-place-results");
    document.getElementById("report-selected-card").style.display = "none";
    resultsEl.style.display = "block";

    const total = reportResults.length;
    const totalPages = Math.ceil(total / REPORT_PAGE_SIZE);
    const start = (reportPage - 1) * REPORT_PAGE_SIZE;
    const pageItems = reportResults.slice(start, start + REPORT_PAGE_SIZE);

    const pager = totalPages > 1
      ? `<div class="prl-pager">${Array.from({ length: totalPages }, (_, i) =>
          `<button type="button" class="prl-page ${i + 1 === reportPage ? "active" : ""}" data-page="${i + 1}">${i + 1}</button>`
        ).join("")}</div>`
      : "";

    resultsEl.innerHTML = `
      <div class="prl-title">가게를 선택해 주세요 (총 ${total}개)</div>
      ${pageItems.map((p, i) => `
        <div class="prl-item" data-idx="${start + i}">
          <div class="prl-name">${escapeHtml(p.place_name)}</div>
          <div class="prl-addr">${escapeHtml(p.road_address_name || p.address_name)}</div>
          ${p.category_name ? `<div class="prl-cat">${escapeHtml(p.category_name.split(" > ").pop())}</div>` : ""}
          ${p.phone ? `<div class="prl-phone">📞 ${escapeHtml(p.phone)}</div>` : ""}
        </div>
      `).join("")}
      ${pager}
    `;
    resultsEl.querySelectorAll(".prl-item").forEach((item) => {
      item.addEventListener("click", () => {
        selectReportPlace(reportResults[Number(item.dataset.idx)]);
        resultsEl.style.display = "none";
      });
    });
    resultsEl.querySelectorAll(".prl-page").forEach((btn) => {
      btn.addEventListener("click", () => {
        reportPage = Number(btn.dataset.page);
        renderReportResults();
      });
    });
  }

  // 한마디 글자 수 카운터
  const commentEl = document.getElementById("report-comment");
  const counterEl = document.getElementById("comment-counter");
  if (commentEl && counterEl) {
    commentEl.addEventListener("input", () => {
      const len = commentEl.value.length;
      counterEl.textContent = `${len}/300`;
      counterEl.className = "char-counter" + (len >= 300 ? " at-limit" : len >= 250 ? " near-limit" : "");
    });
  }

  // 검색 버튼 클릭
  document.getElementById("btn-report-address").addEventListener("click", runReportSearch);
  // 입력칸에서 엔터로도 검색 (form submit 방지)
  document.getElementById("report-search-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      runReportSearch();
    }
  });

  function selectReportPlace(place) {
    reportGeocoderResult = { lat: parseFloat(place.y), lng: parseFloat(place.x) };
    const addr = place.road_address_name || place.address_name || "";
    document.getElementById("report-name").value = place.place_name || "";
    document.getElementById("report-address").value = addr;

    document.getElementById("spc-name").textContent = place.place_name || "";
    document.getElementById("spc-addr").textContent = addr;
    document.getElementById("spc-coords").textContent =
      `위도 ${reportGeocoderResult.lat.toFixed(5)}, 경도 ${reportGeocoderResult.lng.toFixed(5)}`;
    if (place.phone) document.getElementById("spc-coords").textContent += `  📞 ${place.phone}`;

    // 네이버 맵 바로가기 링크 설정
    const naverLink = document.getElementById("spc-naver-link");
    if (naverLink) {
      const q = encodeURIComponent((place.place_name || "") + " " + addr);
      naverLink.href = "https://map.naver.com/p/search/" + q;
    }

    document.getElementById("report-selected-card").style.display = "block";
    showToast(`'${place.place_name}' 선택됐습니다!`, "success");
  }

  document.getElementById("btn-change-place")?.addEventListener("click", () => {
    document.getElementById("report-selected-card").style.display = "none";
    document.getElementById("report-name").value = "";
    document.getElementById("report-address").value = "";
    reportGeocoderResult = null;
    document.getElementById("report-search-input").focus();
  });

  // 제보 제출
  document.getElementById("report-form").addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("report-name").value.trim();
    const address = document.getElementById("report-address").value.trim();

    if (!name || !address || !reportGeocoderResult) {
      showToast("가게를 검색하고 목록에서 선택해 주세요.", "error");
      return;
    }

    const brands = [];
    document.querySelectorAll("#report-brands .brand-checkbox.checked").forEach((el) => {
      const val = el.dataset.value;
      if (val === "기타") {
        const custom = document.getElementById("report-other-brand").value.trim().slice(0, 100);
        if (custom) brands.push(custom);
      } else {
        brands.push(val);
      }
    });

    if (brands.length === 0) {
      showToast("논알콜 종류를 1개 이상 선택해 주세요.", "error");
      return;
    }

    const btn = document.getElementById("btn-report-submit");
    btn.textContent = "제보 중...";
    btn.disabled = true;

    try {
      // firestore.rules 의 길이 제한과 맞춘다 (이름 100, 주소 200, 한마디 500, 제보자 100, 브랜드 20개)
      await db.collection("reports").add({
        name: name.slice(0, 100),
        address: address.slice(0, 200),
        lat: reportGeocoderResult.lat,
        lng: reportGeocoderResult.lng,
        brands: brands.slice(0, 20),
        comment: document.getElementById("report-comment").value.trim().slice(0, 500),
        reportedBy: String(currentUser?.nickname || "익명").slice(0, 100),
        status: "pending",
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });

      closeReportModal();
      if (!currentUser) showLoginNudge("제보 고마워요! 🙏 다음엔 로그인하고 제보하면 닉네임이 제보자로 남아요.");
      else if (window.NAMSupport && window.NAMSupport.thanks) window.NAMSupport.thanks();
      else showToast("제보 완료! 관리자 확인 후 지도에 표시됩니다. 🙏", "success");
    } catch (err) {
      console.error(err);
      showToast("제보 중 오류가 발생했습니다. 다시 시도해 주세요.", "error");
    } finally {
      btn.textContent = "제보하기";
      btn.disabled = false;
    }
  });
}

function openReportModal() {
  document.getElementById("report-form").reset();
  document.getElementById("report-search-input").value = "";
  reportGeocoderResult = null;
  const ctr = document.getElementById("comment-counter");
  if (ctr) { ctr.textContent = "0/300"; ctr.className = "char-counter"; }
  document.getElementById("report-place-results").style.display = "none";
  document.getElementById("report-selected-card").style.display = "none";
  document.getElementById("report-name").value = "";
  document.getElementById("report-address").value = "";
  document.querySelectorAll("#report-brands .brand-checkbox").forEach((c) => c.classList.remove("checked"));
  document.getElementById("report-other-input").style.display = "none";
  document.getElementById("report-modal-overlay").classList.add("active");
}

function closeReportModal() {
  document.getElementById("report-modal-overlay").classList.remove("active");
}

// ─── Toast ─────────────────────────────────────────

function showToast(msg, type = "") {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = type;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3000);
}

// ─── 지도 메시지 ───────────────────────────────────

function showMapMessage(msg, isError = false) {
  const el = document.getElementById("map-message");
  if (isError) isMapBlocked = true;
  const mark = isError
    ? `<span aria-hidden="true">⚠️</span>`
    : `<span class="map-spinner" aria-hidden="true"></span>`;
  el.innerHTML = `${mark}<span>${msg}</span>`;
  el.classList.remove("hidden");
}

function hideMapMessage() {
  if (isMapBlocked) return;
  document.getElementById("map-message").classList.add("hidden");
}

function createNonMarkerElement(premium) {
  const markerEl = document.createElement("div");
  markerEl.className = "non-marker" + (premium ? " premium" : "");
  markerEl.setAttribute("role", "button");
  markerEl.tabIndex = 0;
  markerEl.setAttribute("aria-label", "논알콜 가게 마커");
  markerEl.innerHTML = `
    <svg class="non-pin-svg" width="${NON_PIN_WIDTH_PX}" height="${NON_PIN_HEIGHT_PX}" viewBox="0 0 44 52" aria-hidden="true" focusable="false">
      <path d="M22 50.2c.5 0 8.4-9.4 13.4-16.4C39.8 27.6 42 23.2 42 19 42 9.4 33.9 2 22 2S2 9.4 2 19c0 4.2 2.2 8.6 6.6 14.8C13.6 40.8 21.5 50.2 22 50.2z" fill="${premium ? "#f59e0b" : "#2563eb"}" stroke="#ffffff" stroke-width="2"/>
      <text x="22" y="23" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="800" font-family="Pretendard, -apple-system, BlinkMacSystemFont, sans-serif" letter-spacing="0.3">NON</text>
    </svg>${premium ? '<span class="non-pin-star" aria-hidden="true">★</span>' : ""}
  `;
  if (premium) markerEl.setAttribute("aria-label", "논알콜맵 인증 가게 마커");
  return markerEl;
}

function isAnyModalOpen() {
  return !!document.querySelector(".modal-overlay.active");
}

// ─── 유틸 ─────────────────────────────────────────

// 이미 이스케이프된 주소에서 "23-10" 같은 번지가 줄바꿈으로 쪼개지지 않게 묶는다
function keepNumbersTogether(escaped) {
  return String(escaped || "").replace(/\d+(?:-\d+)+/g, (m) => `<span class="nowrap">${m}</span>`);
}

function escapeHtml(str) {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// 설명에서 출처 표기(soberwave·블로그·공식 확인 등) 제거 - 화면에 노출하지 않음
function cleanDescription(str) {
  if (!str) return "";
  return str
    // 괄호 안에 출처 키워드(확인/출처/soberwave/블로그/공식/네이버)가 들어간 부분 제거
    .replace(/[\(（][^)）]*(확인|출처|soberwave|블로그|공식|네이버)[^)）]*[\)）]/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

// ─── 앱 시작 ───────────────────────────────────────

window.onload = function () {
  initFirebase();
  renderFilterBar();
  initReportModal();
  initSearchToggle();
  initMobileTopbar();
  // initMap은 카카오맵 SDK 로드 후 자동 호출됨 (index.html 참고)
};

// ─── 첫 방문 안내 팝업 (오늘 하루 보지 않기) ───────
const WELCOME_HIDE_KEY = "nonmap-welcome-hidden-date";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// ─── 홈 화면에 추가 (PWA 설치) 안내 ─────────────────
const INSTALL_SNOOZE_KEY = "nonmap-install-snooze-until";
const INSTALL_DONE_KEY = "nonmap-installed";
const INSTALL_SNOOZE_DAYS = 7;
const INSTALL_HANDOFF_PARAM = "nonmap_install";
let deferredInstallPrompt = null;

// 카톡·네이버·인스타 안에서 "브라우저로 열기"로 넘어온 경우: 첫 방문 팝업을 건너뛰고 설치 안내를 바로 띄운다
const INSTALL_HANDOFF = (() => {
  try {
    const url = new URL(location.href);
    if (!url.searchParams.has(INSTALL_HANDOFF_PARAM)) return false;
    url.searchParams.delete(INSTALL_HANDOFF_PARAM);
    url.searchParams.delete("openExternalBrowser");
    history.replaceState(null, "", url.pathname + url.search + url.hash);
    return true;
  } catch (e) { return false; }
})();

// 안드로이드 크롬·삼성 인터넷: 설치 가능해지면 브라우저가 이 이벤트를 준다 (일찍 받아둬야 함)
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  document.dispatchEvent(new Event("nonmap:installable"));
});
window.addEventListener("appinstalled", () => {
  try { localStorage.setItem(INSTALL_DONE_KEY, "1"); } catch (e) {}
  document.getElementById("install-banner")?.classList.remove("show");
});

if ("serviceWorker" in navigator && location.protocol === "https:") {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

function isStandaloneApp() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function detectInstallEnv() {
  const ua = navigator.userAgent || "";
  const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(ua);
  const inApps = [
    [/KAKAOTALK/i, "카카오톡", "kakao"],
    [/NAVER\(inapp/i, "네이버 앱"],
    [/Instagram/i, "인스타그램"],
    [/FBAN|FBAV/i, "페이스북"],
    [/Line\//i, "라인", "line"],
    [/BAND\//i, "밴드"],
    [/DaumApps/i, "다음 앱"],
    [/everytimeApp/i, "에브리타임"],
  ];
  for (const [re, appName, kind] of inApps) {
    if (re.test(ua)) return { type: "inapp", appName, kind: kind || "generic", isIOS, isAndroid };
  }
  if (isIOS) return { type: "ios", isIOS, isAndroid };
  if (isAndroid) return { type: "android", isIOS, isAndroid };
  return { type: "other", isIOS, isAndroid };
}

// 앱 안 브라우저에서 휴대폰의 진짜 브라우저로 넘긴다 (넘어간 쪽에서 설치 안내가 바로 뜨도록 표시를 붙인다)
function openInExternalBrowser(env) {
  const target = new URL(location.href);
  target.searchParams.set(INSTALL_HANDOFF_PARAM, "1");
  const targetUrl = target.toString();
  if (env.kind === "kakao") {
    location.href = "kakaotalk://web/openExternal?url=" + encodeURIComponent(targetUrl);
  } else if (env.kind === "line") {
    target.searchParams.set("openExternalBrowser", "1");
    location.href = target.toString();
  } else if (env.isAndroid) {
    const noScheme = targetUrl.replace(/^https?:\/\//, "");
    location.href = "intent://" + noScheme +
      "#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=" +
      encodeURIComponent(targetUrl) + ";end";
  } else if (env.isIOS) {
    location.href = targetUrl.replace(/^https:\/\//, "x-safari-https://");
  }
}

function initInstallBanner() {
  const banner = document.getElementById("install-banner");
  if (!banner || banner.dataset.ready) return;
  banner.dataset.ready = "1";

  // 휴대폰에서만, 이미 앱으로 열었거나 설치했으면 안 띄운다
  const isMobile = window.matchMedia("(max-width: 640px)").matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!isMobile || isStandaloneApp()) return;
  try {
    if (localStorage.getItem(INSTALL_DONE_KEY)) return;
    const until = Number(localStorage.getItem(INSTALL_SNOOZE_KEY) || 0);
    if (!INSTALL_HANDOFF && until && Date.now() < until) return;
  } catch (e) {}

  const env = detectInstallEnv();
  if (env.type === "other") return;

  const sub = document.getElementById("install-sub");
  const showOnly = (id) => {
    ["install-btn-android", "install-btn-open", "install-steps-ios", "install-steps-menu", "install-steps-inapp"]
      .forEach((x) => { const el = document.getElementById(x); if (el) el.hidden = x !== id; });
  };

  function hide(snooze) {
    banner.classList.remove("show");
    banner.setAttribute("aria-hidden", "true");
    if (snooze) {
      try { localStorage.setItem(INSTALL_SNOOZE_KEY, String(Date.now() + INSTALL_SNOOZE_DAYS * 86400000)); } catch (e) {}
    }
  }
  function show() {
    if (isStandaloneApp()) return;
    banner.classList.add("show");
    banner.setAttribute("aria-hidden", "false");
  }

  function configure() {
    if (env.type === "inapp") {
      showOnly("install-btn-open");
      document.getElementById("install-btn-open")?.classList.toggle("kakao", env.kind === "kakao");
      if (sub) sub.textContent = `${env.appName} 안에서는 홈 화면 추가가 안 돼요. 버튼을 누르면 브라우저로 넘어가요`;
    } else if (env.type === "ios") {
      showOnly("install-steps-ios");
    } else if (deferredInstallPrompt) {
      showOnly("install-btn-android");
    } else {
      showOnly("install-steps-menu");
    }
  }

  document.getElementById("install-close")?.addEventListener("click", () => hide(true));
  document.getElementById("install-later")?.addEventListener("click", () => hide(true));
  document.getElementById("install-btn-open")?.addEventListener("click", () => {
    let left = false;
    const markLeft = () => { left = true; };
    document.addEventListener("visibilitychange", markLeft, { once: true });
    window.addEventListener("pagehide", markLeft, { once: true });
    openInExternalBrowser(env);
    // 1.5초 뒤에도 화면이 그대로면 넘어가지 못한 것: 메뉴로 여는 방법을 함께 보여준다
    setTimeout(() => {
      if (!left && !document.hidden) {
        const steps = document.getElementById("install-steps-inapp");
        if (steps) steps.hidden = false;
      }
    }, 1500);
  });
  document.getElementById("install-btn-android")?.addEventListener("click", async () => {
    if (!deferredInstallPrompt) { showOnly("install-steps-menu"); return; }
    const promptEvent = deferredInstallPrompt;
    deferredInstallPrompt = null;
    promptEvent.prompt();
    try {
      const { outcome } = await promptEvent.userChoice;
      if (outcome === "accepted") {
        try { localStorage.setItem(INSTALL_DONE_KEY, "1"); } catch (e) {}
        hide(false);
      } else {
        hide(true);
      }
    } catch (e) { hide(true); }
  });
  // 배너가 떠 있는 동안 설치 가능 신호가 오면 버튼으로 바꿔준다
  document.addEventListener("nonmap:installable", () => { if (env.type === "android") configure(); });

  // 첫 방문 팝업이 닫힌 뒤에 띄운다 (겹치지 않게). 브라우저로 넘어온 경우는 팝업 없이 바로.
  const welcome = document.getElementById("welcome-overlay");
  const start = () => {
    // 안드로이드는 설치 가능 신호를 잠깐 기다렸다가 버튼/메뉴 안내 중 하나를 고른다
    const wait = env.type === "android" ? (INSTALL_HANDOFF ? 1500 : 2500) : (INSTALL_HANDOFF ? 300 : 1200);
    setTimeout(() => { configure(); show(); }, wait);
  };
  if (welcome && welcome.classList.contains("active")) {
    const obs = new MutationObserver(() => {
      if (!welcome.classList.contains("active")) { obs.disconnect(); start(); }
    });
    obs.observe(welcome, { attributes: true, attributeFilter: ["class"] });
  } else {
    start();
  }
}

// 지도·이미지 로딩(window.onload)을 기다리지 않고 화면 구조가 준비되면 바로 띄운다
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => { initShare(); initWelcomePopup(); initInstallBanner(); });
} else {
  initShare();
  initWelcomePopup();
  initInstallBanner();
}

// ─── 친구에게 공유하기 ─────────────────────────────
const SHARE_BASE_URL = "https://nonalcoholmap.com/";
const SHARE_TITLE = "논알콜맵 - 논알콜 맥주·하이볼·칵테일·와인 파는 가게 지도";
const SHARE_TEXT = "술 줄이고 싶을 때, 운전할 때, 임산부일 때! 논알콜 파는 가게를 지도에서 찾아보세요 🍻";

let shareTarget = null; // null 이면 논알콜맵 전체, 가게 객체면 그 가게 하나

// 어떤 방법으로 공유됐는지 Vercel 분석에서 볼 수 있게 utm_source 를 붙인다
function shareUrl(source) {
  if (shareTarget) {
    return SHARE_BASE_URL + "?place=" + encodeURIComponent(shareTarget.id) + "&utm_source=" + encodeURIComponent(source + "_place");
  }
  return SHARE_BASE_URL + "?utm_source=" + encodeURIComponent(source);
}

function placeDrinksText(place) {
  return (place.brands || []).map((b) => b.replace(" (종류 무관)", "")).slice(0, 3).join(", ");
}

function openShare(place) {
  const overlay = document.getElementById("share-overlay");
  if (!overlay) return;
  shareTarget = place && place.id ? place : null;
  const title = document.getElementById("share-title");
  const sub = document.querySelector("#share-overlay .share-sub");
  if (shareTarget) {
    if (title) title.textContent = `'${shareTarget.name}' 친구에게 보내기`;
    if (sub) sub.innerHTML = `여기 <b>${escapeHtml(placeDrinksText(shareTarget) || "논알콜")}</b> 있대요 🍻<br><span style="font-size:13px;color:#6b7280">📍 ${escapeHtml(shareTarget.address || "")}</span>`;
  } else {
    if (title) title.textContent = "친구에게 논알콜맵 알려주기";
    if (sub) sub.innerHTML = "술 줄이고 싶은 친구, 운전하는 친구,<br>임산부 친구에게 논알콜 파는<br>가게 지도를 보내 주세요 🍻";
  }
  const storyBtn = document.getElementById("share-story");
  if (storyBtn) storyBtn.hidden = !(shareTarget && window.NAMShareCard);
  const urlEl = document.getElementById("share-url");
  if (urlEl) {
    let shown = shareUrl("share_link").replace(/^https:\/\//, "").replace(/[?&]utm_source=[^&]*/, "").replace(/\/$/, "");
    try { shown = decodeURIComponent(shown); } catch (e) {}
    urlEl.textContent = shown;
  }
  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
}
function closeShare() {
  const overlay = document.getElementById("share-overlay");
  if (!overlay) return;
  overlay.classList.remove("active");
  overlay.setAttribute("aria-hidden", "true");
}

// 다국어: i18n.js 가 없을 때도 동작하도록
if (typeof window.t !== "function") window.t = (ko, ...a) => ko.replace(/\{(\d)\}/g, (_, i) => (a[+i] ?? ""));

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e2) {}
    ta.remove();
    return ok;
  }
}

async function shareNative(source) {
  if (!navigator.share) return false;
  const title = shareTarget ? t("{0} - 논알콜맵", shareTarget.name) : t(SHARE_TITLE);
  const text = shareTarget
    ? t("여기 {0} 있대요 🍻 {1}", placeDrinksText(shareTarget) || t("논알콜"), shareTarget.address || "")
    : t(SHARE_TEXT);
  try {
    await navigator.share({ title, text, url: shareUrl(source) });
    return true;
  } catch (e) {
    return e && e.name === "AbortError"; // 사용자가 취소한 것은 실패로 보지 않는다
  }
}

function shareKakao() {
  const url = shareUrl("share_kakao");
  if (!window.Kakao || typeof KAKAO_MAP_KEY === "undefined") return false;
  try {
    if (!Kakao.isInitialized()) Kakao.init(KAKAO_MAP_KEY);
    Kakao.Share.sendDefault({
      objectType: "feed",
      content: {
        title: shareTarget ? t("{0} · 논알콜맵", shareTarget.name) : t("논알콜맵"),
        description: shareTarget
          ? t("여기 {0} 있대요 🍻\n📍 {1}", placeDrinksText(shareTarget) || t("논알콜"), shareTarget.address || "")
          : t("논알콜 맥주·하이볼·칵테일·와인 파는 가게를 지도에서 찾아보세요 🍻"),
        imageUrl: SHARE_BASE_URL + "icon-512.png",
        imageWidth: 512,
        imageHeight: 512,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [{ title: shareTarget ? t("가게 위치 보기") : t("지도 보기"), link: { mobileWebUrl: url, webUrl: url } }],
    });
    return true;
  } catch (e) {
    console.warn("카카오톡 공유 실패", e);
    return false;
  }
}

// ─── 가게 정보 수정 신고 (reports 에 type: "correction" 으로 저장) ───
let correctionTarget = null;

function openCorrection(place) {
  const overlay = document.getElementById("correction-overlay");
  if (!overlay || !place) return;
  correctionTarget = place;
  document.getElementById("correction-form").reset();
  document.getElementById("correction-place").innerHTML =
    `<b>${escapeHtml(place.name)}</b><br><span style="font-size:13px;color:#6b7280">📍 ${escapeHtml(place.address || "")}</span>`;
  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
}
function closeCorrection() {
  const overlay = document.getElementById("correction-overlay");
  if (!overlay) return;
  overlay.classList.remove("active");
  overlay.setAttribute("aria-hidden", "true");
}

function initCorrection() {
  const overlay = document.getElementById("correction-overlay");
  if (!overlay || overlay.dataset.ready) return;
  overlay.dataset.ready = "1";
  document.getElementById("correction-close")?.addEventListener("click", closeCorrection);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeCorrection(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("active")) closeCorrection();
  });
  document.getElementById("correction-form")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const place = correctionTarget;
    const reason = document.querySelector('input[name="correction-reason"]:checked')?.value;
    if (!place || !reason) return;
    const btn = document.getElementById("correction-submit");
    btn.disabled = true;
    btn.textContent = "보내는 중...";
    try {
      if (!window.db) initFirebase();
      await db.collection("reports").add({
        type: "correction",
        placeId: String(place.id),
        name: String(place.name || "").slice(0, 100),
        address: String(place.address || "").slice(0, 200),
        reason,
        comment: document.getElementById("correction-comment").value.trim().slice(0, 300),
        reportedBy: String(currentUser?.nickname || "익명").slice(0, 100),
        status: "pending",
        createdAt: firebase.firestore.FieldValue.serverTimestamp(),
      });
      closeCorrection();
      showToast("신고가 접수됐어요. 확인 후 반영할게요 🙏", "success");
    } catch (err) {
      console.error("정보 수정 신고 실패", err);
      showToast("신고를 보내지 못했어요. 잠시 후 다시 시도해 주세요.", "error");
    } finally {
      btn.disabled = false;
      btn.textContent = "신고 보내기";
    }
  });
}

function initShare() {
  initCorrection();
  const overlay = document.getElementById("share-overlay");
  if (!overlay || overlay.dataset.ready) return;
  overlay.dataset.ready = "1";

  const urlEl = document.getElementById("share-url");
  if (urlEl) urlEl.textContent = SHARE_BASE_URL.replace(/^https:\/\//, "").replace(/\/$/, "");
  if (navigator.share) document.getElementById("share-native").hidden = false;

  document.getElementById("btn-share-pc")?.addEventListener("click", () => openShare(null));
  document.getElementById("mobile-share-btn")?.addEventListener("click", () => openShare(null));
  document.getElementById("share-close")?.addEventListener("click", closeShare);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) closeShare(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("active")) closeShare();
  });

  document.getElementById("share-kakao")?.addEventListener("click", async () => {
    if (shareKakao()) { closeShare(); return; }
    // 카카오가 안 되면 휴대폰 공유창 → 그것도 없으면 링크 복사
    if (await shareNative("share_app")) { closeShare(); return; }
    const ok = await copyText(shareUrl("share_link"));
    if (typeof showToast === "function") {
      showToast(ok ? "카카오톡 공유가 안 돼서 링크를 복사했어요. 카톡에 붙여넣어 주세요!" : "공유에 실패했어요. 주소창의 링크를 복사해 주세요.", ok ? "success" : "error");
    }
  });
  document.getElementById("share-native")?.addEventListener("click", async () => {
    if (await shareNative("share_app")) closeShare();
  });
  document.getElementById("share-story")?.addEventListener("click", async () => {
    if (!shareTarget || !window.NAMShareCard) return;
    const p = shareTarget;
    const tags = (p.brands || []).map((b) => b.replace(" (종류 무관)", ""));
    await window.NAMShareCard.share({ name: p.name, address: p.address, tags, url: shareUrl("share_story") });
  });
  document.getElementById("share-copy")?.addEventListener("click", async (e) => {
    const btn = e.currentTarget;
    const label = document.getElementById("share-copy-label");
    const ok = await copyText(shareUrl("share_link"));
    if (label) label.textContent = ok ? "링크 복사됨 ✓ 붙여넣어 보내세요" : "복사 실패 — 주소창 링크를 복사해 주세요";
    btn.classList.toggle("done", ok);
    setTimeout(() => { if (label) label.textContent = "링크 복사"; btn.classList.remove("done"); }, 2500);
  });
}

function initWelcomePopup() {
  const overlay = document.getElementById("welcome-overlay");
  if (!overlay || overlay.dataset.ready) return;
  overlay.dataset.ready = "1";

  let hiddenDate = null;
  try { hiddenDate = localStorage.getItem(WELCOME_HIDE_KEY); } catch (e) {}
  if (hiddenDate === todayKey() || INSTALL_HANDOFF || LINKED_PLACE_ID) return;

  const skip = document.getElementById("welcome-skip-today");

  function close() {
    if (skip && skip.checked) {
      try { localStorage.setItem(WELCOME_HIDE_KEY, todayKey()); } catch (e) {}
    }
    overlay.classList.remove("active");
    overlay.setAttribute("aria-hidden", "true");
  }

  document.getElementById("welcome-close")?.addEventListener("click", close);
  // "논알콜 가게 찾기" → 내 주변부터 보여 준다 (위치 권한은 여기서 처음 묻는다)
  document.getElementById("welcome-find")?.addEventListener("click", () => { close(); lsSet(NEAR_ASKED_KEY, "1"); document.getElementById("near-prompt")?.remove(); goMyLocation(false); });
  document.getElementById("welcome-shop")?.addEventListener("click", close);
  document.getElementById("welcome-share")?.addEventListener("click", () => {
    close();
    openShare(null);
  });
  document.getElementById("welcome-report")?.addEventListener("click", () => {
    close();
    // 제보 폼의 버튼 연결(initReportModal)은 window.onload 에서 끝나므로 그 뒤에 연다
    if (document.readyState === "complete") openReportModal();
    else window.addEventListener("load", () => setTimeout(openReportModal, 0), { once: true });
  });
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("active")) close();
  });

  overlay.classList.add("active");
  overlay.setAttribute("aria-hidden", "false");
}

// ─── 모바일: 검색/필터 섹션 토글 ───────────────────
function initSearchToggle() {
  const btn = document.getElementById("btn-toggle-search");
  const section = document.getElementById("search-section");
  const backdrop = document.getElementById("search-backdrop");
  const closeBtn = document.getElementById("btn-close-search");
  const doSearchBtn = document.getElementById("btn-do-search");
  // 모바일 상단바 검색 pill + 지도 위 검색 pill 모두 같은 팝업을 연다
  const mobilePill = document.getElementById("mobile-search-pill");
  const mobileFilterPill = document.getElementById("mobile-filter-pill");
  if (!section) return;

  // 원래 위치 복원용 앵커 (삼성 인터넷 등에서 overflow 부모 안의 position:fixed가
  // 터치 이벤트를 못 받는 버그 때문에, 열 때 body 최상위로 이동시킴)
  const anchor = document.createComment("search-section-anchor");
  section.parentNode.insertBefore(anchor, section);

  function setOpen(open) {
    if (open) {
      document.body.appendChild(section);
      if (backdrop) document.body.appendChild(backdrop);
    }
    section.classList.toggle("open", open);
    if (btn) btn.classList.toggle("active", open);
    if (backdrop) backdrop.classList.toggle("open", open);
    if (btn) btn.textContent = open ? "🔍 검색 닫기" : "🔍 논알콜 판매 가게 검색";
    if (!open) {
      applyFilters(); // 팝업 닫힐 때 지도 마커 확정 반영
      if (anchor.parentNode) anchor.parentNode.insertBefore(section, anchor);
    }
  }

  const focusSearch = () => {
    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.scrollTop = 0;
    document.getElementById("search-input")?.focus();
  };
  if (btn) btn.addEventListener("click", focusSearch);
  if (mobilePill) mobilePill.addEventListener("click", focusSearch);
  if (mobileFilterPill) mobileFilterPill.addEventListener("click", focusSearch);
  if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
  if (backdrop) backdrop.addEventListener("click", () => setOpen(false));
  if (doSearchBtn) doSearchBtn.addEventListener("click", () => {
    const input = document.getElementById("search-input");
    if (input) currentSearch = input.value.trim().toLowerCase();
    setOpen(false);
  });
}

// ─── 모바일 상단바: 프로필/로그인 드롭다운 + 현재 위치 ───
function initMobileTopbar() {
  // 프로필 드롭다운 토글
  const avatarBtn = document.getElementById("mobile-avatar-btn");
  const profileMenu = document.getElementById("mobile-profile-menu");
  if (avatarBtn && profileMenu) {
    avatarBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      profileMenu.classList.toggle("open");
    });
    document.addEventListener("click", () => profileMenu.classList.remove("open"));
  }

  // 로그아웃
  document.getElementById("mobile-btn-logout-dd")?.addEventListener("click", () => {
    profileMenu?.classList.remove("open");
    logout();
  });

  // 로그인
  document.getElementById("mobile-btn-login-dd")?.addEventListener("click", () => {
    profileMenu?.classList.remove("open");
    openAuthModal();
  });

  // 제보 pill
  document.getElementById("mobile-report-pill")?.addEventListener("click", openReportModal);

  // 시크릿 pill (모바일) + PC 버튼
  const secretOverlay = document.getElementById("secret-modal-overlay");
  const secretClose = document.getElementById("secret-modal-close");
  function openSecretModal() {
    if (!secretOverlay) return;
    secretOverlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }
  document.getElementById("mobile-secret-pill")?.addEventListener("click", openSecretModal);
  document.getElementById("btn-secret-pc")?.addEventListener("click", openSecretModal);

  secretClose?.addEventListener("click", () => {
    secretOverlay.classList.remove("active");
    document.body.style.overflow = "";
  });
  secretOverlay?.addEventListener("click", (e) => {
    if (e.target === secretOverlay) {
      secretOverlay.classList.remove("active");
      document.body.style.overflow = "";
    }
  });

  // 현재 위치 파란 원 표시
  window.showUserLocation = function (latlng) {
    userLatLng = latlng;
    if (userLocationOverlay) userLocationOverlay.setMap(null);
    const el = document.createElement("div");
    el.className = "user-location-marker";
    el.innerHTML = `<div class="ulm-pulse"></div><div class="ulm-dot"></div>`;
    userLocationOverlay = new kakao.maps.CustomOverlay({
      position: latlng,
      content: el,
      map,
      yAnchor: 0.5,
      xAnchor: 0.5,
      zIndex: 4,
    });
  };

  // 현재 위치
  document.getElementById("mobile-location-btn")?.addEventListener("click", () => {
    if (!navigator.geolocation) { showToast("위치 정보를 지원하지 않는 브라우저입니다.", "error"); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (!map) return;
        const latlng = new kakao.maps.LatLng(pos.coords.latitude, pos.coords.longitude);
        map.setCenter(latlng);
        map.setLevel(4);
        showUserLocation(latlng);
      },
      () => showToast("위치 정보를 가져올 수 없습니다.", "error"),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });
}
