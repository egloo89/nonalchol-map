#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
검색로봇(AdsBot-Google 등 JavaScript를 실행하지 않는 크롤러)과 JS를 끈 방문자에게도
가게 정보가 보이도록, JS가 그리는 목록의 '정적 대체본'을 HTML 표식 사이에 채운다.

표식(세 HTML 파일에 이미 있음):
  <!-- STATIC_LIST_START --> ... <!-- STATIC_LIST_END -->

  index.html : 한국 논알콜 가게 목록      (curated-places.js)
  world.html : 해외 도시별 논알콜 가게 목록 (world-places*.js, world-cities.js)
  shop.html  : 논알콜 구입 상품 목록       (shop.html 안의 SHOP 배열)

페이지가 열리면 app.js / world.js / shop.html 의 스크립트가 이 내용을 같은 모양의
목록으로 곧바로 바꿔 그린다(innerHTML 교체). 따라서 화면 동작은 그대로다.
자료가 바뀌면 다시 실행: python3 seo-src/build_static_lists.py
"""
import html
import json
import os
import re

import quickjs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START = "<!-- STATIC_LIST_START"
END = "<!-- STATIC_LIST_END -->"

esc = lambda s: html.escape(str(s), quote=True)

KIND_KO = {"bar": "바·펍", "shop": "바틀숍·판매점", "cafe": "카페", "restaurant": "식당"}


def read(name):
    with open(os.path.join(ROOT, name), encoding="utf-8") as f:
        return f.read()


def write(name, text):
    with open(os.path.join(ROOT, name), "w", encoding="utf-8") as f:
        f.write(text)


def js_json(code, expr):
    """quickjs로 JS 데이터를 읽어 JSON 문자열로 돌려준다."""
    ctx = quickjs.Context()
    ctx.eval("var window = {};")
    ctx.eval(code)
    return json.loads(ctx.eval("JSON.stringify(" + expr + ")"))


def clean_desc(s):
    if not s:
        return ""
    s = re.sub(r"[\(（][^)）]*(확인|출처|soberwave|블로그|공식|네이버)[^)）]*[\)）]", "", s, flags=re.I)
    return re.sub(r"\s{2,}", " ", s).strip()


def fill(html_text, block):
    """STATIC_LIST_START 주석과 STATIC_LIST_END 사이를 block으로 바꾼다."""
    a = html_text.index(START)
    a_end = html_text.index("-->", a) + 3
    b = html_text.index(END)
    return html_text[:a_end] + "\n" + block + "\n      " + html_text[b:]


# ────────────────────────────────────────────────────────────
# 1) index.html — 한국 논알콜 가게
# ────────────────────────────────────────────────────────────
REGION_ORDER = ["서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
                "강원", "충북", "충남", "전북", "전남", "광주", "전남·광주", "경북", "경남", "제주"]
# 주소 첫 단어가 행정구역 정식 명칭인 경우를 묶음 이름으로 맞춘다
REGION_ALIAS = {"제주특별자치도": "제주", "강원특별자치도": "강원", "전북특별자치도": "전북",
                "전남광주통합특별시": "전남·광주", "충청북도": "충북", "충청남도": "충남",
                "전라북도": "전북", "전라남도": "전남", "경상북도": "경북", "경상남도": "경남"}


def build_index():
    cp = js_json(read("curated-places.js") + "\n;globalThis.CP = CURATED_PLACES;", "CP")
    regions = {}
    for p in cp:
        reg = (p.get("address") or "").split()[0] if (p.get("address") or "").split() else "기타"
        reg = REGION_ALIAS.get(reg, reg)
        if reg not in REGION_ORDER:
            reg = "기타"
        regions.setdefault(reg, []).append(p)

    def reg_key(r):
        return (REGION_ORDER.index(r) if r in REGION_ORDER else 99, -len(regions[r]))

    out = [
        '<div class="list-head">한국 논알콜 가게 <b>%d곳</b><span class="lh-sub">'
        '논알콜 맥주·칵테일·와인을 파는 가게를 공식 메뉴·기사·매장 정보와 이용자 제보로 정리했습니다. '
        '지도(JavaScript)를 켜면 가까운 순서로 보고, 가게를 눌러 위치를 확인할 수 있습니다.</span></div>' % len(cp)
    ]
    for reg in sorted(regions, key=reg_key):
        ps = sorted(regions[reg], key=lambda p: p.get("name", ""))
        out.append('<div class="list-head"><b>%s</b> 논알콜 가게 %d곳</div>' % (esc(reg), len(ps)))
        for p in ps:
            brands = "".join('<span class="brand-tag">%s</span>' % esc(b) for b in (p.get("brands") or []))
            desc = clean_desc(p.get("description"))
            out.append(
                '<div class="place-card">'
                '<div class="name">%s</div>'
                '<div class="address">📍 %s</div>'
                '<div class="brands">%s</div>'
                '%s'
                '</div>' % (
                    esc(p.get("name", "")),
                    esc(p.get("address", "")),
                    brands,
                    ('<div class="meta">%s</div>' % esc(desc[:120])) if desc else "",
                )
            )
    return "\n      ".join(out)


# ────────────────────────────────────────────────────────────
# 2) world.html — 해외 도시별 논알콜 가게
# ────────────────────────────────────────────────────────────
def build_world():
    ctx = quickjs.Context()
    ctx.eval("var window = {};")
    for f in ["world-places.js", "world-places-jp.js", "world-places-gb.js", "world-places-intl.js"]:
        ctx.eval(read(f))
    places = json.loads(ctx.eval("JSON.stringify(window.WORLD_PLACES)"))
    ctx.eval(read("world-cities.js"))
    cities = json.loads(ctx.eval("JSON.stringify(window.WORLD_CITIES)"))
    name_of = {c["id"]: (c.get("n") or [c["id"]])[0] for c in cities}

    by_city = {}
    for p in places:
        by_city.setdefault(p.get("city") or "", []).append(p)

    top = sorted(by_city.items(), key=lambda kv: (-len(kv[1]), kv[0]))[:20]
    out = [
        '<div class="list-head" style="padding:10px 14px 6px">해외 논알콜 가게 <b>%s곳</b> · %d개 도시'
        '<span class="lh-sub">아래는 가게가 많은 도시의 대표 목록입니다. 지도(JavaScript)를 켜면 도시를 골라 '
        '전체 가게를 지도에서 볼 수 있어요.</span></div>' % (format(len(places), ","), len(by_city))
    ]
    for cid, ps in top:
        cname = name_of.get(cid, cid)
        ps = sorted(ps, key=lambda p: (not p.get("allNA"), p.get("name", "")))[:12]
        out.append(
            '<h3 style="margin:14px 14px 4px;font-size:15px">%s <small style="color:#64748b;font-weight:600">%s곳</small> · '
            '<a style="font-size:12px;color:#2563eb" href="/world?lang=ko&amp;city=%s">지도에서 보기</a></h3>' % (
                esc(cname), format(len(by_city[cid]), ","), esc(cid)))
        for p in ps:
            tag = ('<span class="w-tag all">전부 논알콜</span>' if p.get("allNA")
                   else '<span class="w-tag">논알콜 메뉴 있음</span>')
            note = p.get("note") or ""
            out.append(
                '<a class="w-item" style="text-decoration:none;color:inherit" href="/world?lang=ko&amp;city=%s&amp;place=%s">'
                '<div class="n">%s</div>'
                '%s'
                '<div class="s">%s%s · %s</div>'
                '</a>' % (
                    esc(cid), esc(p.get("id", "")), esc(p.get("name", "")),
                    ('<div class="s">%s</div>' % esc(note)) if note else "",
                    tag, esc(p.get("address", "")), esc(KIND_KO.get(p.get("kind"), "바·펍")),
                )
            )
    out.append(
        '<p style="padding:12px 14px;font-size:12.5px;color:#64748b">도시별 전체 목록은 '
        '<a href="/ko/seoul/" style="color:#2563eb">서울</a> · <a href="/ko/nyc/" style="color:#2563eb">뉴욕</a> · '
        '<a href="/ko/la/" style="color:#2563eb">LA</a> · <a href="/ko/london/" style="color:#2563eb">런던</a> · '
        '<a href="/ko/sydney/" style="color:#2563eb">시드니</a> · <a href="/ko/toronto/" style="color:#2563eb">토론토</a> · '
        '<a href="/ko/tokyo/" style="color:#2563eb">도쿄</a> 페이지에서도 볼 수 있어요.</p>')
    return "\n      ".join(out)


# ────────────────────────────────────────────────────────────
# 3) shop.html — 논알콜 구입 상품 목록
# ────────────────────────────────────────────────────────────
def extract_js_array(src, decl):
    """src에서 `const SHOP = [` 로 시작하는 배열 리터럴 문자열을 잘라낸다."""
    i = src.index(decl) + len(decl)
    while src[i] in " \n\r\t":
        i += 1
    assert src[i] == "[", src[i:i + 20]
    depth = 0
    j = i
    quote = None
    while j < len(src):
        ch = src[j]
        if quote:
            if ch == "\\":
                j += 2
                continue
            if ch == quote:
                quote = None
        elif ch in "\"'`":
            quote = ch
        elif ch == "[":
            depth += 1
        elif ch == "]":
            depth -= 1
            if depth == 0:
                return src[i:j + 1]
        j += 1
    raise ValueError("SHOP 배열을 찾지 못했습니다")


def build_shop():
    src = read("shop.html")
    arr = extract_js_array(src, "const SHOP =")
    shop = js_json("globalThis.SHOP = " + arr + ";", "SHOP")
    n = 0
    out = []
    for cat in shop:
        cards = []
        for p in cat.get("items", []):
            n += 1
            if p.get("img"):
                thumb = '<img src="%s" alt="" loading="lazy" decoding="async" />' % esc(p["img"])
            else:
                thumb = '<span class="ph">%s</span>' % esc(cat.get("emoji", "🥤"))
            price = '<div class="price">%s</div>' % esc(p["price"]) if p.get("price") else ""
            label = "%d번. %s%s. 쿠팡에서 구매하기" % (n, p.get("name", ""), (", " + p["price"]) if p.get("price") else "")
            cards.append(
                '<a class="product%s" href="%s" target="_blank" rel="noopener sponsored" aria-label="%s">'
                '<span class="num">%d</span>'
                '<div class="thumb">%s</div>'
                '<div class="body"><div class="name">%s</div>%s<div class="buy">구매하기 →</div></div>'
                '</a>' % (" has-img" if p.get("img") else "", esc(p.get("url", "")), esc(label), n, thumb,
                          esc(p.get("name", "")), price))
        grad = cat.get("grad")
        style = ("background: linear-gradient(135deg, %s 0%%, %s 100%%);" % (grad[0], grad[1])) if grad else ""
        out.append(
            '<section class="cat">'
            '<div class="cat-title" style="%s"><span class="emoji">%s</span><span>%s</span>'
            '<span class="count">%d개</span></div>'
            '<div class="grid">%s</div></section>' % (
                esc(style), esc(cat.get("emoji", "")), esc(cat.get("title", "")), len(cat.get("items", [])),
                "".join(cards)))
    return "\n      ".join(out)


def main():
    for fname, block in (("index.html", build_index()), ("world.html", build_world()), ("shop.html", build_shop())):
        text = read(fname)
        new = fill(text, block)
        write(fname, new)
        print("%s: static %d bytes" % (fname, len(block)))


if __name__ == "__main__":
    main()
