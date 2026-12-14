"""영국·아일랜드 체인 매장(공식 매장 목록, 좌표 포함) → world-places-gb.js, world-cities.js 에 도시 추가.
근거: Wetherspoon 공식 사이트 'low-alcohol and alcohol-free' 메뉴(Heineken 0.0, Guinness 0.0, Corona Cero,
Stella Artois Alcohol Free, BrewDog Punk AF 등)를 전 펍에서 판매.
"""
import json, re, math, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gb_cities import GB_IE_CITIES

DATA = "/home/claude/nam-data"
NOTE = "Alcohol-free beers on the menu: Heineken 0.0, Guinness 0.0, Corona Cero, Stella Artois AF, BrewDog Punk AF (official Wetherspoon menu)"

def km(a, b, c, d):
    R = 6371; p = math.pi / 180
    x = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 2 * R * math.asin(math.sqrt(x))

def is_ie(r):
    if re.search(r"\bBT\d", r["addr"]): return False
    return r["lng"] < -5.9 and 51.3 < r["lat"] < 55.5

def city_of(r):
    cc = "IE" if is_ie(r) else "GB"
    best, bd = None, 1e9
    for cid, ccc, lat, lng, z, rad, n in GB_IE_CITIES:
        if ccc != cc or rad == 0: continue
        dd = km(r["lat"], r["lng"], lat, lng)
        if dd <= rad and dd < bd: best, bd = cid, dd
    return best or ("ie-other" if cc == "IE" else "gb-other")

rows = json.load(open(os.path.join(DATA, "nam-gb-wetherspoon.json"), encoding="utf-8"))
out = []
for r in rows:
    slug = r["url"].rstrip("/").split("/")[-1]
    out.append([slug, city_of(r), r["name"], r["addr"], round(r["lat"], 6), round(r["lng"], 6)])

js = ("// 영국·아일랜드 체인 매장 (자동 생성: seo-src/build_gb_places.py — 직접 고치지 말 것)\n"
      "// 출처: Wetherspoon 공식 펍 목록(좌표 포함). 근거: 공식 메뉴의 알코올 프리 맥주\n"
      "(function () {\n"
      "  var NOTE = " + json.dumps(NOTE) + ";\n"
      "  var R = " + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "  window.WORLD_PLACES = (window.WORLD_PLACES || []).concat(R.map(function (r) {\n"
      "    return { id: \"gb-ws-\" + r[0], city: r[1], name: r[2] + \" (Wetherspoon)\", address: r[3], lat: r[4], lng: r[5],\n"
      "      kind: \"bar\", allNA: false, note: NOTE, url: \"https://www.jdwetherspoon.com/pubs/\" + r[0] + \"/\", chain: \"Wetherspoon\" };\n"
      "  }));\n})();\n")
open("world-places-gb.js", "w", encoding="utf-8").write(js)

# world-cities.js 에 없는 도시만 추가 (런던 등 기존 도시는 그대로)
src = open("world-cities.js", encoding="utf-8").read()
have = set(re.findall(r'id:\s*"([^"]+)"', src))
add = []
for cid, cc, lat, lng, z, rad, n in GB_IE_CITIES:
    if cid in have or not n: continue
    add.append(" " + json.dumps({"id": cid, "cc": cc, "lat": lat, "lng": lng, "zoom": z, "tz": [], "n": n}, ensure_ascii=False)
               .replace('"id":', 'id:').replace('"cc":', 'cc:').replace('"lat":', 'lat:').replace('"lng":', 'lng:')
               .replace('"zoom":', 'zoom:').replace('"tz":', 'tz:').replace('"n":', 'n:') + ",")
if add:
    i = src.rstrip().rfind("];")
    src = src[:i] + "\n".join(add) + "\n];\n"
    open("world-cities.js", "w", encoding="utf-8").write(src)
from collections import Counter
print(len(out), Counter(o[1] for o in out).most_common(20), "added cities", len(add))
