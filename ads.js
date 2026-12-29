// =====================================================
// 광고(구글 애드센스) + '광고 평생 없애기'(구글 플레이 인앱 상품)
// 원칙
//  - 지도 위에는 광고를 띄우지 않는다. 가게 목록 아래 작은 배너 하나만.
//  - 후원 버튼(시크릿 창)과 같은 곳에 두지 않는다. 클릭을 부탁하는 문구도 쓰지 않는다.
//  - 술 광고는 애드센스 관리 화면 > 차단 관리 > 민감한 카테고리 > '주류'를 꺼서 막는다.
//  - 광고 없애기는 앱(구글 플레이)에서만 판다. 웹에서는 앱 설치 페이지로 안내한다.
// 설정: firebase-config.js 의 ADSENSE_CLIENT(ca-pub-...)와 ADSENSE_SLOT 이 비어 있으면 아무것도 안 한다.
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };
  var CLIENT = String(window.ADSENSE_CLIENT || "");
  var SLOT = String(window.ADSENSE_SLOT || "");
  var SKU = "remove_ads";
  var BILLING = "https://play.google.com/billing";
  var KEY = "nam_adfree";
  var PLAY_URL = "https://play.google.com/store/apps/details?id=com.blackbay.nonalcoholmap";

  function isTwa() { return document.documentElement.classList.contains("is-twa"); }
  function adFree() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function setAdFree(v) {
    try { v ? localStorage.setItem(KEY, "1") : localStorage.removeItem(KEY); } catch (e) {}
    if (v) document.querySelectorAll(".nam-ad").forEach(function (el) { el.remove(); });
  }
  function toast(msg, type) {
    if (typeof window.showToast === "function") window.showToast(msg, type || "");
    else if (typeof window.NAMToast === "function") window.NAMToast(msg);
  }

  var css = document.createElement("style");
  css.textContent =
    ".nam-ad{margin:8px 12px 4px;padding:6px 8px 8px;border:1px solid #e2e8f0;border-radius:12px;background:#fff}" +
    ".nam-ad-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#94a3b8;margin-bottom:4px}" +
    ".nam-ad-remove{border:0;background:none;color:#2563eb;font-size:11px;font-weight:600;padding:2px 4px;cursor:pointer}" +
    ".nam-ad ins{display:block;width:100%;height:90px}";
  document.head.appendChild(css);

  function loadScript() {
    if (document.getElementById("adsbygoogle-js")) return;
    var s = document.createElement("script");
    s.id = "adsbygoogle-js"; s.async = true; s.crossOrigin = "anonymous";
    s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(CLIENT);
    document.head.appendChild(s);
  }

  function placeAd() {
    if (!/^ca-pub-\d{10,20}$/.test(CLIENT) || !/^\d{6,20}$/.test(SLOT) || adFree()) return;
    if (document.querySelector(".nam-ad")) return;
    var anchor = document.getElementById("w-list") || document.getElementById("place-list");
    if (!anchor) return;
    var box = document.createElement("div");
    box.className = "nam-ad";
    var head = document.createElement("div");
    head.className = "nam-ad-head";
    var label = document.createElement("span");
    label.textContent = T("광고");
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "nam-ad-remove"; btn.textContent = T("광고 없애기");
    btn.addEventListener("click", startRemove);
    head.appendChild(label); head.appendChild(btn);
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.setAttribute("data-ad-client", CLIENT);
    ins.setAttribute("data-ad-slot", SLOT);
    box.appendChild(head); box.appendChild(ins);
    anchor.insertAdjacentElement("afterend", box);
    loadScript();
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  }

  async function getService() {
    if (!isTwa() || !("getDigitalGoodsService" in window) || !window.PaymentRequest) return null;
    try { return await window.getDigitalGoodsService(BILLING); } catch (e) { return null; }
  }

  // 구글 플레이는 3일 안에 '구매 확인(acknowledge)'을 안 하면 자동 환불한다. 서버(/api/play-ack)가 확인해 준다.
  async function acknowledge(token) {
    try {
      var r = await fetch("/api/play-ack", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sku: SKU, token: token })
      });
      if (!r.ok) return false;
      var j = await r.json();
      return j && j.valid === true;
    } catch (e) { return false; }
  }

  async function startRemove() {
    var service = await getService();
    if (!service) {
      toast(T("광고 없애기는 구글 플레이 앱에서 할 수 있어요"));
      window.open(PLAY_URL, "_blank", "noopener");
      return;
    }
    try {
      var req = new PaymentRequest([{ supportedMethods: BILLING, data: { sku: SKU } }],
        { total: { label: "Total", amount: { currency: "USD", value: "0" } } });
      var res = await req.show();
      var token = res.details && res.details.purchaseToken;
      await res.complete(token ? "success" : "fail");
      if (!token) return;
      setAdFree(true);
      if (window.NAMStats) window.NAMStats.hit("adfree_paid");
      toast(T("광고가 사라졌어요. 고마워요! 🍻"), "success");
      acknowledge(token); // 실패해도 다음 실행 때 다시 확인한다
    } catch (e) {
      toast(T("결제가 취소됐어요"));
    }
  }

  // 앱을 열 때마다 구매 내역을 확인한다: 기기를 바꿔도 복원되고, 환불되면 광고가 다시 나온다.
  async function syncPurchase() {
    var service = await getService();
    if (!service || typeof service.listPurchases !== "function") return;
    try {
      var list = await service.listPurchases();
      var p = (list || []).find(function (x) { return x.itemId === SKU; });
      setAdFree(!!p);
      if (p) acknowledge(p.purchaseToken);
      else placeAd();
    } catch (e) {}
  }

  // ─── 전면(비네트) 광고는 '지도 앱으로 가기' 링크에서만, 3번 누를 때 1번만 대상이 되게 한다 ───
  // 애드센스 공식 기능: 링크에 data-google-vignette="false" 가 있으면 그 클릭에는 전면 광고를 띄우지 않는다.
  // 실제로 뜰지·간격(3~5분)은 애드센스 설정과 구글이 정한다. 우리는 대상이 되는 클릭을 줄이기만 한다.
  // 광고 없애기 구매자는 모든 링크에서 전면 광고를 끈다.
  var VG_KEY = "nam_vg_n";
  var MAP_LINK_RE = /^https?:\/\/(map\.naver\.com|m\.map\.naver\.com|naver\.me|map\.kakao\.com|place\.map\.kakao\.com|kko\.to|maps\.app\.goo\.gl|maps\.google\.[a-z.]+|(www\.)?google\.[a-z.]+\/maps|goo\.gl\/maps)/i;
  function isMapLink(a) { return !!(a && a.href && MAP_LINK_RE.test(a.href)); }
  function noVignette(a) { a.setAttribute("data-google-vignette", "false"); }
  function decideVignette(a) {
    if (!a || a.tagName !== "A" || a._namVg) return;
    a._namVg = true; // 한 번의 클릭에 pointerdown·keydown·click 이 겹쳐도 한 번만 센다
    setTimeout(function () { a._namVg = false; }, 800);
    if (adFree() || !isMapLink(a)) { noVignette(a); return; }
    var n = 0;
    try { n = (parseInt(sessionStorage.getItem(VG_KEY) || "0", 10) || 0) + 1; sessionStorage.setItem(VG_KEY, String(n)); } catch (e) { n = 3; }
    if (n % 3 === 0) a.removeAttribute("data-google-vignette");
    else noVignette(a);
  }
  // 새로 그려지는 링크(가게 정보창 등)는 기본으로 전면 광고 대상에서 뺀다
  function markAll(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.tagName === "A") noVignette(root);
    root.querySelectorAll("a[href]").forEach(noVignette);
  }
  function initVignetteGate() {
    markAll(document.body);
    try {
      new MutationObserver(function (list) {
        list.forEach(function (m) { m.addedNodes.forEach(function (n) { if (n.nodeType === 1) markAll(n); }); });
      }).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    var pick = function (e) { decideVignette(e.target && e.target.closest ? e.target.closest("a[href]") : null); };
    window.addEventListener("pointerdown", pick, true);
    window.addEventListener("keydown", function (e) { if (e.key === "Enter") pick(e); }, true);
    window.addEventListener("click", pick, true);
  }

  window.NAMAds = { removeAds: startRemove, isAdFree: adFree };

  function init() { initVignetteGate(); placeAd(); syncPurchase(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
