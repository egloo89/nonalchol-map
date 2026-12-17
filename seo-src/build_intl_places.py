"""여러 나라 체인 매장(공식 매장 목록, 좌표 포함) → world-places-intl.js, world-cities.js 에 새 도시 추가.

입력: /home/claude/nam-data/intl-*.json
  {"chain": "BrewDog", "prefix": "bd", "kind": "bar", "note": "...", "source": "공식 근거 URL",
   "rows": [{"key": "...", "name": "...", "address": "...", "lat": 0, "lng": 0, "cc": "US", "url": "..."}]}
매장은 같은 나라 도시 중 반경 안에서 가장 가까운 곳에, 없으면 '<나라>-other' 묶음에 들어간다.
"""
import json, re, math, os, sys, glob
from collections import Counter
sys.path.insert(0, os.path.dirname(__file__))
from intl_cities import INTL_CITIES, COUNTRIES
from jp_prefs import JP_PREFS
from gb_cities import GB_IE_CITIES

DATA = "/home/claude/nam-data"
CITIES = INTL_CITIES + GB_IE_CITIES

def km(a, b, c, d):
    R = 6371; p = math.pi / 180
    x = math.sin((c - a) * p / 2) ** 2 + math.cos(a * p) * math.cos(c * p) * math.sin((d - b) * p / 2) ** 2
    return 2 * R * math.asin(math.sqrt(x))

def city_of(r):
    best, bd = None, 1e9
    for cid, cc, lat, lng, z, rad, n in CITIES:
        if cc != r["cc"] or rad == 0: continue
        d = km(r["lat"], r["lng"], lat, lng)
        if d <= rad and d < bd: best, bd = cid, d
    if best: return best
    if r["cc"] == "JP":  # 일본은 도도부현 단위 (가장 가까운 현 중심)
        return min(JP_PREFS, key=lambda p: km(r["lat"], r["lng"], p[6], p[7]))[0]
    if any(c[0] == r["cc"].lower() + "-other" for c in CITIES): return r["cc"].lower() + "-other"
    if r["cc"] in COUNTRIES: return r["cc"].lower() + "-other"
    raise SystemExit("도시 없음: %s %s" % (r["cc"], r["name"]))

chains, places = [], []
for f in sorted(glob.glob(os.path.join(DATA, "intl-*.json"))):
    d = json.load(open(f, encoding="utf-8"))
    ci = len(chains)
    chains.append([d["chain"], d["kind"], d["note"]])
    for r in d["rows"]:
        places.append([ci, d["prefix"] + "-" + r["key"], city_of(r), r["name"], r["address"],
                       round(r["lat"], 6), round(r["lng"], 6), r.get("url", "")])

js = ("// 여러 나라 체인 매장 (자동 생성: seo-src/build_intl_places.py — 직접 고치지 말 것)\n"
      "// 출처: 각 체인 공식 매장 목록(좌표 포함). 근거: 공식 메뉴·공식 발표의 논알콜 맥주\n"
      "(function () {\n"
      "  var C = " + json.dumps(chains, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "  var R = " + json.dumps(places, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "  window.WORLD_PLACES = (window.WORLD_PLACES || []).concat(R.map(function (r) {\n"
      "    var c = C[r[0]];\n"
      "    return { id: \"in-\" + r[1], city: r[2], name: r[3] + \" (\" + c[0] + \")\", address: r[4], lat: r[5], lng: r[6],\n"
      "      kind: c[1], allNA: false, note: c[2], url: r[7], chain: c[0] };\n"
      "  }));\n})();\n")
open("world-places-intl.js", "w", encoding="utf-8").write(js)

# 실제로 가게가 들어간 새 도시만 world-cities.js 에 추가 (빈 도시 버튼은 만들지 않음)
used = set(p[2] for p in places) | set(re.findall(r'"city":\s*"([^"]+)"', open("world-places.js", encoding="utf-8").read()))
src = open("world-cities.js", encoding="utf-8").read()
have = set(re.findall(r'id:\s*"([^"]+)"', src))
add = []
for cid, cc, lat, lng, z, rad, n in CITIES:
    if cid in have or not n or cid not in used: continue
    s = json.dumps({"id": cid, "cc": cc, "lat": lat, "lng": lng, "zoom": z, "tz": [], "n": n}, ensure_ascii=False)
    for k in ("id", "cc", "lat", "lng", "zoom", "tz", "n"):
        s = s.replace('"%s":' % k, k + ":", 1)
    add.append(" " + s + ",")
# 나라 단위 묶음 ('<나라>-other'): 그 나라에 도시 버튼이 따로 있으면 '(그 밖의 지역)'을 붙인다
SUF = [" (그 밖의 지역)", " (other areas)", "(その他)", "(其他地区)", "(其他地區)", " (otras zonas)", " (outras áreas)", " (autres)"]
city_cc = [c for c in re.findall(r'cc:\s*"([A-Z]+)"', src)] + [c[1] for c in CITIES if c[0] in used and c[6]]
for cc, (lat, lng, z, nm) in COUNTRIES.items():
    cid = cc.lower() + "-other"
    if cid in have or cid not in used: continue
    n = [x + SUF[i] for i, x in enumerate(nm)] if cc in city_cc and "(" not in nm[0] else nm
    s2 = json.dumps({"id": cid, "cc": cc, "lat": lat, "lng": lng, "zoom": z, "tz": [], "n": n}, ensure_ascii=False)
    for k in ("id", "cc", "lat", "lng", "zoom", "tz", "n"):
        s2 = s2.replace('"%s":' % k, k + ":", 1)
    add.append(" " + s2 + ",")
if add:
    i = src.rstrip().rfind("];")
    src = src[:i] + "\n".join(add) + "\n];\n"
    open("world-cities.js", "w", encoding="utf-8").write(src)
print(len(places), Counter(p[2] for p in places).most_common(40), "added cities", len(add))
