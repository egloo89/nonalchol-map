// =====================================================
// 앱(구글 플레이) 안에서만 쓰는 '개발자에게 논알콜 한잔' 후원
// - 구글 플레이 결제(Digital Goods API + Payment Request)로만 받는다.
//   앱 안에서 계좌 송금을 안내하면 구글 결제 정책에 걸릴 수 있어 계좌는 숨긴다(i18n.js).
// - 상품 ID 는 플레이 콘솔 > 수익 창출 > 인앱 상품에서 같은 ID 로 만들어야 한다.
// - 소모성 상품이라 결제 직후 consume 해서 여러 번 후원할 수 있게 한다.
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };
  var SKUS = ["tip_small", "tip_large"];
  var NAMES = { tip_small: "작은 한잔", tip_large: "큰 한잔" };
  var BILLING = "https://play.google.com/billing";

  function isTwa() { return document.documentElement.classList.contains("is-twa"); }

  async function setup() {
    if (!isTwa() || !("getDigitalGoodsService" in window) || !window.PaymentRequest) return;
    var service;
    try { service = await window.getDigitalGoodsService(BILLING); } catch (e) { return; }
    if (!service) return;
    var details = [];
    try { details = await service.getDetails(SKUS); } catch (e) { return; }
    if (!details || !details.length) return;

    var host = document.querySelector(".secret-message");
    if (!host || document.getElementById("tip-box")) return;
    var box = document.createElement("div");
    box.id = "tip-box";
    box.className = "tip-box";
    box.style.cssText = "margin:18px 0;padding:14px;border-radius:14px;background:#eff6ff;text-align:center";
    var title = document.createElement("p");
    title.className = "secret-support-title";
    title.textContent = T("개발자에게 논알콜 한잔 사주기") + " 🍻";
    box.appendChild(title);
    details.forEach(function (d) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "secret-copy";
      b.style.margin = "4px";
      var price = d.price ? new Intl.NumberFormat(undefined, { style: "currency", currency: d.price.currency }).format(Number(d.price.value)) : "";
      b.textContent = T(NAMES[d.itemId] || "작은 한잔") + (price ? " · " + price : "");
      b.addEventListener("click", function () { buy(service, d.itemId, b); });
      box.appendChild(b);
    });
    var note = document.createElement("p");
    note.style.cssText = "font-size:12px;color:#64748b;margin-top:6px";
    note.textContent = T("구글 플레이로 결제돼요");
    box.appendChild(note);
    var anchor = host.querySelector(".secret-call");
    host.insertBefore(box, anchor || null);
  }

  async function buy(service, sku, btn) {
    btn.disabled = true;
    try {
      var req = new PaymentRequest([{ supportedMethods: BILLING, data: { sku: sku } }], { total: { label: "Total", amount: { currency: "USD", value: "0" } } });
      var res = await req.show();
      var token = res.details && res.details.purchaseToken;
      if (token) { try { await service.consume(token); } catch (e) {} }
      await res.complete("success");
      if (typeof showToast === "function") showToast(T("고마워요! 응원 덕분에 계속 만들 수 있어요 🍻"), "success");
    } catch (e) {
      if (typeof showToast === "function") showToast(T("결제가 취소됐어요"), "");
    } finally {
      btn.disabled = false;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
  else setup();
})();
