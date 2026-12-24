// =====================================================
// '개발자에게 논알콜 한잔' 후원 — 나라와 상관없이 구글 플레이 하나로 받는다.
// - 앱(구글 플레이) 안: 구글 플레이 결제(Digital Goods API + Payment Request)로 바로 결제.
//   나라별 통화·가격은 구글이 정하고, 소모성 상품이라 결제 직후 consume 해서 여러 번 후원할 수 있다.
// - 웹사이트: 결제 대신 '구글 플레이에서 앱 받고 후원하기' 안내만 보여 준다.
// - 계좌번호·이메일 같은 개인정보는 화면과 소스에 두지 않는다.
// - 광고(ads.js)와 같은 곳에 두지 않는다: 지도 페이지는 머리글 버튼 → 별도 창, 한국어 페이지는 '개발자 한마디' 창.
// 상품 ID 는 플레이 콘솔 > 수익 창출 > 인앱 상품에서 같은 ID 로 만들어야 한다.
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };
  var SKUS = ["tip_small", "tip_medium", "tip_large", "tip_bottle", "tip_box"];
  var NAMES = { tip_small: "작은 한잔", tip_medium: "한잔", tip_large: "큰 한잔", tip_bottle: "논알콜 한 병", tip_box: "논알콜 한 박스" };
  var BIG = { tip_bottle: 1, tip_box: 1 };
  var CONTACT = "nonalcholmap@gmail.com";
  var BILLING = "https://play.google.com/billing";
  var PLAY_URL = "https://play.google.com/store/apps/details?id=com.blackbay.nonalcoholmap";

  function isTwa() { return document.documentElement.classList.contains("is-twa"); }
  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "");
    else if (typeof window.NAMToast === "function") window.NAMToast(msg);
  }

  var css = document.createElement("style");
  css.textContent =
    ".nam-tip{text-align:center}" +
    ".nam-tip-title{font-weight:700;margin:0 0 10px}" +
    ".nam-tip-btn{display:inline-block;margin:4px;padding:10px 16px;border-radius:999px;border:0;background:#2563eb;color:#fff;font-weight:700;font-size:14px;cursor:pointer;text-decoration:none}" +
    ".nam-tip-btn[disabled]{opacity:.6}" +
    ".nam-tip-btn.big{background:#fff;color:#2563eb;box-shadow:inset 0 0 0 2px #2563eb}" +
    // 페이지의 링크 색(.secret-support a 등)이 버튼 글자를 파랑으로 덮어 버튼이 비어 보이던 문제 방지
    ".nam-tip .nam-tip-btn{color:#fff}.nam-tip .nam-tip-btn.big{color:#2563eb}" +
    ".nam-tip-row{display:flex;flex-wrap:wrap;justify-content:center}" +
    ".nam-tip-contact{font-size:12px;color:#64748b;margin:10px 0 0}.nam-tip-contact a{color:#2563eb}" +
    ".nam-tip-note{font-size:12px;color:#64748b;margin:8px 0 0}" +
    "#nam-tip-overlay{position:fixed;inset:0;z-index:60;background:rgba(15,23,42,.45);display:none;align-items:center;justify-content:center;padding:16px}" +
    "#nam-tip-overlay.active{display:flex}" +
    "#nam-tip-modal{position:relative;background:#fff;border-radius:20px;padding:28px 20px 20px;max-width:360px;width:100%;box-shadow:0 20px 50px rgba(0,0,0,.2)}" +
    "#nam-tip-modal .nam-tip-close{position:absolute;top:10px;inset-inline-end:10px;width:32px;height:32px;border-radius:999px;border:0;background:#f1f5f9;font-size:15px;cursor:pointer}" +
    "#nam-tip-modal p.nam-tip-msg{font-size:14px;color:#334155;line-height:1.6;margin:0 0 14px;text-align:center}";
  document.head.appendChild(css);

  var servicePromise = null;
  function getService() {
    if (servicePromise) return servicePromise;
    servicePromise = (async function () {
      if (!isTwa() || !("getDigitalGoodsService" in window) || !window.PaymentRequest) return null;
      try {
        var s = await window.getDigitalGoodsService(BILLING);
        if (!s) return null;
        var details = await s.getDetails(SKUS);
        return details && details.length ? { service: s, details: details } : null;
      } catch (e) { return null; }
    })();
    return servicePromise;
  }

  var adsPricePromise = null;
  function removeAdsPrice() {
    if (adsPricePromise) return adsPricePromise;
    adsPricePromise = (async function () {
      try {
        var b = await getService();
        var svc = b ? b.service : (("getDigitalGoodsService" in window) ? await window.getDigitalGoodsService(BILLING) : null);
        if (!svc) return "";
        var d = (await svc.getDetails(["remove_ads"]) || [])[0];
        if (!d || !d.price) return "";
        return new Intl.NumberFormat(undefined, { style: "currency", currency: d.price.currency }).format(Number(d.price.value));
      } catch (e) { return ""; }
    })();
    return adsPricePromise;
  }

  async function buy(service, sku, btn) {
    btn.disabled = true;
    try {
      var req = new PaymentRequest([{ supportedMethods: BILLING, data: { sku: sku } }],
        { total: { label: "Total", amount: { currency: "USD", value: "0" } } });
      var res = await req.show();
      var token = res.details && res.details.purchaseToken;
      if (token) { try { await service.consume(token); } catch (e) {} }
      await res.complete("success");
      if (token && window.NAMStats) window.NAMStats.hit("tip_paid");
      toast(T("고마워요! 응원 덕분에 계속 만들 수 있어요 🍻"), "success");
    } catch (e) {
      toast(T("결제가 취소됐어요"));
    } finally {
      btn.disabled = false;
    }
  }

  // 자리(el) 안에 후원 버튼을 그린다
  async function render(el) {
    if (!el || el.getAttribute("data-tip-ready")) return;
    el.setAttribute("data-tip-ready", "1");
    el.classList.add("nam-tip");
    el.textContent = "";
    var title = document.createElement("p");
    title.className = "nam-tip-title";
    title.textContent = T("개발자에게 논알콜 한잔 사주기") + " 🍻";
    el.appendChild(title);
    var note = document.createElement("p");
    note.className = "nam-tip-note";

    var billing = await getService();
    if (billing) {
      var row1 = document.createElement("div"); row1.className = "nam-tip-row";
      var row2 = document.createElement("div"); row2.className = "nam-tip-row";
      var byId = {};
      billing.details.forEach(function (d) { byId[d.itemId] = d; });
      SKUS.filter(function (id) { return byId[id]; }).map(function (id) { return byId[id]; }).forEach(function (d) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "nam-tip-btn" + (BIG[d.itemId] ? " big" : "");
        var price = "";
        try { price = d.price ? new Intl.NumberFormat(undefined, { style: "currency", currency: d.price.currency }).format(Number(d.price.value)) : ""; } catch (e) {}
        b.textContent = T(NAMES[d.itemId] || "작은 한잔") + (price ? " · " + price : "");
        b.addEventListener("click", function () { buy(billing.service, d.itemId, b); });
        (BIG[d.itemId] ? row2 : row1).appendChild(b);
      });
      el.appendChild(row1);
      if (row2.childNodes.length) el.appendChild(row2);
      note.textContent = T("구글 플레이로 결제돼요");
    } else if (isTwa()) {
      // 앱 안인데 결제 상품을 못 불러온 경우: 앱 안에서 다시 '앱에서 후원하기'로 보내지 않는다
      note.textContent = T("후원 기능을 준비하고 있어요. 조금만 기다려 주세요!");
    } else {
      var a = document.createElement("a");
      a.className = "nam-tip-btn"; a.href = PLAY_URL; a.target = "_blank"; a.rel = "noopener";
      a.textContent = T("앱에서 후원하기");
      el.appendChild(a);
      note.textContent = T("후원은 구글 플레이 앱에서 할 수 있어요");
    }
    el.appendChild(note);
    // 더 큰 금액(기업 후원·가게 협찬)은 직접 연락
    var c = document.createElement("p");
    c.className = "nam-tip-contact";
    c.appendChild(document.createTextNode(T("더 크게 응원하고 싶다면 연락 주세요") + " · "));
    var mail = document.createElement("a");
    mail.href = "mailto:" + CONTACT; mail.textContent = CONTACT;
    c.appendChild(mail);
    el.appendChild(c);
  }

  // 지도 페이지용: 따로 뜨는 후원 창
  function open() {
    var ov = document.getElementById("nam-tip-overlay");
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "nam-tip-overlay";
      var m = document.createElement("div");
      m.id = "nam-tip-modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
      var x = document.createElement("button");
      x.type = "button"; x.className = "nam-tip-close"; x.setAttribute("aria-label", T("닫기")); x.textContent = "✕";
      x.addEventListener("click", close);
      var slot = document.createElement("div");
      m.appendChild(x); m.appendChild(slot);
      ov.appendChild(m);
      ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
      document.body.appendChild(ov);
      render(slot);
    }
    ov.classList.add("active");
  }
  function close() {
    var ov = document.getElementById("nam-tip-overlay");
    if (ov) ov.classList.remove("active");
  }

  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-support-open]");
    if (t) { e.preventDefault(); open(); }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });

  // ─── 길찾기 직후 카드 ─────────────────────────────
  // 가게를 찾은 순간(지도 앱으로 길찾기 → 다시 돌아옴)에만, 3번에 1번, 하루 1번까지.
  // 닫기 버튼을 또렷하게 두고, 결제하지 않아도 모든 기능은 무료로 계속 쓴다.
  var DIR_KEY = "nam_dir_count", DAY_KEY = "nam_card_day";
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var pendingCard = false;
  function adsOn() { return /^ca-pub-\d{10,20}$/.test(String(window.ADSENSE_CLIENT || "")); }
  function adFree() { return window.NAMAds && window.NAMAds.isAdFree && window.NAMAds.isAdFree(); }

  function onDirections() {
    var n = (parseInt(store(DIR_KEY), 10) || 0) + 1;
    store(DIR_KEY, String(n));
    if (window.NAMStats) window.NAMStats.hit("directions");
    var today = new Date().toISOString().slice(0, 10);
    if (n % 3 === 0 && store(DAY_KEY) !== today && !adFree()) pendingCard = true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href*="google.com/maps"], a[href*="map.naver.com"], a[href*="map.kakao.com"], a.btn-naver-map');
    if (a) onDirections();
  }, true);
  // 지도 앱에서 돌아왔을 때 띄운다 (누르자마자 화면을 막지 않는다)
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && pendingCard) {
      pendingCard = false;
      setTimeout(showCard, 600);
    }
  });

  function showCard() {
    if (document.getElementById("nam-card-overlay")) return;
    store(DAY_KEY, new Date().toISOString().slice(0, 10));
    if (window.NAMStats) window.NAMStats.hit("card_shown");
    var ov = document.createElement("div");
    ov.id = "nam-card-overlay";
    ov.style.cssText = "position:fixed;inset:0;z-index:61;background:rgba(15,23,42,.35);display:flex;align-items:flex-end;justify-content:center;padding:12px";
    var m = document.createElement("div");
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.style.cssText = "background:#fff;border-radius:20px;padding:22px 18px 14px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.2)";
    var h = document.createElement("p");
    h.style.cssText = "font-weight:800;font-size:18px;margin:0 0 6px";
    var sub = document.createElement("p");
    sub.style.cssText = "font-size:14px;color:#475569;margin:0 0 14px";
    var main = document.createElement("button");
    main.type = "button"; main.className = "nam-tip-btn"; main.style.cssText = "display:block;width:100%;margin:0 0 8px;padding:14px";
    var close = function () { ov.remove(); };
    if (adsOn()) {
      h.textContent = T("광고 없이 평생 쓰기");
      sub.textContent = T("한 번 결제로 끝. 기능은 그대로 무료예요.");
      main.textContent = isTwa() ? T("광고 없이 평생 쓰기") : T("앱에서 광고 없이 쓰기");
      // 가격은 나라마다 달라서 구글 플레이에서 받아 온 실제 가격을 붙인다
      if (isTwa()) removeAdsPrice().then(function (pr) { if (pr) main.textContent = T("광고 없이 평생 쓰기") + " · " + pr; });
      main.addEventListener("click", function () {
        if (window.NAMStats) window.NAMStats.hit("card_click");
        close();
        if (window.NAMAds) window.NAMAds.removeAds();
      });
    } else {
      h.textContent = T("마실 게 없던 술자리, 이제 끝 🍻");
      sub.textContent = T("이 지도가 계속 무료로 남도록 논알콜 한잔으로 응원해 주세요.");
      main.textContent = T("개발자에게 논알콜 한잔 사주기");
      main.addEventListener("click", function () {
        if (window.NAMStats) window.NAMStats.hit("card_click");
        close(); open();
      });
    }
    m.appendChild(h); m.appendChild(sub); m.appendChild(main);
    if (adsOn()) {
      var tipLink = document.createElement("button");
      tipLink.type = "button";
      tipLink.style.cssText = "border:0;background:none;color:#2563eb;font-size:13px;font-weight:600;margin:2px 0 6px;cursor:pointer";
      tipLink.textContent = T("개발자에게 논알콜 한잔 🍻");
      tipLink.addEventListener("click", function () { close(); open(); });
      m.appendChild(tipLink);
    }
    var no = document.createElement("button");
    no.type = "button";
    no.style.cssText = "display:block;width:100%;border:1px solid #e2e8f0;background:#fff;color:#334155;font-size:14px;font-weight:600;padding:12px;border-radius:999px;cursor:pointer";
    no.textContent = adsOn() ? T("괜찮아요, 광고 보며 무료로 쓸게요") : T("괜찮아요, 계속 무료로 쓸게요");
    no.addEventListener("click", close);
    m.appendChild(no);
    ov.appendChild(m);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
  }

  // 제보 직후 감사 카드 (기여한 직후라 응원 의향이 높다) — 후원은 작게, 닫기는 또렷하게
  function thanks() {
    if (document.getElementById("nam-card-overlay")) return;
    var ov = document.createElement("div");
    ov.id = "nam-card-overlay";
    ov.style.cssText = "position:fixed;inset:0;z-index:61;background:rgba(15,23,42,.35);display:flex;align-items:flex-end;justify-content:center;padding:12px";
    var m = document.createElement("div");
    m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
    m.style.cssText = "background:#fff;border-radius:20px;padding:22px 18px 14px;max-width:380px;width:100%;text-align:center;box-shadow:0 20px 50px rgba(0,0,0,.2)";
    var h = document.createElement("p");
    h.style.cssText = "font-weight:800;font-size:18px;margin:0 0 6px";
    h.textContent = T("제보 고마워요! 🙌");
    var sub = document.createElement("p");
    sub.style.cssText = "font-size:14px;color:#475569;margin:0 0 14px";
    sub.textContent = T("확인 후 지도에 올라가면, 술 대신 마실 곳을 찾던 누군가가 찾아올 거예요.");
    var close = function () { ov.remove(); };
    var tipBtn = document.createElement("button");
    tipBtn.type = "button"; tipBtn.className = "nam-tip-btn";
    tipBtn.style.cssText = "display:block;width:100%;margin:0 0 8px;padding:12px";
    tipBtn.textContent = T("개발자에게 논알콜 한잔 🍻");
    tipBtn.addEventListener("click", function () { close(); open(); });
    var ok = document.createElement("button");
    ok.type = "button";
    ok.style.cssText = "display:block;width:100%;border:1px solid #e2e8f0;background:#fff;color:#334155;font-size:14px;font-weight:600;padding:12px;border-radius:999px;cursor:pointer";
    ok.textContent = T("확인");
    ok.addEventListener("click", close);
    m.appendChild(h); m.appendChild(sub); m.appendChild(tipBtn); m.appendChild(ok);
    ov.appendChild(m);
    ov.addEventListener("click", function (e) { if (e.target === ov) close(); });
    document.body.appendChild(ov);
  }

  window.NAMSupport = { open: open, render: render, showCard: showCard, thanks: thanks };

  function init() { document.querySelectorAll("[data-support-slot]").forEach(render); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
