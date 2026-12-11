// =====================================================
// 가게 공유 카드: 인스타 스토리 크기(1080×1920) 이미지를 만들어 공유한다.
// - 휴대폰에서 파일 공유가 되면 공유 창으로, 안 되면 이미지를 내려받는다.
// - 가게 이름·주소는 화면이 아닌 캔버스에 글자로만 그린다(HTML로 넣지 않음).
// 사용: NAMShareCard.share({ name, address, tags: [...], url })
// =====================================================
(function () {
  "use strict";
  var T = typeof window.t === "function" ? window.t : function (s) { return s; };
  var W = 1080, H = 1920;
  var FONT = '"Pretendard","Noto Sans KR","Noto Sans JP","Noto Sans SC",system-ui,-apple-system,"Segoe UI",sans-serif';

  function wrap(ctx, text, maxW, maxLines) {
    var words = String(text || "").split(/(\s+)/);
    var lines = [], line = "";
    // 띄어쓰기 없는 언어(일본어·중국어)도 넘치면 글자 단위로 자른다
    function push(piece) {
      var test = line + piece;
      if (ctx.measureText(test).width <= maxW || !line) { line = test; return; }
      lines.push(line.trimEnd()); line = piece.trimStart();
    }
    words.forEach(function (w) {
      if (ctx.measureText(w).width > maxW) { Array.from(w).forEach(push); } else { push(w); }
    });
    if (line) lines.push(line.trimEnd());
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      while (last.length && ctx.measureText(last + "…").width > maxW) last = last.slice(0, -1);
      lines[maxLines - 1] = last + "…";
    }
    return lines;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function draw(place) {
    var c = document.createElement("canvas");
    c.width = W; c.height = H;
    var ctx = c.getContext("2d");
    var g = ctx.createLinearGradient(0, 0, W * 0.5, H);
    g.addColorStop(0, "#2563eb"); g.addColorStop(1, "#10b981");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 로고 + 앱 이름
    ctx.fillStyle = "#fff"; roundRect(ctx, 90, 150, 150, 150, 36); ctx.fill();
    ctx.fillStyle = "#2563eb"; ctx.font = "800 54px " + FONT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("NON", 165, 227);
    ctx.textAlign = "left"; ctx.fillStyle = "#fff"; ctx.font = "800 64px " + FONT;
    ctx.fillText(T("논알콜맵"), 280, 227);

    // 가운데 카드
    var cx = 90, cw = W - 180, pad = 70, inner = cw - pad * 2;
    ctx.font = "800 92px " + FONT;
    var nameLines = wrap(ctx, place.name, inner, 3);
    ctx.font = "500 44px " + FONT;
    var addrLines = place.address ? wrap(ctx, "📍 " + place.address, inner, 3) : [];
    // 태그는 줄을 넘기며 최대 2줄까지 놓는다
    ctx.font = "700 40px " + FONT;
    var rows = [[]], rx = 0;
    (place.tags || []).filter(Boolean).slice(0, 6).forEach(function (tg) {
      var tw = Math.min(ctx.measureText(tg).width, inner - 60) + 60;
      if (rx && rx + tw > inner) { if (rows.length >= 2) return; rows.push([]); rx = 0; }
      rows[rows.length - 1].push({ t: tg, w: tw }); rx += tw + 16;
    });
    if (!rows[0].length) rows = [];
    var ch = pad + 60 + 40 + nameLines.length * 112 + 30 + addrLines.length * 62 + (rows.length ? 40 + rows.length * 92 - 16 : 0) + pad;
    var cy = Math.max(420, (H - ch) / 2);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = 60; ctx.shadowOffsetY = 20;
    ctx.fillStyle = "#fff"; roundRect(ctx, cx, cy, cw, ch, 56); ctx.fill(); ctx.restore();

    var y = cy + pad;
    ctx.textBaseline = "top"; ctx.fillStyle = "#10b981"; ctx.font = "700 48px " + FONT;
    ctx.fillText(T("여기서 논알콜 마실 수 있어요 🍻"), cx + pad, y); y += 60 + 40;
    ctx.fillStyle = "#0f172a"; ctx.font = "800 92px " + FONT;
    nameLines.forEach(function (l) { ctx.fillText(l, cx + pad, y); y += 112; });
    y += 30; ctx.fillStyle = "#64748b"; ctx.font = "500 44px " + FONT;
    addrLines.forEach(function (l) { ctx.fillText(l, cx + pad, y); y += 62; });
    if (rows.length) {
      y += 40; ctx.font = "700 40px " + FONT;
      rows.forEach(function (row) {
        var x = cx + pad;
        row.forEach(function (c) {
          ctx.fillStyle = "#ecfdf5"; roundRect(ctx, x, y, c.w, 76, 38); ctx.fill();
          ctx.fillStyle = "#047857"; ctx.fillText(c.t, x + 30, y + 16, inner - 60);
          x += c.w + 16;
        });
        y += 92;
      });
    }

    // 아래 안내
    ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "700 52px " + FONT;
    ctx.fillText(T("논알콜맵에서 찾았어요"), W / 2, H - 300);
    ctx.font = "500 42px " + FONT; ctx.fillStyle = "rgba(255,255,255,.85)";
    ctx.fillText("nonalchol-map.vercel.app", W / 2, H - 220);
    return c;
  }

  function toBlob(canvas) {
    return new Promise(function (res, rej) { canvas.toBlob(function (b) { b ? res(b) : rej(new Error("blob")); }, "image/png"); });
  }

  function toast(msg) {
    if (typeof window.showToast === "function") window.showToast(msg, "success");
    else if (typeof window.NAMToast === "function") window.NAMToast(msg);
  }

  async function share(place) {
    try {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      var blob = await toBlob(draw(place));
      var file = new File([blob], "nonalcohol-map-story.png", { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ files: [file], title: T("{0} · 논알콜맵", place.name), text: place.url || "" }); }
        catch (e) { if (!e || e.name !== "AbortError") throw e; }
        return;
      }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
      toast(T("이미지를 저장했어요. 인스타 스토리에 올려 보세요!"));
    } catch (e) {
      toast(T("이미지를 만들지 못했어요"));
    }
  }

  window.NAMShareCard = { share: share, draw: draw };
})();
