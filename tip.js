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

  async function buy(service, sku, btn) {
    btn.disabled = true;
    try {
      var req = new PaymentRequest([{ supportedMethods: BILLING, data: { sku: sku } }],
        { total: { label: "Total", amount: { currency: "USD", value: "0" } } });
      var res = await req.show();
      var token = res.details && res.details.purchaseToken;
      if (token) { try { await service.consume(token); } catch (e) {} }
      await res.complete("success");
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

  window.NAMSupport = { open: open, render: render };

  function init() { document.querySelectorAll("[data-support-slot]").forEach(render); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
