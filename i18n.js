// =====================================================
// 논알콜맵 다국어 (8개 언어)
// - 원문(한국어) 문구를 그대로 키로 쓴다. 한국어면 아무것도 하지 않는다.
// - 다른 언어면 /l10n/<언어>.json 사전을 불러와 화면 문구를 바꾸고,
//   이후 새로 그려지는 문구도 MutationObserver 로 계속 바꾼다.
// - 가게 이름·주소처럼 사전에 없는 문구는 그대로 둔다.
// - JS 에서 화면 밖 문구(공유 문구 등)는 window.t("원문", 값...) 로 번역한다.
// =====================================================
(function () {
  "use strict";

  var LANGS = [
    { code: "ko", native: "한국어", html: "ko" },
    { code: "en", native: "English", html: "en" },
    { code: "ja", native: "日本語", html: "ja" },
    { code: "zh-Hans", native: "简体中文", html: "zh-Hans" },
    { code: "zh-Hant", native: "繁體中文", html: "zh-Hant" },
    { code: "es", native: "Español", html: "es" },
    { code: "pt", native: "Português", html: "pt-BR" },
    { code: "fr", native: "Français", html: "fr" },
  ];
  var CODES = LANGS.map(function (l) { return l.code; });
  var STORE_KEY = "nam_lang";
  var HANGUL = /[가-힣]/;

  // 이 파일만으로 동작하도록 필요한 스타일을 직접 넣는다 (index.html, shop.html 공용)
  var css = [
    "html.i18n-wait body{visibility:hidden}",
    // 앱(구글 플레이) 안에서는 계좌 후원·홈 화면 추가 안내를 숨긴다 (구글 결제 정책)
    "html.is-twa #install-banner,html.is-twa [data-web-only]{display:none!important}",
    "html:not(.is-twa) [data-app-only]{display:none!important}",
    "html:not([lang=ko]) [data-ko-only]{display:none!important}",
    // 한국 은행 계좌 후원은 해외 사용자에게 의미가 없어 한국어일 때만 보여준다
    "html:not([lang=ko]) #header-support,html:not([lang=ko]) .secret-support{display:none!important}",
    ".lang-btn{display:inline-flex;align-items:center;gap:4px;border:1px solid #e5e7eb;background:#fff;color:#111827;border-radius:999px;padding:6px 10px;font:600 13px/1 inherit;cursor:pointer;white-space:nowrap}",
    ".lang-btn:hover{background:#f3f4f6}",
    ".lang-picker{position:fixed;inset:0;z-index:100000;background:rgba(17,24,39,.45);display:flex;align-items:flex-end;justify-content:center}",
    "@media(min-width:769px){.lang-picker{align-items:center}}",
    ".lang-sheet{background:#fff;width:100%;max-width:380px;border-radius:20px 20px 0 0;padding:18px 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -8px 30px rgba(0,0,0,.15)}",
    "@media(min-width:769px){.lang-sheet{border-radius:20px}}",
    ".lang-title{font:700 16px/1.4 inherit;margin:0 4px 10px;color:#111827}",
    ".lang-opt{display:block;width:100%;text-align:start;border:0;background:none;padding:13px 12px;border-radius:12px;font:500 16px/1.2 inherit;color:#111827;cursor:pointer}",
    ".lang-opt:hover{background:#f3f4f6}",
    ".lang-opt.active{background:#eff6ff;color:#2563eb;font-weight:700}",
    ".lang-opt.active::after{content:' ✓'}",
  ].join("\n");
  try {
    var st = document.createElement("style");
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {}

  // ─── 앱(TWA) 안에서 열렸는지 ─────────────────────
  // 앱은 시작 주소에 ?src=twa 를 붙여 연다. 같은 탭 안에서만 기억한다.
  var isTwa = false;
  try {
    var sp = new URLSearchParams(location.search);
    var src = sp.get("src") || "";
    if (src === "twa" || src === "twa-w1" || (document.referrer || "").indexOf("android-app://com.blackbay.nonalcoholmap") === 0) {
      sessionStorage.setItem("nam_twa", "1");
    }
    // 위젯 기능이 들어간 앱 버전(1.1.0~)은 시작 주소를 ?src=twa-w1 로 연다 → 금주 화면의 '위젯 추가' 버튼을 켠다
    if (src === "twa-w1" || sp.get("wv") === "1") sessionStorage.setItem("nam_widget_v", "1");
    isTwa = sessionStorage.getItem("nam_twa") === "1";
  } catch (e) {}
  if (isTwa) document.documentElement.classList.add("is-twa");

  // ─── 언어 고르기 ──────────────────────────────────
  function matchCode(tag) {
    if (!tag) return null;
    var t = String(tag).toLowerCase();
    if (t.indexOf("zh") === 0) {
      return /hant|tw|hk|mo/.test(t) ? "zh-Hant" : "zh-Hans";
    }
    var base = t.split("-")[0];
    for (var i = 0; i < CODES.length; i++) if (CODES[i].toLowerCase() === base) return CODES[i];
    return null;
  }
  function pickLang() {
    try {
      var q = new URLSearchParams(location.search).get("lang");
      if (q && matchCode(q)) return matchCode(q);
      var saved = localStorage.getItem(STORE_KEY);
      if (saved && CODES.indexOf(saved) !== -1) return saved;
    } catch (e) {}
    // 앱·웹 모두 휴대폰 언어(지역 포함, 예: ja-JP, zh-TW, pt-BR)를 따른다.
    // 지원하지 않는 언어면 영어. 🌐 버튼으로 고른 언어가 있으면 그게 먼저다.
    var list = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language];
    for (var i = 0; i < list.length; i++) {
      var c = matchCode(list[i]);
      if (c) return c;
    }
    return "en"; // 지원하지 않는 언어는 영어
  }

  var lang = pickLang();
  var meta = LANGS[CODES.indexOf(lang)];
  document.documentElement.lang = meta.html;

  // ─── 사전과 번역 ──────────────────────────────────
  var dict = null;      // { 원문: 번역 }
  var patterns = [];    // [{ re, out }] — {0},{1} 이 들어간 원문
  var done = new WeakMap(); // 이미 번역해 넣은 노드 → 넣은 값
  var missing = new Set();  // 사전에 없는 한국어 문구 (점검용: I18N.missing())

  function norm(s) { return String(s).replace(/\s+/g, " ").trim(); }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  function buildPatterns() {
    patterns = [];
    Object.keys(dict).forEach(function (k) {
      if (!/\{#?\d\}/.test(k)) return;
      // {0} 은 아무 글자, {#0} 은 숫자만 받는다
      var parts = k.split(/(\{#?\d\})/);
      var order = [];
      var src = parts.map(function (p) {
        var m = /^\{(#?)(\d)\}$/.exec(p);
        if (m) { order.push(+m[2]); return m[1] ? "(\\d[\\d,.]*)" : "(.+?)"; }
        return escRe(p);
      }).join("");
      patterns.push({ re: new RegExp("^" + src + "$"), order: order, out: dict[k], len: k.length });
    });
    patterns.sort(function (a, b) { return b.len - a.len; });
  }

  function fill(out, args) {
    return out.replace(/\{(\d)\}/g, function (_, i) {
      var v = args[+i];
      if (v == null) return "";
      v = String(v);
      return Object.prototype.hasOwnProperty.call(dict, v) ? dict[v] : v;
    });
  }

  // 앞뒤 이모지·기호를 떼고 다시 찾는다 ("🛒 논알콜 구입" → "논알콜 구입")
  var EDGE = /^([^가-힣A-Za-z0-9]*)([\s\S]*?)([^가-힣A-Za-z0-9)\]]*)$/;

  function lookup(key) {
    if (!dict || !key) return null;
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    for (var i = 0; i < patterns.length; i++) {
      var m = patterns[i].re.exec(key);
      if (m) {
        var args = [];
        patterns[i].order.forEach(function (idx, j) { args[idx] = m[j + 1]; });
        return fill(patterns[i].out, args);
      }
    }
    var e = EDGE.exec(key);
    if (e && (e[1] || e[3]) && e[2] && e[2] !== key) {
      var inner = lookup(e[2]);
      if (inner != null) return e[1] + inner + e[3];
    }
    return null;
  }

  // JS 용: t("원문 {0}", 값)
  window.t = function (ko) {
    var args = Array.prototype.slice.call(arguments, 1);
    var fillKo = function (s) { return s.replace(/\{(\d)\}/g, function (_, i) { return args[+i] == null ? "" : String(args[+i]); }); };
    if (!dict) return fillKo(ko);
    if (Object.prototype.hasOwnProperty.call(dict, ko)) return fill(dict[ko], args);
    return fillKo(ko);
  };

  var INLINE = { B: 1, STRONG: 1, BR: 1, SMALL: 1, SPAN: 1, EM: 1, I: 1, U: 1, A: 1 };
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, NOSCRIPT: 1, CODE: 1, PRE: 1 };
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];

  // 가게 이름·주소·사용자 글처럼 번역하면 안 되는 칸 (그 칸의 글자만 건너뛰고, 안쪽 꾸밈 태그는 번역한다)
  var NO_TEXT = ".iw-name,.iw-address,.iw-desc,.place-card .name,.place-card .address,.place-card .meta,.prl-name,.prl-addr,#spc-name,#spc-addr,#user-nickname,#mobile-user-name,.secret-sign";
  function skipped(el) {
    return !el || SKIP[el.nodeName] || (el.closest && el.closest("[data-no-i18n]"));
  }
  function noText(el) {
    return el && el.matches && el.matches(NO_TEXT);
  }

  // 자식이 글자와 굵게·줄바꿈 같은 꾸밈 태그뿐이면 통째로 하나의 문장으로 본다
  function inlineOnly(el) {
    var hasEl = false;
    var all = el.getElementsByTagName("*");
    for (var i = 0; i < all.length; i++) {
      if (!INLINE[all[i].nodeName] || all[i].id) return false;
      hasEl = true;
    }
    return hasEl;
  }

  function translateAttrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v && HANGUL.test(v)) {
        var out = lookup(norm(v));
        if (out != null) el.setAttribute(ATTRS[i], out);
        else missing.add(norm(v));
      }
    }
  }

  function translateText(node) {
    var raw = node.nodeValue;
    if (!raw || !HANGUL.test(raw) || done.get(node) === raw) return;
    if (noText(node.parentNode)) return;
    var out = lookup(norm(raw));
    if (out == null) { missing.add(norm(raw)); return; }
    var lead = raw.match(/^\s*/)[0], trail = raw.match(/\s*$/)[0];
    var v = lead + out + trail;
    done.set(node, v);
    node.nodeValue = v;
  }

  function translateEl(el) {
    if (skipped(el)) {
      // 입력칸(textarea) 안의 글은 사용자 글이라 두고, 안내 문구(placeholder)만 바꾼다
      if (el && el.nodeName === "TEXTAREA" && !(el.closest && el.closest("[data-no-i18n]"))) translateAttrs(el);
      return;
    }
    if (el.attributes) translateAttrs(el);
    var txt = el.textContent;
    if (!txt || !HANGUL.test(txt)) {
      // 속성만 남은 경우(placeholder 등)도 자식까지 본다
      var kids = el.querySelectorAll ? el.querySelectorAll("[placeholder],[aria-label],[title],[alt]") : [];
      for (var k = 0; k < kids.length; k++) if (!skipped(kids[k])) translateAttrs(kids[k]);
      return;
    }
    if (!noText(el) && inlineOnly(el) && done.get(el) !== el.innerHTML) {
      var out = lookup(norm(el.innerHTML));
      if (out != null) {
        el.innerHTML = out;
        done.set(el, el.innerHTML);
        return;
      }
      missing.add("HTML:" + norm(el.innerHTML));
    }
    var c = el.firstChild;
    while (c) {
      var next = c.nextSibling;
      if (c.nodeType === 3) translateText(c);
      else if (c.nodeType === 1) translateEl(c);
      c = next;
    }
  }

  function translateNode(n) {
    if (n.nodeType === 3) {
      if (n.parentNode && !skipped(n.parentNode)) {
        // 부모가 통째로 번역되는 문장이면 부모 단위로
        var p = n.parentNode;
        if (p.nodeType === 1 && inlineOnly(p)) translateEl(p);
        else translateText(n);
      }
    } else if (n.nodeType === 1) {
      translateEl(n);
    }
  }

  var observer = null;
  function startObserver() {
    observer = new MutationObserver(function (list) {
      for (var i = 0; i < list.length; i++) {
        var m = list[i];
        if (m.type === "childList") {
          for (var j = 0; j < m.addedNodes.length; j++) translateNode(m.addedNodes[j]);
          if (m.target.nodeType === 1 && m.addedNodes.length && inlineOnly(m.target)) translateEl(m.target);
        } else if (m.type === "characterData") {
          translateNode(m.target);
        } else if (m.type === "attributes" && m.target.nodeType === 1 && (!skipped(m.target) || m.target.nodeName === "TEXTAREA")) {
          translateAttrs(m.target);
        }
      }
    });
    observer.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: ATTRS,
    });
  }

  function translateHead() {
    var title = lookup(norm(document.title));
    if (title) document.title = title;
    var d = document.querySelector('meta[name="description"]');
    if (d) { var dv = lookup(norm(d.content)); if (dv) d.content = dv; }
  }

  // ─── 언어 선택 창 ─────────────────────────────────
  function openPicker() {
    var old = document.getElementById("lang-picker");
    if (old) { old.remove(); return; }
    var wrap = document.createElement("div");
    wrap.id = "lang-picker";
    wrap.className = "lang-picker";
    wrap.setAttribute("data-no-i18n", "");
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    var sheet = document.createElement("div");
    sheet.className = "lang-sheet";
    var h = document.createElement("div");
    h.className = "lang-title";
    h.textContent = "🌐 Language";
    sheet.appendChild(h);
    LANGS.forEach(function (l) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "lang-opt" + (l.code === lang ? " active" : "");
      b.textContent = l.native;
      b.setAttribute("lang", l.html);
      b.addEventListener("click", function () { setLang(l.code); });
      sheet.appendChild(b);
    });
    wrap.appendChild(sheet);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) wrap.remove(); });
    document.body.appendChild(wrap);
  }

  function setLang(code) {
    try { localStorage.setItem(STORE_KEY, code); } catch (e) {}
    var u = new URL(location.href);
    u.searchParams.delete("lang");
    // 지도 화면이면: 한국어 → 카카오맵(/), 그 밖의 언어 → 구글 지도(/world.html)
    var onMap = /^\/(index\.html)?$/.test(u.pathname) || /^\/world(\.html)?$/.test(u.pathname);
    if (onMap) u.pathname = code === "ko" ? "/" : "/world";
    location.replace(u.toString());
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-lang-open]");
    if (b) { e.preventDefault(); openPicker(); }
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { var p = document.getElementById("lang-picker"); if (p) p.remove(); }
  });

  window.I18N = {
    lang: lang,
    langs: LANGS,
    isTwa: isTwa,
    open: openPicker,
    set: setLang,
    lookup: function (s) { return lookup(norm(s)); },
    missing: function () { return Array.from(missing); },
  };

  // ─── 시작 ─────────────────────────────────────────
  function markReady() { document.documentElement.classList.remove("i18n-wait"); }
  function showLangLabel() {
    var els = document.querySelectorAll("[data-lang-label]");
    for (var i = 0; i < els.length; i++) els[i].textContent = lang === "zh-Hans" || lang === "zh-Hant" ? "中" : lang.toUpperCase().slice(0, 2);
  }
  document.addEventListener("DOMContentLoaded", showLangLabel);

  if (lang === "ko") return;

  document.documentElement.classList.add("i18n-wait");
  var guard = setTimeout(markReady, 2500); // 사전이 늦게 오면 그냥 보여준다

  var xhr = new XMLHttpRequest();
  xhr.open("GET", "/l10n/" + lang + ".json?v=1", true);
  xhr.onload = function () {
    try {
      if (xhr.status === 200) {
        dict = JSON.parse(xhr.responseText);
        buildPatterns();
        var run = function () {
          translateHead();
          translateEl(document.body);
          startObserver();
          clearTimeout(guard);
          markReady();
        };
        if (document.body) run();
        else document.addEventListener("DOMContentLoaded", run);
        return;
      }
    } catch (e) {}
    markReady();
  };
  xhr.onerror = markReady;
  xhr.send();
})();
