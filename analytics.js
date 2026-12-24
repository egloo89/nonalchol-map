// 1) Vercel Web Analytics: 페이지뷰는 스크립트가 자동으로 보내고, 구매 클릭은 Pro의 커스텀 이벤트
// 2) 일자별 방문자 수: 아래 countDailyVisit 가 Firestore 에 세고, 관리자 페이지(admin.html)에서만 보여준다.
//
// 구매 클릭은 Pro의 커스텀 이벤트
// (속성 2개: 상품명, utm_source)로 보낸다. 링크 이동은 막거나 기다리지 않는다.
window.va = window.va || function () {
  (window.vaq = window.vaq || []).push(arguments);
};

var UTM_SOURCE_KEY = "nonalchol_utm_source";

function readUtmSource() {
  try {
    var fromUrl = new URLSearchParams(location.search).get("utm_source");
    if (fromUrl) {
      sessionStorage.setItem(UTM_SOURCE_KEY, fromUrl.slice(0, 255));
      return fromUrl;
    }
    return sessionStorage.getItem(UTM_SOURCE_KEY) || "";
  } catch (e) {
    return "";
  }
}

readUtmSource();

window.trackCoupangClick = function (productName) {
  var product = String(productName || "").trim().slice(0, 255);
  var source = String(readUtmSource() || "(none)").slice(0, 255);
  try {
    window.va("event", {
      name: "coupang_click",
      data: { product: product, utm_source: source },
    });
  } catch (e) {}
};

// ─── 일자별 방문자 수 (관리자 페이지 통계용) ─────────────────
// Firestore stats_daily/{YYYY-MM-DD(한국 시간)} 문서의 숫자를 1씩 올린다.
//  - pageviews: 페이지를 열 때마다 +1
//  - visitors : 같은 브라우저는 하루에 한 번만 +1
// 관리자 페이지와, 관리자 페이지를 열어 본 적이 있는 브라우저는 세지 않는다.
(function countDailyVisit() {
  var PROJECT = "non-alchol-map";
  var API_KEY = "AIzaSyDG15N1TK5mSKTgYsJz5huZjQWlQDbWDjM";
  var VISIT_DAY_KEY = "nonmap-visit-day";
  var ADMIN_FLAG_KEY = "nonmap-is-admin";

  try {
    if (/\/admin(\.html)?$/.test(location.pathname)) {
      localStorage.setItem(ADMIN_FLAG_KEY, "1");
      return;
    }
    if (localStorage.getItem(ADMIN_FLAG_KEY) === "1") return;
    if (location.protocol !== "https:") return; // 로컬 테스트는 세지 않는다
    if (/bot|crawl|spider|slurp|headless|lighthouse/i.test(navigator.userAgent)) return;
  } catch (e) { return; }

  var day;
  try {
    day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  } catch (e) { return; }

  var isNewVisitor = true;
  try {
    isNewVisitor = localStorage.getItem(VISIT_DAY_KEY) !== day;
  } catch (e) {}

  var base = "projects/" + PROJECT + "/databases/(default)/documents";
  var transforms = [{ fieldPath: "pageviews", increment: { integerValue: "1" } }];
  if (isNewVisitor) transforms.push({ fieldPath: "visitors", increment: { integerValue: "1" } });

  try {
    fetch("https://firestore.googleapis.com/v1/" + base + ":commit?key=" + API_KEY, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        writes: [{ transform: { document: base + "/stats_daily/" + day, fieldTransforms: transforms } }],
      }),
    }).then(function (res) {
      // 실제로 기록됐을 때만 '오늘 방문함'으로 표시한다 (실패하면 다음 방문 때 다시 센다)
      if (res.ok && isNewVisitor) {
        try { localStorage.setItem(VISIT_DAY_KEY, day); } catch (e) {}
      }
    }).catch(function () {});
  } catch (e) {}
})();

// ─── 단계별 숫자 (개인정보 없음) ─────────────────────────
// 가게 열람 → 길찾기 → 카드 노출 → 카드 누름 → 결제 를 날짜별 '횟수'로만 센다.
// 길찾기는 가게 ID별로도 센다(가게에 "한 달에 ○명이 길찾기를 했어요"를 보여주기 위해).
// Firestore funnel_daily/{YYYY-MM-DD(한국 시간)} — 숫자를 1씩만 올릴 수 있게 규칙으로 막아 두었다.
window.NAMStats = (function () {
  var PROJECT = "non-alchol-map";
  var API_KEY = "AIzaSyDG15N1TK5mSKTgYsJz5huZjQWlQDbWDjM";
  var EVENTS = { place_open: 1, directions: 1, card_shown: 1, card_click: 1, tip_paid: 1, adfree_paid: 1 };
  var current = "";
  function off() {
    try {
      if (localStorage.getItem("nonmap-is-admin") === "1") return true;
      if (location.protocol !== "https:") return true;
      if (/bot|crawl|spider|slurp|headless|lighthouse/i.test(navigator.userAgent)) return true;
    } catch (e) { return true; }
    return false;
  }
  function hit(ev, placeId) {
    if (!EVENTS[ev] || off()) return;
    if (ev === "directions") placeHit("dirs", placeId);
    var day;
    try { day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date()); }
    catch (e) { return; }
    var base = "projects/" + PROJECT + "/databases/(default)/documents";
    var doc = base + "/funnel_daily/" + day;
    var inc = function (f) { return { fieldPath: f, increment: { integerValue: "1" } }; };
    var id = ev === "directions" ? String(placeId || current || "") : "";
    var write;
    if (id && /^[A-Za-z0-9_-]{1,100}$/.test(id)) {
      write = {
        update: { name: doc, fields: { last: { stringValue: id } } },
        updateMask: { fieldPaths: ["last"] },
        updateTransforms: [inc("directions"), inc("dirs.`" + id + "`")],
      };
    } else {
      write = { transform: { document: doc, fieldTransforms: [inc(ev)] } };
    }
    try {
      fetch("https://firestore.googleapis.com/v1/" + base + ":commit?key=" + API_KEY, {
        method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
        body: JSON.stringify({ writes: [write] }),
      }).catch(function () {});
    } catch (e) {}
  }
  // ─── 사장님 리포트용 가게별 한 달 숫자: place_stats/{가게ID}__{YYYY-MM} ───
  // views(지도에서 봄)·dirs(길찾기)·calls(전화)·shares(공유)·web(공식 사이트). 개인정보는 없다.
  var PLACE_KINDS = { views: 1, dirs: 1, calls: 1, shares: 1, web: 1 };
  function placeHit(kind, placeId) {
    var id = String(placeId || current || "");
    if (!PLACE_KINDS[kind] || off() || !/^[A-Za-z0-9_-]{1,100}$/.test(id) || id.indexOf("__") !== -1) return;
    // 같은 사람이 같은 가게를 여러 번 열어도 하루 한 번만 '봄'으로 센다
    var month, day;
    try {
      day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
      month = day.slice(0, 7);
    } catch (e) { return; }
    if (kind === "views") {
      try {
        var k = "nam_seen_" + day, seen = JSON.parse(sessionStorage.getItem(k) || "{}");
        if (seen[id]) return;
        seen[id] = 1; sessionStorage.setItem(k, JSON.stringify(seen));
      } catch (e) {}
    }
    var base = "projects/" + PROJECT + "/databases/(default)/documents";
    var doc = base + "/place_stats/" + id + "__" + month;
    try {
      fetch("https://firestore.googleapis.com/v1/" + base + ":commit?key=" + API_KEY, {
        method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
        body: JSON.stringify({ writes: [{ transform: { document: doc, fieldTransforms: [{ fieldPath: kind, increment: { integerValue: "1" } }] } }] }),
      }).catch(function () {});
    } catch (e) {}
  }
  // 지금 열려 있는 가게 (길찾기 숫자를 가게별로 세는 데 쓴다)
  function setPlace(id) {
    current = String(id || "");
    hit("place_open");
    placeHit("views", current);
  }
  // 전화·공식 사이트 링크를 누르면 지금 열린 가게 숫자로 센다 (길찾기는 tip.js 가 hit("directions") 로 알려 준다)
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (!a || !current) return;
    var h = a.getAttribute("href") || "";
    if (/^tel:/i.test(h)) placeHit("calls");
    else if (a.hasAttribute("data-site")) placeHit("web");
  }, true);
  return { hit: hit, setPlace: setPlace, placeHit: placeHit };
})();
