"""일본 체인 매장 데이터(공식 매장 페이지에서 수집) → world-places-jp.js, world-cities.js 의 일본 현 목록.
근거: 각 체인 공식 메뉴에 논알콜 맥주가 있다.
  - 鳥貴族: 공식 메뉴(ぐるなび 매장 메뉴 동일) 'オールフリー(ノンアルコール)'
  - 串カツ田中: kushi-tanaka.com/menu/items/menu_drink 'オールフリー ... ノンアルコールビールテイスト飲料'
  - 餃子の王将: 매장 메뉴(ぐるなび 공식 매장 페이지) 'ドライゼロ【ノンアルコール】'. 매장 목록: map.ohsho.co.jp
"""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from jp_prefs import JP_PREFS, PREF_TO_ID, city_entries

DATA = "/home/claude/nam-data"
# 이자카야 체인(鳥貴族·串カツ田中)은 이자카야, 나머지는 식당
KIND = {"tk": "izakaya", "kt": "izakaya"}
CHAINS = [
    ("tk", "nam-jp-torikizoku.json", "鳥貴族", "https://map.torikizoku.co.jp/detail/{id}/",
     "Non-alc beer: Suntory All-Free · ノンアルビール「オールフリー」(公式メニュー)"),
    ("kt", "nam-jp-kushitanaka.json", "串カツ田中", "https://restaurant.kushi-tanaka.com/detail/{id}/",
     "Non-alc beer: Suntory All-Free · ノンアルビール「オールフリー」(公式メニュー)"),
    ("oh", "nam-jp-ohsho.json", "餃子の王将", "https://map.ohsho.co.jp/b/ohsho/info/{id}/",
     "Non-alc beer: Asahi Dry Zero · ノンアルビール「ドライゼロ」(メニュー、一部店舗除く)"),
]

def clean_name(n, brand):
    n = re.sub(r"[｜|].*$", "", n).strip()
    if not n.startswith(brand):
        n = brand + " " + n
    return n

out, skipped = [], 0
for key, fn, brand, url, note in CHAINS:
    rows = json.load(open(os.path.join(DATA, fn), encoding="utf-8"))
    seen = set()
    for r in rows:
        pref = r.get("pref") or (re.match(r"^(東京都|北海道|京都府|大阪府|.{2,3}県)", r["addr"]) or [None])[0]
        pid = PREF_TO_ID.get(pref)
        lat, lng = float(r["lat"]), float(r["lng"])
        if not pid or not (24 < lat < 46 and 122 < lng < 146) or r["id"] in seen:
            skipped += 1; continue
        seen.add(r["id"])
        out.append({"id": f"jp-{key}-{r['id']}", "city": pid, "name": clean_name(r["name"], brand),
                    "address": r["addr"], "lat": round(lat, 6), "lng": round(lng, 6),
                    "kind": KIND.get(key, "restaurant"), "allNA": False, "note": note, "url": url.format(id=r["id"]),
                    "chain": brand})

hdr = ("// 일본 체인 매장 (자동 생성: seo-src/build_jp_places.py — 직접 고치지 말 것)\n"
       "// 출처: 각 체인 공식 매장 페이지(좌표 포함). 근거: 공식 메뉴의 논알콜 맥주(オールフリー)\n")
chains = {k: {"brand": b, "url": u, "note": n, "kind": KIND.get(k, "restaurant")} for k, _, b, u, n in CHAINS}
rows = [[o["id"].split("-")[2], o["city"], o["name"][len(o["chain"])+1:], o["address"], o["lat"], o["lng"], o["id"].split("-")[1]] for o in out]
js = hdr + ("(function () {\n  var C = " + json.dumps(chains, ensure_ascii=False) + ";\n"
  "  var R = " + json.dumps(rows, ensure_ascii=False, separators=(",", ":")) + ";\n"
  "  window.WORLD_PLACES = (window.WORLD_PLACES || []).concat(R.map(function (r) {\n"
  "    var c = C[r[6]];\n"
  "    return { id: \"jp-\" + r[6] + \"-\" + r[0], city: r[1], name: c.brand + \" \" + r[2], address: r[3], lat: r[4], lng: r[5],\n"
  "      kind: c.kind || \"restaurant\", allNA: false, note: c.note, url: c.url.replace(\"{id}\", r[0]), chain: c.brand };\n"
  "  }));\n})();\n")
open("world-places-jp.js", "w", encoding="utf-8").write(js)
print("places", len(out), "skipped", skipped, "bytes", len(js.encode()))

# world-cities.js: 기존(일본 외) + 일본 47현
src = open("world-cities.js", encoding="utf-8").read()
head, body = src.split("window.WORLD_CITIES = [", 1)
lines = [l for l in body.split("\n") if l.strip().startswith("{") and '"JP"' not in l]
def line(c):
    return " " + json.dumps(c, ensure_ascii=False).replace('"id":', 'id:').replace('"cc":', 'cc:').replace('"lat":', 'lat:').replace('"lng":', 'lng:').replace('"zoom":', 'zoom:').replace('"tz":', 'tz:').replace('"n":', 'n:') + ","
new = head + "window.WORLD_CITIES = [\n" + "\n".join(lines) + "\n" + "\n".join(line(c) for c in city_entries()) + "\n];\n"
open("world-cities.js", "w", encoding="utf-8").write(new)
