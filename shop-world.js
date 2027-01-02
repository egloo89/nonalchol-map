// =====================================================
// 해외 사용자용 구입 링크 (아마존 제휴)
// - 한국(서울 시간대 또는 한국어)이면 기존 쿠팡 목록을 그대로 보여준다.
// - 그 밖의 나라는 그 나라 아마존의 '검색 결과' 링크를 보여준다.
//   (아마존 정책상 상품 이미지는 가져오지 않고 글자 링크만 쓴다)
// - 아마존 제휴 가입 후 받은 추적 ID 를 AMAZON_TAGS 에 넣으면 수수료가 붙는다.
//   ID 가 비어 있는 나라는 일반 링크로 나가고, 제휴 고지 문구도 숨긴다.
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };

  var AMAZON_TAGS = {
    us: "nonalcoholmap-20", // 2026-12-30 가입 (amazon.com)
    uk: "",
    jp: "nonalcoholmap-22", // 2027-01-03 가입 (amazon.co.jp)
    ca: "",
    au: "",
    br: "",
    de: "",
    fr: "",
    es: "",
    it: "",
    mx: "",
  };
  var STORES = {
    us: { host: "www.amazon.com", label: "Amazon.com" },
    uk: { host: "www.amazon.co.uk", label: "Amazon.co.uk" },
    jp: { host: "www.amazon.co.jp", label: "Amazon.co.jp" },
    ca: { host: "www.amazon.ca", label: "Amazon.ca" },
    au: { host: "www.amazon.com.au", label: "Amazon.com.au" },
    br: { host: "www.amazon.com.br", label: "Amazon.com.br" },
    de: { host: "www.amazon.de", label: "Amazon.de" },
    fr: { host: "www.amazon.fr", label: "Amazon.fr" },
    es: { host: "www.amazon.es", label: "Amazon.es" },
    it: { host: "www.amazon.it", label: "Amazon.it" },
    mx: { host: "www.amazon.com.mx", label: "Amazon.com.mx" },
  };
  // 나라별 검색어 (그 나라에서 실제로 쓰는 말)
  var SEARCHES = {
    us: [["🍺", "논알콜 맥주", "non alcoholic beer"], ["🍷", "논알콜 와인", "non alcoholic wine"], ["🥃", "논알콜 증류주", "non alcoholic spirits"], ["🍹", "논알콜 칵테일", "non alcoholic cocktails"], ["🍾", "논알콜 스파클링", "non alcoholic sparkling wine"], ["🍺", "Athletic Brewing", "Athletic Brewing non alcoholic beer"], ["🍺", "Heineken 0.0", "Heineken 0.0 non alcoholic beer"], ["🍺", "Guinness 0.0", "Guinness 0.0"], ["🍺", "Corona Sunbrew 0.0", "Corona Sunbrew 0.0"], ["🥃", "Lyre's", "Lyre's non alcoholic spirit"], ["🍸", "Ritual Zero Proof", "Ritual Zero Proof"], ["🍷", "Fre Wine", "Fre alcohol removed wine"], ["🍾", "Noughty", "Noughty alcohol free sparkling"], ["🍹", "Ghia", "Ghia non alcoholic aperitif"]],
    uk: [["🍺", "논알콜 맥주", "alcohol free beer"], ["🍷", "논알콜 와인", "alcohol free wine"], ["🥃", "논알콜 증류주", "alcohol free spirits"], ["🍹", "논알콜 칵테일", "alcohol free cocktails"], ["🍾", "논알콜 스파클링", "alcohol free prosecco"], ["🍺", "Lucky Saint", "Lucky Saint alcohol free"], ["🍺", "Guinness 0.0", "Guinness 0.0"], ["🍺", "Heineken 0.0", "Heineken 0.0"], ["🥃", "Lyre's", "Lyre's alcohol free spirit"], ["🍾", "Noughty", "Noughty alcohol free sparkling"]],
    jp: [["🍺", "논알콜 맥주", "ノンアルコールビール"], ["🍷", "논알콜 와인", "ノンアルコールワイン"], ["🍋", "논알콜 사와", "ノンアルコール サワー"], ["🥃", "논알콜 증류주", "ノンアルコール ジン"], ["🍾", "논알콜 스파클링", "ノンアルコール スパークリング"], ["🍺", "アサヒ ドライゼロ", "アサヒ ドライゼロ"], ["🍺", "サントリー オールフリー", "サントリー オールフリー"], ["🍺", "キリン グリーンズフリー", "キリン グリーンズフリー"], ["🍋", "のんある晩酌 レモンサワー", "のんある晩酌 レモンサワー ノンアル"], ["🍷", "ワインの休日", "サントリー ノンアルでワインの休日"]],
    ca: [["🍺", "논알콜 맥주", "non alcoholic beer"], ["🍷", "논알콜 와인", "non alcoholic wine"], ["🥃", "논알콜 증류주", "non alcoholic spirits"], ["🍹", "논알콜 칵테일", "non alcoholic cocktails"], ["🍺", "Athletic Brewing", "Athletic Brewing non alcoholic beer"], ["🍺", "Heineken 0.0", "Heineken 0.0 non alcoholic beer"], ["🍺", "Guinness 0.0", "Guinness 0.0"], ["🍺", "Corona Sunbrew 0.0", "Corona Sunbrew 0.0"], ["🥃", "Lyre's", "Lyre's non alcoholic spirit"], ["🍸", "Ritual Zero Proof", "Ritual Zero Proof"], ["🍷", "Fre Wine", "Fre alcohol removed wine"], ["🍾", "Noughty", "Noughty alcohol free sparkling"], ["🍹", "Ghia", "Ghia non alcoholic aperitif"]],
    au: [["🍺", "논알콜 맥주", "non alcoholic beer"], ["🍷", "논알콜 와인", "non alcoholic wine"], ["🥃", "논알콜 증류주", "non alcoholic spirits"], ["🍹", "논알콜 칵테일", "non alcoholic cocktails"], ["🍺", "Athletic Brewing", "Athletic Brewing non alcoholic beer"], ["🍺", "Heineken 0.0", "Heineken 0.0 non alcoholic beer"], ["🍺", "Guinness 0.0", "Guinness 0.0"], ["🍺", "Corona Sunbrew 0.0", "Corona Sunbrew 0.0"], ["🥃", "Lyre's", "Lyre's non alcoholic spirit"], ["🍸", "Ritual Zero Proof", "Ritual Zero Proof"], ["🍷", "Fre Wine", "Fre alcohol removed wine"], ["🍾", "Noughty", "Noughty alcohol free sparkling"], ["🍹", "Ghia", "Ghia non alcoholic aperitif"]],
    br: [["🍺", "논알콜 맥주", "cerveja sem álcool"], ["🍷", "논알콜 와인", "vinho sem álcool"], ["🍹", "논알콜 칵테일", "drink sem álcool"]],
    de: [["🍺", "논알콜 맥주", "alkoholfreies bier"], ["🍷", "논알콜 와인", "alkoholfreier wein"], ["🥃", "논알콜 증류주", "alkoholfreier gin"], ["🍾", "논알콜 스파클링", "alkoholfreier sekt"], ["🍺", "Erdinger Alkoholfrei", "Erdinger Alkoholfrei"], ["🍺", "Krombacher 0,0", "Krombacher 0,0"], ["🍺", "Paulaner Alkoholfrei", "Paulaner Weissbier alkoholfrei"], ["🍾", "Rotkäppchen Alkoholfrei", "Rotkäppchen alkoholfrei"]],
    fr: [["🍺", "논알콜 맥주", "bière sans alcool"], ["🍷", "논알콜 와인", "vin sans alcool"], ["🥃", "논알콜 증류주", "spiritueux sans alcool"], ["🍾", "논알콜 스파클링", "champagne sans alcool"]],
    es: [["🍺", "논알콜 맥주", "cerveza sin alcohol"], ["🍷", "논알콜 와인", "vino sin alcohol"], ["🥃", "논알콜 증류주", "ginebra sin alcohol"], ["🍹", "논알콜 칵테일", "cócteles sin alcohol"]],
    it: [["🍺", "논알콜 맥주", "birra analcolica"], ["🍷", "논알콜 와인", "vino analcolico"], ["🥃", "논알콜 증류주", "gin analcolico"], ["🍾", "논알콜 스파클링", "spumante analcolico"]],
    mx: [["🍺", "논알콜 맥주", "cerveza sin alcohol"], ["🍷", "논알콜 와인", "vino sin alcohol"], ["🍹", "논알콜 칵테일", "cócteles sin alcohol"]],
  };

  function region() {
    var tz = "";
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
    var lang = (navigator.language || "").toLowerCase();
    if (tz === "Asia/Seoul" || lang.indexOf("ko") === 0) return "kr";
    if (tz === "Europe/London" || /-gb$/.test(lang)) return "uk";
    if (tz === "Asia/Tokyo" || lang.indexOf("ja") === 0) return "jp";
    if (/^Australia\//.test(tz)) return "au";
    if (/^Europe\/(Berlin|Vienna|Zurich|Busingen)$/.test(tz) || lang.indexOf("de") === 0) return "de";
    if (/^Europe\/(Paris|Brussels|Luxembourg|Monaco)$/.test(tz) || lang === "fr" || lang === "fr-fr" || lang === "fr-be") return "fr";
    if (/^(Europe\/Madrid|Atlantic\/Canary|Africa\/Ceuta)$/.test(tz) || lang === "es-es") return "es";
    if (/^Europe\/(Rome|Vatican|San_Marino)$/.test(tz) || lang.indexOf("it") === 0) return "it";
    if (/^America\/(Mexico_City|Cancun|Merida|Monterrey|Matamoros|Chihuahua|Ciudad_Juarez|Ojinaga|Mazatlan|Bahia_Banderas|Hermosillo|Tijuana)$/.test(tz) || lang === "es-mx") return "mx";
    if (/^America\/(Sao_Paulo|Fortaleza|Recife|Bahia|Belem|Manaus|Cuiaba|Campo_Grande|Porto_Velho|Boa_Vista|Rio_Branco|Araguaina|Maceio|Santarem|Noronha)/.test(tz) || lang === "pt-br") return "br";
    if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Whitehorse|Yellowknife|Iqaluit)/.test(tz) || /-ca$/.test(lang)) return "ca";
    return "us";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function amazonUrl(code, q) {
    var tag = AMAZON_TAGS[code];
    return "https://" + STORES[code].host + "/s?k=" + encodeURIComponent(q) + (tag ? "&tag=" + encodeURIComponent(tag) : "");
  }

  function renderAmazon(code) {
    var box = document.getElementById("amazon-list");
    var items = SEARCHES[code] || SEARCHES.us;
    box.innerHTML =
      '<section class="sec"><div class="sec-h"><h2>🛒 ' + esc(T("아마존에서 사기")) + '</h2><span data-no-i18n>' + esc(STORES[code].label) + '</span></div>' +
      '<div class="grid">' + items.map(function (it) {
        return '<a class="product amazon" href="' + esc(amazonUrl(code, it[2])) + '" target="_blank" rel="noopener sponsored">' +
          '<div class="thumb"><span class="ph">' + it[0] + '</span></div>' +
          '<div class="body"><div class="name">' + esc(T(it[1])) + '</div>' +
          '<div class="row"><span class="price" data-no-i18n>' + esc(it[2]) + '</span><span class="buy">' + esc(T("아마존에서 보기")) + ' →</span></div></div></a>';
      }).join("") + '</div></section>';
    var disc = document.getElementById("amazon-disclosure");
    disc.style.display = AMAZON_TAGS[code] ? "block" : "none";
  }

  var subKo = null;
  function show(r) {
    var kr = r === "kr";
    var sub = document.getElementById("shop-sub");
    if (sub) {
      if (subKo === null) subKo = "엄선한 논알콜 음료 · 쿠팡 바로 주문";
      sub.textContent = kr ? T(subKo) : T("인기 논알콜 음료 둘러보기");
    }
    var chips = document.getElementById("chips");
    if (chips) chips.style.display = kr ? "" : "none";
    document.getElementById("shop-list").style.display = kr ? "" : "none";
    document.getElementById("coupang-disclosure").style.display = kr ? "" : "none";
    document.getElementById("amazon-wrap").style.display = kr ? "none" : "";
    if (!kr) renderAmazon(r);
    var sw = document.getElementById("store-switch");
    if (sw) sw.textContent = kr ? T("해외 아마존 보기") : T("한국 쿠팡 보기");
    sw && (sw.dataset.target = kr ? (region() === "kr" ? "us" : region()) : "kr");
  }

  document.addEventListener("DOMContentLoaded", function () {
    var r = region();
    try { var qs = new URLSearchParams(location.search).get("store"); if (qs && (qs === "kr" || STORES[qs])) r = qs; } catch (e) {}
    show(r);
    var sw = document.getElementById("store-switch");
    if (sw) sw.addEventListener("click", function () { show(sw.dataset.target); });
    // 해외 사용자는 '지도로 돌아가기'를 해외 지도로
    var back = document.querySelector(".back-link");
    var world = !!(window.I18N && I18N.lang !== "ko");
    if (back && world) back.setAttribute("href", "/world");
  });
})();
