// =====================================================
// 논알콜맵 월드 — 한국어가 아닌 사용자용 구글 지도 (한국 + 해외 가게 전부)
// - 한국어 사용자는 카카오맵(index.html)을 쓰고, 다른 언어는 이 페이지로 온다.
// - 가게 = 한국 가게(curated-places.js) + 해외 가게(world-places.js) + Firestore 에 승인된 가게
//   (운영자가 숨긴 가게 hidden_places 는 뺀다)
// - Firestore 읽기는 한국 지도와 같은 저장본(localStorage)을 같이 쓴다
// - 사용자 글·가게 정보는 화면에 넣기 전에 모두 esc() 로 이스케이프한다
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };
  try { localStorage.setItem("nam_region", "world"); } catch (e) {}

  var LANG_IDX = { ko: 0, en: 1, ja: 2, "zh-Hans": 3, "zh-Hant": 4, es: 5, pt: 6, fr: 7 };
  var CITIES = (window.WORLD_CITIES || []).map(function (c) {
    return { id: c.id, cc: c.cc, lat: c.lat, lng: c.lng, zoom: c.zoom || 12, tz: c.tz || [], n: c.n || [] };
  });
  function langIdx() {
    var lang = (window.I18N && I18N.lang) || document.documentElement.lang || "en";
    var i = LANG_IDX[lang]; if (i == null) i = LANG_IDX[lang.split("-")[0]];
    if (i == null && /^pt/i.test(lang)) i = LANG_IDX.pt;
    return i == null ? 1 : i;
  }
  function cityLabel(c) {
    var i = langIdx();
    return c.n[i] || c.n[1] || c.n[0] || c.id;
  }
  // 가게 설명·체인 이름을 휴대폰 언어로 (가게 이름·주소는 간판과 맞추려고 원래 글자 그대로 둔다)
  var WI = window.WORLD_I18N || { chains: {}, notes: {} };
  function localNote(p) {
    var i = langIdx();
    var ch = p.chain && WI.chains[p.chain];
    if (ch && ch.note[i]) return ch.note[i];
    var n = p.note && WI.notes[String(p.note).trim().toLowerCase()];
    return (n && n[i]) || p.note || "";
  }
  function chainLine(p) {
    var ch = p.chain && WI.chains[p.chain];
    if (!ch) return "";
    var t = ch.n[langIdx()] || "";
    return t && p.name.indexOf(t) === -1 ? t : "";
  }
  // 한국 범위(대략) — 이 안의 가게는 한국 지도에서 보여주므로 여기선 뺀다
  function inKorea(lat, lng) { return lat > 32.8 && lat < 38.8 && lng > 124.3 && lng < 131.2; }

  var lastVisibleKey = "";
  var map = null, info = null, markers = new Map(), clusterer = null, placeById = new Map();
  var places = [];
  var activeCity = null;
  var query = "";

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
  }
  function safeUrl(u) { return /^https:\/\//i.test(String(u || "")) ? String(u) : ""; }
  window.NAMToast = function (m) { toast(m); };
  function toast(msg) {
    var el = $("w-toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { el.classList.remove("show"); }, 2800);
  }

  // ─── 가게 목록 (Firestore 저장본 공유) ───────────
  var CACHE_KEY = "nam_places_cache_v1";
  var FULL_MS = 6 * 60 * 60 * 1000;
  function plain(v) {
    if (v && typeof v.toMillis === "function" && typeof v.seconds === "number") return { seconds: v.seconds, nanoseconds: v.nanoseconds || 0 };
    if (Array.isArray(v)) return v.map(plain);
    if (v && typeof v === "object") { var o = {}; Object.keys(v).forEach(function (k) { o[k] = plain(v[k]); }); return o; }
    return v;
  }
  function readCache() {
    try { var v = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); return v && Array.isArray(v.items) ? v : null; } catch (e) { return null; }
  }
  function writeCache(items, at) { try { localStorage.setItem(CACHE_KEY, JSON.stringify({ at: at, items: items })); } catch (e) {} }

  // ─── 한국 가게의 도시: 주소 앞부분(시·도 + 시·군)으로 정한다 ───
  // 지도에 실제로 가게가 있는 도시만 목록에 생긴다. 영어 이름이 없는 곳은 한국어 이름 그대로 쓴다.
  var KR_EN = { "부산": "Busan", "대구": "Daegu", "인천": "Incheon", "광주": "Gwangju", "대전": "Daejeon", "울산": "Ulsan", "세종": "Sejong",
    "제주": "Jeju", "서귀포": "Seogwipo", "수원": "Suwon", "화성": "Hwaseong", "성남": "Seongnam", "하남": "Hanam", "용인": "Yongin", "의정부": "Uijeongbu",
    "안산": "Ansan", "안양": "Anyang", "평택": "Pyeongtaek", "부천": "Bucheon", "고양": "Goyang", "광명": "Gwangmyeong", "시흥": "Siheung", "김포": "Gimpo",
    "파주": "Paju", "남양주": "Namyangju", "구리": "Guri", "군포": "Gunpo", "의왕": "Uiwang", "과천": "Gwacheon", "오산": "Osan", "이천": "Icheon",
    "양주": "Yangju", "포천": "Pocheon", "여주": "Yeoju", "안성": "Anseong", "동두천": "Dongducheon", "가평": "Gapyeong", "양평": "Yangpyeong",
    "경기 광주": "Gwangju (Gyeonggi)", "경주": "Gyeongju", "포항": "Pohang", "구미": "Gumi", "안동": "Andong", "전주": "Jeonju", "군산": "Gunsan", "익산": "Iksan",
    "창원": "Changwon", "김해": "Gimhae", "진주": "Jinju", "양산": "Yangsan", "거제": "Geoje", "통영": "Tongyeong", "원주": "Wonju", "춘천": "Chuncheon",
    "강릉": "Gangneung", "속초": "Sokcho", "청주": "Cheongju", "충주": "Chungju", "천안": "Cheonan", "아산": "Asan", "여수": "Yeosu", "순천": "Suncheon",
    "목포": "Mokpo", "평창": "Pyeongchang", "양양": "Yangyang", "단양": "Danyang", "보령": "Boryeong", "공주": "Gongju", "남원": "Namwon" };
  var KR_METRO = { "서울": 1, "부산": 1, "대구": 1, "인천": 1, "광주": 1, "대전": 1, "울산": 1, "세종": 1 };
  var krSum = {};
  function krCityName(addr) {
    var t = String(addr || "").trim().split(/\s+/), a = t[0] || "", b = t[1] || "";
    var first = a.replace(/(특별자치시|특별자치도|특별시|광역시|자치시|자치도|도)$/, "");
    if (/광주/.test(first) && /구$/.test(b)) return "광주"; // 광주광역시 / 전남광주통합특별시 ○구
    first = first.replace(/^전남광주통합$/, "전남").replace(/통합$/, "");
    if (KR_METRO[first]) return first;
    if (/^(경기|강원|충북|충남|충청북|충청남|전북|전남|전라북|전라남|경북|경남|경상북|경상남|제주|전남광주)$/.test(first) && /(시|군)$/.test(b) && b.length > 1) {
      var n = b.replace(/(시|군)$/, "");
      if (n === "광주" && /^경기/.test(first)) return "경기 광주";
      return n;
    }
    return "";
  }
  function krCity(addr, lat, lng) {
    var ko = krCityName(addr);
    if (ko === "서울") return "seoul";
    if (!ko) return "kr-other";
    var id = "kr-" + ko.replace(/\s+/g, "");
    var sm = krSum[id] || (krSum[id] = { ko: ko, lat: 0, lng: 0, k: 0 });
    sm.lat += lat; sm.lng += lng; sm.k++;
    return id;
  }
  function finishKrCities() {
    if (!cityById) cityById = {};
    Object.keys(krSum).forEach(function (id) {
      var sm = krSum[id], en = KR_EN[sm.ko] || sm.ko;
      var c = cityById[id];
      if (!c) { c = { id: id, cc: "KR", tz: [], zoom: 12 }; CITIES.push(c); cityById[id] = c; }
      c.lat = sm.lat / sm.k; c.lng = sm.lng / sm.k; c.n = [sm.ko, en, en, en, en, en, en, en];
    });
    if (!cityById["kr-other"]) {
      var o = { id: "kr-other", cc: "KR", tz: [], zoom: 7, lat: 36.3, lng: 127.8,
        n: ["대한민국 (그 밖의 지역)", "South Korea (other areas)", "韓国(その他)", "韩国(其他地区)", "韓國(其他地區)", "Corea del Sur (otras zonas)", "Coreia do Sul (outras áreas)", "Corée du Sud (autres)"] };
      CITIES.push(o); cityById[o.id] = o;
    }
  }

  // 한국 가게: 저장값이 '바·펍'이면 바(칵테일 위주)/펍(맥주·안주 위주)으로 나눈다 (app.js 의 splitBarPub 와 같은 기준)
  var IZAKAYA_RE = /이자카야|izakaya|포차|포장마차|오뎅바|야키토리|꼬치|쿠시|토리|선술집|사케|간빠이|칸빠이|居酒屋|酒場|焼鳥|나카스|로바타/i;
  var HOF_RE = /호프|펍|pub|맥주|비어|beer|탭하우스|taproom|브루|brew|생활맥주|대포|치킨|크래프트|craft|ale|ipa/i;
  var JUJEOM_RE = /요리주점|주점|술집|주막|막걸리|전통주|한잔|酒|다이닝|dining|이터리|bistro|비스트로/i;
  var BAR_NAME_RE = /칵테일|cocktail|목테일|모크테일|mocktail|와인\s?바|위스키|whisky|whiskey|라운지|lounge|스피크이지|혼술바|몰트|\bbar\b|[가-힣a-z]바(\s|$)|^바\s/i;
  var BAR_DESC_RE = /칵테일\s?(바|전문)|바텐더|시그니처 칵테일|칵테일을\s?주|와인\s?바|위스키\s?바|라운지|호텔.{0,6}바|루프탑\s?바|스피크이지|목테일|모크테일|기능성 칵테일|혼술바/i;
  function pubKind(t) { return IZAKAYA_RE.test(t) ? "izakaya" : HOF_RE.test(t) ? "hof" : JUJEOM_RE.test(t) ? "jujeom" : ""; }
  // 한국 가게: 술집을 바 / 호프·펍 / 이자카야·포차 / 요리주점·술집으로 나눈다 (app.js 의 splitBarPub 와 같은 기준)
  function krBarPub(p) {
    var name = String(p.name || ""), desc = String(p.description || ""), b = (p.brands || []).join(" ");
    var k = pubKind(name); if (k) return k;
    if (BAR_NAME_RE.test(name) || BAR_DESC_RE.test(desc)) return "bar";
    k = pubKind(desc); if (k) return k;
    if (/칵테일|하이볼|와인/.test(b) && !/맥주|beer|0\.0|제로/i.test(b)) return "bar";
    return "jujeom";
  }
  // 한국 가게(카카오맵 쪽 데이터)를 이 지도의 모양으로 바꾼다
  function fromKorea(p) {
    var lat = Number(p.lat), lng = Number(p.lng);
    if (!lat || !lng) return null;
    var venue = { bar: "bar", pub: "bar", restaurant: "restaurant", cafe: "cafe", shop: "shop" }[p.venueType] || "bar";
    if (venue === "bar") venue = krBarPub(p);
    return {
      id: String(p.id), name: String(p.name || ""), address: String(p.address || ""), lat: lat, lng: lng,
      kind: venue, allNA: false, brands: Array.isArray(p.brands) ? p.brands.slice(0, 4) : [],
      city: inKorea(lat, lng) ? krCity(p.address, lat, lng) : "", korea: inKorea(lat, lng),
    };
  }
  var hiddenIds = new Set();
  var dbCache = [];
  function keyOf(p) { return (String(p.name) + "|" + Number(p.lat).toFixed(3)).toLowerCase(); }
  function setPlaces(dbItems) {
    if (dbItems) dbCache = dbItems;
    var world = (window.WORLD_PLACES || []).slice();
    var seen = new Set(world.map(keyOf));
    krSum = {};
    var fromDb = dbCache.map(fromKorea).filter(Boolean).filter(function (p) { return !seen.has(keyOf(p)); });
    fromDb.forEach(function (p) { seen.add(keyOf(p)); });
    var kr = (typeof CURATED_PLACES !== "undefined" ? CURATED_PLACES : []).map(fromKorea).filter(Boolean)
      .filter(function (p) { return !seen.has(keyOf(p)); });
    places = world.concat(fromDb, kr).filter(function (p) { return !hiddenIds.has(p.id); });
    finishKrCities();
    placeById = new Map(places.map(function (p) { return [p.id, p]; }));
    if (map) { drawMarkers(); renderList(); }
    if ($("w-place-btn")) renderCities();
  }
  // 프리미엄 가게 (premium/{가게ID}): 강조 핀·인증 배지·사진·이벤트 문구·목록 맨 위. 기간(until)이 지난 건 무시.
  var premiumById = new Map();
  function isPremium(p) { return !!(p && premiumById.has(String(p.id))); }
  function loadPremium() {
    if (!db) return;
    db.collection("premium").get().then(function (snap) {
      var now = Date.now(), m = new Map();
      snap.docs.forEach(function (d) {
        var x = d.data() || {};
        var until = x.until && x.until.toMillis ? x.until.toMillis() : 0;
        if (until < now) return;
        m.set(d.id, {
          event: typeof x.event === "string" ? x.event.slice(0, 80) : "",
          photos: (Array.isArray(x.photos) ? x.photos : []).map(safeUrl).filter(Boolean).slice(0, 3)
        });
      });
      premiumById = m;
      if (m.size && map) { drawMarkers(); renderList(); }
    }).catch(function () {});
  }
  function loadHidden() {
    var KEY = "nam_hidden_cache_v1";
    var c = null;
    try { c = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {}
    if (c && Array.isArray(c.items)) { hiddenIds = new Set(c.items); setPlaces(); }
    if ((c && Date.now() - c.at <= FULL_MS) || !db) return;
    db.collection("hidden_places").get().then(function (snap) {
      var ids = snap.docs.map(function (d) { return d.id; });
      try { localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), items: ids })); } catch (e) {}
      hiddenIds = new Set(ids); setPlaces();
    }).catch(function () {});
  }

  function initFirebase() {
    try {
      if (!window.firebase || typeof FIREBASE_CONFIG === "undefined") return null;
      if (!firebase.apps.length) firebase.initializeApp(FIREBASE_CONFIG);
      return firebase.firestore();
    } catch (e) { return null; }
  }
  var db = initFirebase();

  function loadDbPlaces() {
    var cached = readCache();
    if (cached) setPlaces(cached.items); else setPlaces([]);
    if (!db) return;
    var now = Date.now();
    if (cached && now - cached.at <= FULL_MS) return; // 한국 지도와 같은 주기로만 새로 읽는다
    db.collection("places").get().then(function (snap) {
      var items = snap.docs.map(function (d) { return plain(Object.assign({ id: d.id }, d.data())); });
      writeCache(items, now);
      setPlaces(items);
    }).catch(function () {});
  }

  // ─── 구글 지도 ─────────────────────────────────
  function gLang() {
    var l = (window.I18N && I18N.lang) || "ko";
    return { "zh-Hans": "zh-CN", "zh-Hant": "zh-TW", pt: "pt-BR" }[l] || l;
  }
  function loadGoogle() {
    if (typeof GOOGLE_MAPS_KEY === "undefined" || !GOOGLE_MAPS_KEY) { $("w-msg").textContent = T("지도를 불러오지 못했어요."); return; }
    window.__namInitWorld = initMap;
    var s = document.createElement("script");
    s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(GOOGLE_MAPS_KEY) +
      "&v=weekly&loading=async&language=" + encodeURIComponent(gLang()) + "&callback=__namInitWorld";
    s.async = true;
    s.onerror = function () { $("w-msg").textContent = T("지도를 불러오지 못했어요."); };
    document.head.appendChild(s);
    // 하루 사용량 상한 등으로 인증이 거부되면 구글이 이 함수를 부른다
    window.gm_authFailure = function () { $("w-msg").textContent = T("지금은 지도를 불러올 수 없어요. 잠시 후 다시 시도해 주세요."); };
  }

  function pinIcon(allNA, premium) {
    if (premium) {
      var ps = '<svg xmlns="http://www.w3.org/2000/svg" width="52" height="62" viewBox="0 0 52 62"><path d="M24 59s18-17.5 18-30.5A18 18 0 0 0 6 28.5C6 41.5 24 59 24 59z" fill="#f59e0b" stroke="#fff" stroke-width="2.4"/><text x="24" y="33" font-family="Arial,sans-serif" font-size="11" font-weight="700" fill="#fff" text-anchor="middle">NON</text><circle cx="41" cy="11" r="9.5" fill="#fff"/><text x="41" y="15.5" font-family="Arial,sans-serif" font-size="13" fill="#f59e0b" text-anchor="middle">★</text></svg>';
      return { url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(ps), scaledSize: new google.maps.Size(44, 52), anchor: new google.maps.Point(20, 50) };
    }
    var c = allNA ? "#10b981" : "#2563eb";
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="48" viewBox="0 0 40 48"><path d="M20 47s16-15.6 16-27A16 16 0 0 0 4 20c0 11.4 16 27 16 27z" fill="' + c + '" stroke="#fff" stroke-width="2"/><text x="20" y="24.5" font-family="Arial,sans-serif" font-size="10" font-weight="700" fill="#fff" text-anchor="middle">NON</text></svg>';
    return { url: "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg), scaledSize: new google.maps.Size(34, 41), anchor: new google.maps.Point(17, 41) };
  }

  // 가게 종류: 바·펍 / 식당 / 카페 / 판매점 (전부 논알콜인 전문점은 '논알콜 바'·'논알콜 바틀숍')
  // 한국·일본·중화권은 '바'(칵테일 위주)와 '펍'(맥주·안주 위주: 호프·이자카야)을 나눈다. 서양권은 '바·펍' 하나로 둔다
  var EAST = { KR: 1, JP: 1, TW: 1, HK: 1, MO: 1, CN: 1 };
  function isEast(p) { if (p.korea) return true; var c = cityById && cityById[p.city]; return !!(c && EAST[c.cc]); }
  var VENUES = [["bar", "🍸", "바·펍"], ["hof", "🍺", "호프·펍"], ["izakaya", "🏮", "이자카야·포차"], ["jujeom", "🍶", "요리주점·술집"], ["restaurant", "🍽️", "식당"], ["cafe", "☕", "카페"], ["shop", "🏪", "판매점"]];
  var ICON = { bar: "🍸", hof: "🍺", izakaya: "🏮", jujeom: "🍶", restaurant: "🍽️", cafe: "☕", shop: "🏪" };
  function venueOf(p) {
    var k = p.kind === "pub" ? "izakaya" : p.kind;
    var v = { restaurant: 1, cafe: 1, shop: 1, hof: 1, izakaya: 1, jujeom: 1 }[k] ? k : "bar";
    if ((v === "hof" || v === "izakaya" || v === "jujeom") && !isEast(p)) v = "bar";
    return v;
  }
  function inJapan(p) { var c = cityById && cityById[p.city]; return !!(c && c.cc === "JP"); }
  function venueName(v, p) {
    if (v === "bar") return isEast(p) ? "바" : "바·펍";
    // 일본에는 포차(포장마차) 개념이 없다(屋台는 후쿠오카 정도) → 일본 가게는 '이자카야'로만
    if (v === "izakaya" && inJapan(p)) return "이자카야";
    return { hof: "호프·펍", izakaya: "이자카야·포차", jujeom: "요리주점·술집", restaurant: "식당", cafe: "카페", shop: "판매점" }[v];
  }
  function kindLabel(p) {
    var v = venueOf(p);
    if (p.allNA && v === "bar") return T("논알콜 바");
    if (p.allNA && v === "shop") return T("논알콜 바틀숍");
    return T(venueName(v, p));
  }
  function venueTag(p) {
    var v = venueOf(p), ic = ICON[v];
    return '<span class="w-venue v-' + v + '">' + ic + " " + esc(kindLabel(p)) + '</span>';
  }
  var venueSel = "";
  function cityName(id) { var c = CITIES.find(function (x) { return x.id === id; }); return c ? cityLabel(c) : ""; }

  // 사장님 문의: 안내 페이지(혜택·가격·리포트 예시)로 보낸다
  function ownerMailto(p) {
    return "/for-owners?place=" + encodeURIComponent(p.id) + "&name=" + encodeURIComponent(p.name) + "&lang=" + encodeURIComponent((window.I18N && I18N.lang) || "en");
  }
  function infoHtml(p) {
    var gq = encodeURIComponent(p.name + " " + (p.address || ""));
    var gUrl = "https://www.google.com/maps/search/?api=1&query=" + gq + (p.placeId ? "&query_place_id=" + encodeURIComponent(p.placeId) : "");
    var site = safeUrl(p.url);
    var prem = premiumById.get(String(p.id));
    return '<div class="w-iw' + (prem ? " premium" : "") + '">' +
      (prem ? '<div class="w-verified">✅ ' + esc(T("논알콜맵 인증 가게")) + '</div>' : "") +
      '<div class="n" data-no-i18n>' + esc(p.name) + '</div>' +
      (prem && prem.event ? '<div class="w-event" data-no-i18n>🎉 ' + esc(prem.event) + '</div>' : "") +
      (prem && prem.photos.length ? '<div class="w-photos">' + prem.photos.map(function (u) { return '<img src="' + esc(u) + '" alt="" loading="lazy" referrerpolicy="no-referrer">'; }).join("") + '</div>' : "") +
      (chainLine(p) ? '<div class="a" data-no-i18n>' + esc(chainLine(p)) + '</div>' : "") +
      '<span class="w-tag' + (p.allNA ? " all" : "") + '">' + esc(p.allNA ? T("전부 논알콜") : T("논알콜 메뉴 있음")) + '</span>' +
      venueTag(p) +
      '<div class="a" data-no-i18n>📍 ' + esc(p.address) + '</div>' +
      (localNote(p) ? '<div class="note" data-no-i18n>' + esc(localNote(p)) + '</div>' : "") +
      (p.brands && p.brands.length ? '<div class="note">' + p.brands.map(function (b) { return '<span class="w-tag">' + esc(T(b)) + '</span>'; }).join("") + '</div>' : "") +
      '<div class="row">' +
        '<a class="g" href="' + esc(gUrl) + '" target="_blank" rel="noopener">' + esc(T("구글 지도에서 보기")) + '</a>' +
        (site ? '<a href="' + esc(site) + '" target="_blank" rel="noopener" data-site>' + esc(T("공식 사이트")) + '</a>' : "") +
        '<button type="button" data-share="' + esc(p.id) + '">' + esc(T("공유")) + '</button>' +
        '<button type="button" data-story="' + esc(p.id) + '">' + esc(T("스토리 이미지로 공유")) + '</button>' +
        '<button type="button" data-fix="' + esc(p.id) + '">' + esc(T("정보가 달라요")) + '</button>' +
      '</div>' +
      '<a class="w-owner" href="' + esc(ownerMailto(p)) + '">' + esc(T("사장님이세요? 가게 홍보 문의")) + ' →</a>' +
      '</div>';
  }

  function openPlace(p, pan) {
    var m = markers.get(p.id);
    if (!m) return;
    if (pan || clusterer) { map.panTo(m.getPosition()); if (pan && map.getZoom() < 14) map.setZoom(14); }
    info.setContent(infoHtml(p));
    if (clusterer) { info.setPosition(m.getPosition()); info.open({ map: map }); }
    else info.open({ map: map, anchor: m });
    if (window.NAMStats) window.NAMStats.setPlace(p.id);
    try { history.replaceState(null, "", "?place=" + encodeURIComponent(p.id)); } catch (e) {}
  }

  // 가게가 1,000곳이 넘어서 가까운 핀은 묶어서(클러스터) 보여준다
  function useCluster() { return !!(window.markerClusterer && window.markerClusterer.MarkerClusterer); }
  function drawMarkers() {
    lastVisibleKey = ""; // 핀을 새로 만들었으니 묶음도 반드시 다시 채운다 (안 하면 핀이 사라짐)
    if (clusterer) clusterer.clearMarkers();
    markers.forEach(function (m) { m.setMap(null); });
    markers.clear();
    places.forEach(function (p) {
      var prem = isPremium(p);
      var m = new google.maps.Marker({ position: { lat: p.lat, lng: p.lng }, map: useCluster() && !prem ? null : map, title: p.name, icon: pinIcon(p.allNA, prem), zIndex: prem ? 1000 : undefined });
      m.addListener("click", function () { openPlace(p, false); });
      markers.set(p.id, m);
    });
    if (useCluster()) {
      if (!clusterer) clusterer = new window.markerClusterer.MarkerClusterer({ map: map, markers: [] });
      syncCluster();
    }
  }
  function syncCluster() {
    if (!clusterer) return;
    var vis = [];
    markers.forEach(function (m, id) {
      var p = placeById.get(id);
      if (isPremium(p)) { m.setVisible(!!p && matches(p)); return; } // 프리미엄 핀은 묶지 않고 항상 따로 보인다
      if (p && matches(p)) vis.push(m);
    });
    var key = filterQ() + "|" + vis.length;
    if (key === lastVisibleKey) return;
    lastVisibleKey = key;
    clusterer.clearMarkers();
    clusterer.addMarkers(vis);
  }


  var cityById = cityById || {};
  CITIES.forEach(function (c) { cityById[c.id] = c; });
  var hayCache = new Map();
  function hayOf(p) {
    var h = hayCache.get(p.id);
    if (h == null) {
      var c = cityById[p.city];
      var ch = p.chain && WI.chains[p.chain];
      h = (p.name + " " + p.address + " " + (c ? c.id + " " + c.n.join(" ") : "") + " " + (ch ? ch.n.join(" ") : "")).toLowerCase();
      hayCache.set(p.id, h);
    }
    return h;
  }
  // 검색어가 도시 이름이면 가게를 거르지 않는다 (그 도시로 확대만 하고 다른 나라 핀은 그대로 둔다)
  var cityQ = null;
  function filterQ() { return query && !cityQ ? query : ""; }
  function matches(p) {
    if (venueSel && venueOf(p) !== venueSel) return false;
    var q = filterQ();
    if (!q) return true;
    return hayOf(p).indexOf(q) !== -1;
  }
  // 검색어가 도시 이름이면 그 도시로, 아니면 찾은 가게들이 다 보이게 지도를 옮긴다
  function findCity(q) {
    if (!q) return null;
    var exact = null, prefix = null;
    CITIES.forEach(function (c) {
      c.n.concat([c.id]).forEach(function (nm) {
        var v = String(nm || "").toLowerCase();
        if (!v) return;
        if (v === q || v.split(/\s*[·(]/)[0].trim() === q) exact = exact || c;
        else if (q.length >= 2 && v.indexOf(q) === 0) prefix = prefix || c;
      });
    });
    return exact || prefix;
  }
  function searchMove() {
    if (!map || !query) return;
    var c = cityQ || findCity(query);
    if (c) { goCity(c.id, true); return; }
    if (query.length < 2) return;
    var list = places.filter(matches);
    if (!list.length) return;
    var b = map.getBounds();
    if (b && list.some(function (p) { return b.contains({ lat: p.lat, lng: p.lng }); })) return;
    var nb = new google.maps.LatLngBounds();
    list.slice(0, 300).forEach(function (p) { nb.extend({ lat: p.lat, lng: p.lng }); });
    map.fitBounds(nb, 40);
    if (list.length === 1) google.maps.event.addListenerOnce(map, "idle", function () { if (map.getZoom() > 15) map.setZoom(15); });
  }
  function dist(a, b) {
    var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
    var x = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  var userLL = null, userMarker = null, nearMode = false;
  function fmtDist(km) { return km < 1 ? Math.round(km * 100) * 10 + "m" : km.toFixed(km < 10 ? 1 : 0) + "km"; }
  function locateMe(silent) {
    var btn = $("w-locate");
    if (!navigator.geolocation) { if (silent !== true) toast(T("위치 정보를 지원하지 않는 브라우저입니다.")); return; }
    btn.classList.add("busy");
    navigator.geolocation.getCurrentPosition(function (pos) {
      btn.classList.remove("busy");
      if (!map) return;
      userLL = { lat: pos.coords.latitude, lng: pos.coords.longitude };
      if (!userMarker) userMarker = new google.maps.Marker({ map: map, clickable: false, zIndex: 9999,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 8, fillColor: "#2563eb", fillOpacity: 1, strokeColor: "#fff", strokeWeight: 3 } });
      userMarker.setPosition(userLL);
      nearMode = true; activeCountry = null; activeCity = null; paintNav();
      map.setCenter(userLL); map.setZoom(13);
      if (silent === true) return;
      var s = $("w-sheet"); s.classList.remove("collapsed"); $("w-sheet-toggle").textContent = T("지도 보기");
    }, function () { btn.classList.remove("busy"); if (silent !== true) toast(T("위치 정보를 가져올 수 없습니다.")); },
    { enableHighAccuracy: true, timeout: 8000, maximumAge: 60000 });
  }

  function renderVenueChips() {
    var box = $("w-venue-chips");
    if (!box) return;
    var cnt = {}; places.forEach(function (p) { var v = venueOf(p); cnt[v] = (cnt[v] || 0) + 1; });
    box.innerHTML = '<button type="button" class="w-vchip' + (venueSel ? "" : " on") + '" data-venue="">' + esc(T("전체")) + '</button>' +
      VENUES.filter(function (v) { return cnt[v[0]]; }).map(function (v) {
        var label = v[0] === "bar" && activeCountry && EAST[activeCountry] ? "바" : v[0] === "izakaya" && activeCountry === "JP" ? "이자카야" : v[2];
        return '<button type="button" class="w-vchip' + (venueSel === v[0] ? " on" : "") + '" data-venue="' + v[0] + '">' + v[1] + " " + esc(T(label)) + '</button>';
      }).join("");
  }
  function renderList() {
    if (!map) return;
    renderVenueChips();
    var list = places.filter(matches);
    if (clusterer) syncCluster();
    else markers.forEach(function (m, id) {
      var p = placeById.get(id);
      m.setVisible(!!p && matches(p));
    });
    var b = map.getBounds();
    var c = map.getCenter();
    var center = c ? { lat: c.lat(), lng: c.lng() } : { lat: 0, lng: 0 };
    var inView = b ? list.filter(function (p) { return b.contains({ lat: p.lat, lng: p.lng }); }) : list;
    var ref = nearMode && userLL ? userLL : center;
    var shown = (inView.length ? inView : list).slice().sort(function (a, b2) { return (inView.length ? (isPremium(b2) - isPremium(a)) : 0) || (dist(ref, a) - dist(ref, b2)); }).slice(0, 60);
    $("w-count").textContent = nearMode && userLL ? T("내 위치에서 가까운 순 {0}곳", inView.length || shown.length)
      : inView.length ? T("이 지도에 {0}곳", inView.length) : T("가까운 가게 {0}곳", shown.length);
    var box = $("w-list");
    if (!shown.length) { box.innerHTML = '<div class="w-empty">' + esc(T("아직 등록된 가게가 없어요. 아는 곳을 제보해 주세요!")) + '</div>'; return; }
    box.innerHTML = shown.map(function (p) {
      return '<button type="button" class="w-item' + (isPremium(p) ? " premium" : "") + '" data-id="' + esc(p.id) + '">' +
        '<div class="n">' + (isPremium(p) ? '<span class="w-vbadge">✅ ' + esc(T("인증")) + '</span>' : "") + '<span data-no-i18n>' + esc(p.name) + '</span>' + (userLL ? '<span class="dist">' + esc(T("내 위치에서 {0}", fmtDist(dist(userLL, p)))) + '</span>' : "") + '</div>' +
        (chainLine(p) ? '<div class="s" data-no-i18n>' + esc(chainLine(p)) + '</div>' : "") +
        '<div class="s"><span class="w-tag' + (p.allNA ? " all" : "") + '">' + esc(p.allNA ? T("전부 논알콜") : T("논알콜 메뉴 있음")) + '</span>' +
        venueTag(p) + esc(cityName(p.city) || "") + '</div></button>';
    }).join("");
  }

  // 도시 버튼: 가게가 있는 도시만, 내 나라 도시 먼저, 그다음 가게 많은 순
  // ─── 나라 → 도시 2단 선택 ─────────────────────────
  // 1줄: 전체 + 나라(국기·이름), 나라를 고르면 2줄에 그 나라 도시들이 나온다.
  // 지도를 손으로 옮기면 그 위치의 나라·도시가 자동으로 켜지고, 등록된 도시가 없는 곳이면 도시 선택이 꺼진다.
  var activeCountry = null, goCenter = null, goZoom = null, cityCount = {}, syncLock = false;
  function flagOf(cc) {
    // 윈도우는 국기 이모지 대신 "GB" 같은 글자가 나와서 국기를 뺀다
    if (!/^[A-Z]{2}$/.test(cc || "") || /Windows/.test(navigator.userAgent)) return "";
    return String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1));
  }
  var regionNames = null;
  function countryName(cc) {
    try {
      if (!regionNames) regionNames = new Intl.DisplayNames([(window.I18N && I18N.lang) || "en"], { type: "region" });
      return regionNames.of(cc) || cc;
    } catch (e) { return cc; }
  }
  function cityShort(c) {
    var l = cityLabel(c);
    if (/-other$/.test(c.id)) { var m = l.match(/[(（]([^)）]+)[)）]/); return m ? m[1] : T("그 밖의 지역"); }
    return l;
  }
  function citiesOf(cc) {
    return CITIES.filter(function (c) { return c.cc === cc && cityCount[c.id]; }).sort(function (a, b) {
      return (/-other$/.test(a.id) - /-other$/.test(b.id)) || (cityCount[b.id] - cityCount[a.id]);
    });
  }
  // 타원 버튼 글자: 바뀔 때 룰렛처럼 위로 굴러가며 바뀐다
  var rollText = null;
  function placeLabel() {
    if (nearMode) return "📍 " + T("내 주변");
    if (!activeCountry) return "🌍 " + T("전체");
    var f = flagOf(activeCountry), t = (f ? f + " " : "") + countryName(activeCountry);
    var c = activeCity && cityById[activeCity];
    return c ? t + " · " + cityShort(c) : t;
  }
  function rollTo(text) {
    var box = document.querySelector("#w-place-btn .w-roll"); if (!box) return;
    if (text === rollText) return;
    var first = rollText === null; rollText = text;
    box.querySelectorAll(".w-out").forEach(function (o) { o.remove(); });
    var cur = box.querySelector("span:not(.w-out)");
    if (first || !cur || matchMedia("(prefers-reduced-motion: reduce)").matches) { if (cur) cur.textContent = text; return; }
    var nx = document.createElement("span");
    nx.textContent = text; nx.style.transform = "translateY(100%)"; nx.style.opacity = "0";
    cur.classList.add("w-out");
    box.appendChild(nx);
    void nx.offsetWidth;
    cur.style.transform = "translateY(-100%)"; cur.style.opacity = "0";
    nx.style.transform = "translateY(0)"; nx.style.opacity = "1";
    setTimeout(function () { cur.remove(); }, 360);
  }
  function paintPanel() {
    var list = document.querySelector("#w-place-panel .w-pp-list");
    if (!list || $("w-place-panel").hidden) return;
    list.querySelectorAll("[data-cc]").forEach(function (r) {
      var on = r.dataset.cc === (activeCountry || "all");
      r.classList.toggle("active", on);
    });
    list.querySelectorAll(".w-pp-city").forEach(function (b) {
      b.classList.toggle("active", b.dataset.allcc ? (b.dataset.allcc === activeCountry && !activeCity) : b.dataset.city === activeCity);
    });
  }
  function paintNav() { rollTo(placeLabel()); paintPanel(); }
  function countryRow(cc) {
    var f = flagOf(cc);
    return '<div class="w-pp-c' + (cc === activeCountry ? " open" : "") + '" data-group="' + esc(cc) + '">' +
      '<button type="button" class="w-pp-row" data-cc="' + esc(cc) + '">' + (f ? f + " " : "") + esc(countryName(cc)) +
      '<span class="n">' + ccTotal[cc].toLocaleString() + '</span><svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
      '<div class="w-pp-cities"><button type="button" class="w-pp-city" data-allcc="' + esc(cc) + '">' + esc(T("전체")) + '</button>' + citiesOf(cc).map(function (c) { return '<button type="button" class="w-pp-city" data-city="' + esc(c.id) + '">' + esc(cityShort(c)) + '</button>'; }).join("") + '</div></div>';
  }
  var enNames = null, allNames = null;
  function norm(x) { return String(x || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[\s·・,()（）-]/g, ""); }
  function ccMatches(cc, q) {
    if (norm(countryName(cc)).indexOf(q) !== -1 || cc.toLowerCase() === q) return true;
    try { if (!enNames) enNames = new Intl.DisplayNames(["en"], { type: "region" }); if (norm(enNames.of(cc)).indexOf(q) !== -1) return true; } catch (e) {}
    // 다른 언어 이름도 (한국어 폰에서 "japan", 영어 폰에서 "일본"을 쳐도 찾게)
    if (!allNames) { allNames = []; ["ko", "ja", "zh-Hans", "zh-Hant", "es", "pt", "fr"].forEach(function (l) { try { allNames.push(new Intl.DisplayNames([l], { type: "region" })); } catch (e) {} }); }
    return allNames.some(function (dn) { try { return norm(dn.of(cc)).indexOf(q) !== -1; } catch (e) { return false; } });
  }
  function renderPanelList() {
    var list = $("w-place-panel").querySelector(".w-pp-list");
    var q = norm(($("w-pp-q") || {}).value);
    var ccs = Object.keys(ccTotal).sort(function (a, b) { return ((b === homeCcGlobal) - (a === homeCcGlobal)) || (ccTotal[b] - ccTotal[a]); });
    if (!q) {
      list.innerHTML = '<button type="button" class="w-pp-row" data-cc="all">🌍 ' + esc(T("전체")) + '<span class="n">' + places.length.toLocaleString() + '</span></button>' + ccs.map(countryRow).join("");
      paintPanel(); return;
    }
    // 검색 중: 맞는 도시를 먼저 한 줄씩, 그 다음 맞는 나라
    var hits = [];
    ccs.forEach(function (cc) {
      citiesOf(cc).forEach(function (c) {
        if (/-other$/.test(c.id)) return;
        if (c.n.some(function (n) { return norm(n).indexOf(q) !== -1; }) || norm(c.id).indexOf(q) !== -1) hits.push(c);
      });
    });
    var cityHtml = hits.slice(0, 40).map(function (c) {
      var f = flagOf(c.cc);
      return '<button type="button" class="w-pp-row w-pp-hit" data-city="' + esc(c.id) + '">' + esc(cityShort(c)) +
        '<span class="sub">' + (f ? f + " " : "") + esc(countryName(c.cc)) + '</span><span class="n">' + cityCount[c.id].toLocaleString() + '</span></button>';
    }).join("");
    var ccHtml = ccs.filter(function (cc) { return ccMatches(cc, q); }).map(countryRow).join("");
    list.innerHTML = cityHtml + ccHtml || '<div class="w-pp-empty">' + esc(T("찾는 나라·도시가 없어요")) + '</div>';
    paintPanel();
  }
  function openPanel() {
    var pn = $("w-place-panel"), qi = $("w-pp-q");
    qi.value = ""; qi.placeholder = T("나라·도시 검색");
    pn.hidden = false;
    renderPanelList();
    var list = pn.querySelector(".w-pp-list"), open = list.querySelector(".w-pp-c.open");
    if (open) open.scrollIntoView({ block: "start" }); else list.scrollTop = 0;
    // PC에서만 바로 입력 가능하게 (휴대폰은 키보드가 갑자기 올라와 목록을 가리므로)
    if (matchMedia("(hover: hover) and (pointer: fine)").matches) { try { qi.focus({ preventScroll: true }); } catch (e) {} }
  }
  function closePanel() { $("w-place-panel").hidden = true; }
  function setActive(cc, cityId, scroll) {
    if (cc === activeCountry && cityId === activeCity) return;
    activeCountry = cc; activeCity = cityId;
    paintNav();
  }
  function rememberView() {
    // 버튼으로 지도를 옮기는 동안에는 자동 선택이 끼어들지 않게 잠근다
    syncLock = true;
    google.maps.event.addListenerOnce(map, "idle", function () { var cc = map.getCenter(); goCenter = cc ? { lat: cc.lat(), lng: cc.lng() } : null; goZoom = map.getZoom(); syncLock = false; });
  }
  function syncCityChip() {
    if (!map || nearMode || syncLock) return;
    var z = map.getZoom(), c = map.getCenter();
    if (z == null || !c) return;
    var here = { lat: c.lat(), lng: c.lng() };
    // 방금 버튼으로 고른 화면에 그대로 있으면 그 선택을 유지
    if (goCenter && dist(goCenter, here) < 2 && z === goZoom) return;
    if (z < 4) { setActive(null, null); return; }
    var best = null, bestD = 1e9;
    CITIES.forEach(function (ct) {
      if (!cityCount[ct.id] || /-other$/.test(ct.id)) return;
      var d = dist(here, ct); if (d < bestD) { bestD = d; best = ct; }
    });
    if (best && bestD <= 35 && z >= 8) { setActive(best.cc, best.id); return; }
    // 도시가 아니면 가장 가까운 가게로 나라만 정한다
    var np = null, nd = 1e9;
    places.forEach(function (p) { var d = dist(here, p); if (d < nd) { nd = d; np = p; } });
    var pc = np && cityById[np.city];
    setActive(pc && nd < (z >= 7 ? 250 : 900) ? pc.cc : null, null);
  }
  var navBound = false, ccTotal = {}, homeCcGlobal = null;
  function renderCities() {
    cityCount = {};
    places.forEach(function (p) { if (p.city) cityCount[p.city] = (cityCount[p.city] || 0) + 1; });
    ccTotal = {};
    CITIES.forEach(function (c) { if (cityCount[c.id]) ccTotal[c.cc] = (ccTotal[c.cc] || 0) + cityCount[c.id]; });
    var home = guessCity(); homeCcGlobal = (CITIES.find(function (c) { return c.id === home; }) || {}).cc;
    rollText = null; paintNav();
    if (!$("w-place-panel").hidden) renderPanelList();
    if (navBound) return;
    navBound = true;
    $("w-place-btn").addEventListener("click", openPanel);
    var pn = $("w-place-panel");
    pn.addEventListener("click", function (e) {
      if (e.target === pn || e.target.closest("[data-pp-close]")) { closePanel(); return; }
      var cb = e.target.closest(".w-pp-city,.w-pp-hit");
      if (cb) { closePanel(); if (cb.dataset.allcc) goCountry(cb.dataset.allcc); else goCity(cb.dataset.city); return; }
      var r = e.target.closest(".w-pp-row"); if (!r) return;
      if (r.dataset.cc === "all") { closePanel(); goCountry("all"); return; }
      var g = r.parentNode, wasOpen = g.classList.contains("open");
      pn.querySelectorAll(".w-pp-c.open").forEach(function (o) { o.classList.remove("open"); });
      if (!wasOpen) g.classList.add("open");
      goCountry(r.dataset.cc);
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pn.hidden) closePanel(); });
    var qi = $("w-pp-q");
    qi.addEventListener("input", renderPanelList);
    qi.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" || e.isComposing) return;
      var first = pn.querySelector(".w-pp-hit, .w-pp-c > .w-pp-row");
      if (first) first.click();
    });
  }
  function clearSearch() { if (query) { query = ""; cityQ = null; var si = $("w-search"); if (si) si.value = ""; renderList(); } }
  function goCountry(cc) {
    nearMode = false; clearSearch();
    if (cc === "all") { setActive(null, null); if (map) { syncLock = true; fitAll(); rememberView(); } return; }
    setActive(cc, null);
    if (!map) return;
    var b = new google.maps.LatLngBounds(), n = 0;
    places.forEach(function (p) { var c = cityById[p.city]; if (c && c.cc === cc) { b.extend({ lat: p.lat, lng: p.lng }); n++; } });
    if (!n) return;
    syncLock = true;
    map.fitBounds(b, 40);
    google.maps.event.addListenerOnce(map, "idle", function () {
      if (map.getZoom() > 12) { map.setZoom(12); rememberView(); return; }
      var cc = map.getCenter(); goCenter = cc ? { lat: cc.lat(), lng: cc.lng() } : null; goZoom = map.getZoom(); syncLock = false;
    });
  }
  function goCity(id, fromSearch) {
    nearMode = false;
    // 도시 버튼을 누르면 검색어를 지운다 (검색어가 남아 있으면 다른 가게 핀이 숨겨진 채로 보인다)
    if (!fromSearch) clearSearch();
    var c = CITIES.find(function (x) { return x.id === id; });
    if (!c) { goCountry("all"); return; }
    setActive(c.cc, c.id);
    if (!map) return;
    map.setCenter({ lat: c.lat, lng: c.lng }); map.setZoom(c.zoom);
    goCenter = { lat: c.lat, lng: c.lng }; goZoom = c.zoom;
  }
  function fitAll() {
    if (!places.length) { map.setCenter({ lat: 30, lng: 0 }); map.setZoom(2); return; }
    var b = new google.maps.LatLngBounds();
    places.forEach(function (p) { b.extend({ lat: p.lat, lng: p.lng }); });
    map.fitBounds(b, 40);
  }
  function guessCity() {
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      var c = CITIES.find(function (x) { return x.tz.indexOf(tz) !== -1; });
      if (!c && tz.indexOf("/") > 0) {
        var tzCity = tz.split("/").pop().replace(/_/g, " ").toLowerCase();
        c = CITIES.find(function (x) { return x.n[1] && x.n[1].toLowerCase() === tzCity; });
      }
      return c ? c.id : null;
    } catch (e) { return null; }
  }

  function initMap() {
    $("w-msg").style.display = "none";
    map = new google.maps.Map($("w-map"), {
      center: { lat: 30, lng: 0 }, zoom: 2,
      mapTypeControl: false, streetViewControl: false, fullscreenControl: false,
      clickableIcons: false, gestureHandling: "greedy",
    });
    info = new google.maps.InfoWindow();
    drawMarkers();
    map.addListener("idle", function () { renderList(); syncCityChip(); saveView(); });

    var sp = new URLSearchParams(location.search);
    var pid = sp.get("place");
    var target = pid && places.find(function (p) { return p.id === pid; });
    if (target) { map.setCenter({ lat: target.lat, lng: target.lng }); map.setZoom(15); setTimeout(function () { openPlace(target, false); }, 300); }
    else if (sp.get("city")) goCity(sp.get("city"));
    else startView();
    // 보던 곳 기억 (다음에 열면 그 자리에서 시작)
  }
  var saveT = null;
  function saveView() {
    clearTimeout(saveT);
    saveT = setTimeout(function () { var c = map.getCenter(); if (c) lsSet(LAST_KEY, JSON.stringify({ lat: +c.lat().toFixed(5), lng: +c.lng().toFixed(5), zoom: map.getZoom() })); }, 800);
  }
  // ─── 처음 보여 줄 곳 ───
  // 1) 위치 권한을 이미 허락했으면 내 위치 주변  2) 전에 보던 곳  3) 처음이면 휴대폰 시간대의 도시 + "내 주변부터 볼까요?" 안내
  var LAST_KEY = "nam_last_view_world", ASKED_KEY = "nam_near_asked";
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function startView() {
    var v = null;
    try { v = JSON.parse(lsGet(LAST_KEY) || "null"); } catch (e) {}
    if (v && isFinite(v.lat) && isFinite(v.lng) && v.zoom >= 2 && v.zoom <= 21) { map.setCenter({ lat: v.lat, lng: v.lng }); map.setZoom(v.zoom); }
    else { goCity(guessCity() || "all"); setTimeout(function () { if (!granted) showNearPrompt(); }, 1200); }
    var granted = false;
    try {
      navigator.permissions.query({ name: "geolocation" }).then(function (st) { if (st.state === "granted") { granted = true; locateMe(true); } }).catch(function () {});
    } catch (e) {}
  }
  function showNearPrompt() {
    if (lsGet(ASKED_KEY) || !navigator.geolocation || $("near-prompt")) return;
    var el = document.createElement("div");
    el.id = "near-prompt"; el.setAttribute("role", "dialog");
    el.innerHTML = '<span class="np-ic">📍</span><span class="np-t">' + esc(T("내 주변 논알콜 가게부터 볼까요?")) + '</span>' +
      '<button type="button" class="np-go">' + esc(T("내 위치로")) + '</button><button type="button" class="np-x" aria-label="' + esc(T("닫기")) + '">×</button>';
    document.body.appendChild(el);
    var done = function () { lsSet(ASKED_KEY, "1"); el.remove(); };
    el.querySelector(".np-go").addEventListener("click", function () { done(); locateMe(); });
    el.querySelector(".np-x").addEventListener("click", done);
  }

  // ─── 이벤트 ───────────────────────────────────
  document.addEventListener("click", function (e) {
    var it = e.target.closest(".w-item");
    if (it) { var p = places.find(function (x) { return x.id === it.dataset.id; }); if (p) { openPlace(p, true); if (innerWidth < 769) $("w-sheet").classList.add("collapsed"); } return; }
    var sh = e.target.closest("[data-share]");
    if (sh) { if (window.NAMStats && window.NAMStats.placeHit) window.NAMStats.placeHit("shares", sh.getAttribute("data-share")); sharePlace(sh.getAttribute("data-share")); return; }
    var st = e.target.closest("[data-story]");
    if (st) { storyPlace(st.getAttribute("data-story")); return; }
    var fx = e.target.closest("[data-fix]");
    if (fx) { openFix(fx.getAttribute("data-fix")); return; }
    if (e.target.closest("[data-close]") || e.target.classList.contains("w-overlay")) { closeOverlays(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeOverlays(); });
  $("w-venue-chips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-venue]");
    if (!b) return;
    venueSel = b.getAttribute("data-venue") || "";
    if (info) info.close();
    renderList();
  });
  $("w-sheet-toggle").addEventListener("click", function () {
    var s = $("w-sheet"); s.classList.toggle("collapsed");
    this.textContent = s.classList.contains("collapsed") ? T("목록 보기") : T("지도 보기");
  });
  var searchT = null;
  function setQuery(v) { query = v.trim().toLowerCase(); cityQ = findCity(query); renderList(); }
  $("w-search").addEventListener("input", function () {
    setQuery(this.value);
    clearTimeout(searchT); searchT = setTimeout(searchMove, 700);
  });
  // 한글 입력기는 글자 조합이 끝날 때 값을 확정하므로 그때도 다시 읽는다
  $("w-search").addEventListener("compositionend", function () {
    setQuery(this.value);
    clearTimeout(searchT); searchT = setTimeout(searchMove, 400);
  });
  $("w-search").addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); clearTimeout(searchT); setQuery(this.value); searchMove(); this.blur(); }
  });
  $("w-locate").addEventListener("click", locateMe);
  $("w-korea").addEventListener("click", function () { try { localStorage.setItem("nam_region", "kr:" + Date.now()); } catch (e) {} });

  function sharePlace(id) {
    var p = places.find(function (x) { return x.id === id; }); if (!p) return;
    var url = location.origin + "/world?place=" + encodeURIComponent(id);
    var title = T("{0} · 논알콜맵", p.name);
    if (navigator.share) { navigator.share({ title: title, url: url }).catch(function () {}); return; }
    (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { toast(T("링크 복사됨 ✓ 붙여넣어 보내세요")); }, function () { toast(url); });
  }

  function storyPlace(id) {
    var p = places.find(function (x) { return x.id === id; }); if (!p || !window.NAMShareCard) return;
    var tags = [p.allNA ? T("전부 논알콜") : T("논알콜 메뉴 있음"), kindLabel(p)].concat((p.brands || []).map(function (b) { return T(b); }));
    window.NAMShareCard.share({ name: p.name, address: p.address, tags: tags,
      url: location.origin + "/world?place=" + encodeURIComponent(id) });
  }

  (function () {
    var g = document.getElementById("w-guide");
    var lang = (window.I18N && window.I18N.lang) || "en";
    var path = { "zh-Hans": "zh-hans", "zh-Hant": "zh-hant" }[lang] || lang;
    if (g) g.href = "/" + path + "/";
  })();

  function closeOverlays() {
    document.querySelectorAll(".w-overlay.active").forEach(function (o) { o.classList.remove("active"); o.setAttribute("aria-hidden", "true"); });
  }
  function openOverlay(id) { var o = $(id); o.classList.add("active"); o.setAttribute("aria-hidden", "false"); }

  // ─── 정보 수정 신고 ───────────────────────────
  var fixTarget = null;
  function openFix(id) {
    fixTarget = places.find(function (x) { return x.id === id; }); if (!fixTarget) return;
    $("w-fix-form").reset();
    $("w-fix-place").textContent = fixTarget.name + " · " + (fixTarget.address || "");
    openOverlay("w-fix");
  }
  $("w-fix-form").addEventListener("submit", function (e) {
    e.preventDefault();
    var r = document.querySelector('input[name="w-reason"]:checked');
    if (!fixTarget || !r || !db) return;
    var btn = $("w-fix-submit"); btn.disabled = true;
    db.collection("reports").add({
      type: "correction",
      placeId: String(fixTarget.id),
      name: String(fixTarget.name || "").slice(0, 100),
      address: String(fixTarget.address || "").slice(0, 200),
      reason: r.value,
      comment: $("w-fix-comment").value.trim().slice(0, 300),
      reportedBy: "익명",
      status: "pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).then(function () { closeOverlays(); toast(T("신고가 접수됐어요. 확인 후 반영할게요 🙏")); })
      .catch(function () { toast(T("신고를 보내지 못했어요. 잠시 후 다시 시도해 주세요.")); })
      .then(function () { btn.disabled = false; });
  });

  // ─── 가게 제보 (구글 장소 검색) ─────────────────
  var picked = null, acReady = false;
  $("w-report-btn").addEventListener("click", function () {
    picked = null; $("w-report-form").reset(); $("w-picked").style.display = "none";
    openOverlay("w-report");
    setupAutocomplete();
  });
  async function setupAutocomplete() {
    if (acReady || !window.google || !google.maps || !google.maps.importLibrary) return;
    acReady = true;
    try {
      var lib = await google.maps.importLibrary("places");
      var pac = new lib.PlaceAutocompleteElement({});
      $("w-ac").appendChild(pac);
      var onPick = async function (ev) {
        try {
          var place = ev.placePrediction ? ev.placePrediction.toPlace() : ev.place;
          await place.fetchFields({ fields: ["displayName", "formattedAddress", "location"] });
          var loc = place.location;
          picked = { name: String(place.displayName || "").slice(0, 100), address: String(place.formattedAddress || "").slice(0, 200), lat: loc.lat(), lng: loc.lng() };
          var box = $("w-picked");
          box.textContent = "✓ " + picked.name + " — " + picked.address;
          box.style.display = "block";
        } catch (err) { toast(T("가게 정보를 가져오지 못했어요. 다시 골라 주세요.")); }
      };
      pac.addEventListener("gmp-select", onPick);
      pac.addEventListener("gmp-placeselect", onPick);
    } catch (e) {
      acReady = false;
      $("w-ac").textContent = T("지금은 가게 검색을 쓸 수 없어요. 잠시 후 다시 시도해 주세요.");
    }
  }
  $("w-report-form").addEventListener("submit", function (e) {
    e.preventDefault();
    if (!picked) { toast(T("가게를 검색하고 목록에서 선택해 주세요.")); return; }
    var kinds = Array.from(document.querySelectorAll('input[name="w-kind"]:checked')).map(function (i) { return i.value; });
    if (!kinds.length) { toast(T("논알콜 종류를 1개 이상 선택해 주세요.")); return; }
    if (!db) { toast(T("오류가 발생했습니다. 다시 시도해 주세요.")); return; }
    var btn = $("w-report-submit"); btn.disabled = true;
    db.collection("reports").add({
      name: String(picked.name || "").slice(0, 100),
      address: String(picked.address || "").slice(0, 200),
      lat: picked.lat,
      lng: picked.lng,
      brands: kinds.slice(0, 20),
      comment: $("w-comment").value.trim().slice(0, 500),
      reportedBy: "익명",
      status: "pending",
      createdAt: firebase.firestore.FieldValue.serverTimestamp(),
    }).then(function () {
      closeOverlays();
      if (window.NAMSupport && window.NAMSupport.thanks) window.NAMSupport.thanks();
      else toast(T("제보 완료! 관리자 확인 후 지도에 표시됩니다. 🙏"));
    })
      .catch(function () { toast(T("제보 중 오류가 발생했습니다. 다시 시도해 주세요.")); })
      .then(function () { btn.disabled = false; });
  });

  // ─── 시작 ─────────────────────────────────────
  renderCities();
  loadDbPlaces();
  loadHidden();
  loadPremium();
  loadGoogle();
})();
