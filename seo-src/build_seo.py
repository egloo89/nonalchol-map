# -*- coding: utf-8 -*-
"""
언어별·도시별 검색용 페이지(정적 HTML) 생성기 — SEO·GEO(AI 검색)·AEO(답변형 검색) 대응.
- 결과: /{lang}/index.html (허브), /{lang}/{city}/index.html (도시), sitemap.xml, llms.txt
- 검색로봇·AI 로봇은 자바스크립트를 실행하지 않을 수 있으므로, 번역된 글이 HTML 에 그대로 들어간다.
- 데이터: world-places.js, curated-places.js (서울)  → node 로 뽑아 /tmp/places.json 을 만든 뒤 실행.
  사용: python3 seo-src/build_seo.py
- 이 폴더(seo-src)는 scripts/cf-build.sh 제외 목록이라 사이트에 올라가지 않는다.
"""
import json, os, html, subprocess, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://nonalcoholmap.com"
UPDATED = "2026-12"

# ── 데이터 읽기 ───────────────────────────────────
JS = r'''
const fs=require("fs"),vm=require("vm");const c={window:{}};vm.createContext(c);
vm.runInContext(fs.readFileSync("world-places.js","utf8"),c);
vm.runInContext(fs.readFileSync("curated-places.js","utf8")+";this.CP=CURATED_PLACES;",c);
process.stdout.write(JSON.stringify({world:c.window.WORLD_PLACES,kr:c.CP}));
'''
try:
    data = json.loads(subprocess.check_output(["node", "-e", JS], cwd=ROOT))
except Exception:
    # node 가 없는 환경: quickjs 로 같은 데이터를 읽는다
    import quickjs
    _ctx = quickjs.Context()
    _ctx.eval("var window = {};")
    _ctx.eval(open(os.path.join(ROOT, "world-places.js"), encoding="utf-8").read())
    _ctx.eval(open(os.path.join(ROOT, "curated-places.js"), encoding="utf-8").read() + "\n;globalThis.CP = CURATED_PLACES;")
    data = json.loads(_ctx.eval("JSON.stringify({world: window.WORLD_PLACES, kr: CP})"))
PLACES = {}
for p in data["world"]:
    PLACES.setdefault(p["city"], []).append({
        "id": p["id"], "name": p["name"], "address": p["address"], "lat": p["lat"], "lng": p["lng"],
        "kind": p["kind"], "allNA": bool(p.get("allNA")), "note": p.get("note", ""), "url": p.get("url", ""),
        "placeId": p.get("placeId", "")})
for p in data["kr"]:
    if not p["address"].startswith("서울"):  # '서울대학로'(경기 시흥) 같은 주소가 섞이지 않게
        continue
    PLACES.setdefault("seoul", []).append({
        "id": p["id"], "name": p["name"], "address": p["address"], "lat": p["lat"], "lng": p["lng"],
        "kind": p.get("venueType") or "bar", "allNA": False, "note": "", "url": "", "placeId": ""})
# 전문점(전부 논알콜) 먼저, 그다음 이름순
for k in PLACES:
    PLACES[k].sort(key=lambda p: (not p["allNA"], p["name"].lower()))

CITY_IDS = ["seoul", "nyc", "la", "london", "sydney", "toronto", "tokyo"]
CITY_NAMES = {
    "ko": ["서울", "뉴욕", "LA", "런던", "시드니", "토론토", "도쿄"],
    "en": ["Seoul", "New York", "Los Angeles", "London", "Sydney", "Toronto", "Tokyo"],
    "ja": ["ソウル", "ニューヨーク", "ロサンゼルス", "ロンドン", "シドニー", "トロント", "東京"],
    "zh-Hans": ["首尔", "纽约", "洛杉矶", "伦敦", "悉尼", "多伦多", "东京"],
    "zh-Hant": ["首爾", "紐約", "洛杉磯", "倫敦", "雪梨", "多倫多", "東京"],
    "es": ["Seúl", "Nueva York", "Los Ángeles", "Londres", "Sídney", "Toronto", "Tokio"],
    "pt": ["Seul", "Nova York", "Los Angeles", "Londres", "Sydney", "Toronto", "Tóquio"],
    "fr": ["Séoul", "New York", "Los Angeles", "Londres", "Sydney", "Toronto", "Tokyo"],
}

# 언어별 문구. {city} {n} {a} {date} {top} {alist} {total}
L = {
 "en": dict(path="en", hreflang="en", og="en_US", site="NonAlcohol Map", date="December 2026",
  hub_title="NonAlcohol Map – alcohol-free bars & bottle shops worldwide",
  hub_h1="Find alcohol-free bars & bottle shops near you",
  hub_desc="Free map of bars, cafés and bottle shops serving alcohol-free beer, wine and cocktails in Seoul, New York, LA, London, Sydney, Toronto and Tokyo.",
  hub_intro="Cutting back on alcohol shouldn't mean staying home. NonAlcohol Map shows where you can order alcohol-free beer, wine and cocktails — free, no sign-up.",
  cities_h2="Cities", list_h2="Places in {city}", other_cities="Other cities", faq_h2="Frequently asked questions",
  open_map="Open the map", see_map="View on map", website="Website", all_na="100% alcohol-free", has_na="Alcohol-free menu",
  kinds=dict(bar="Bar", shop="Bottle shop", cafe="Café", restaurant="Restaurant"),
  count="{n} places", updated="Updated {date}",
  city_title="Alcohol-free bars & bottle shops in {city} ({n} places) | NonAlcohol Map",
  city_h1="Alcohol-free bars & bottle shops in {city}",
  city_desc="{n} places in {city} where you can drink alcohol-free beer, wine or cocktails. Updated {date}.",
  city_intro="Want a night out in {city} without the alcohol? These {n} places serve alcohol-free beer, wine or cocktails{asent}. Every place was featured by the press or an official source as serving alcohol-free drinks ({date}).",
  q1="Where can I drink alcohol-free in {city}?", a1="Try {top}. NonAlcohol Map lists {n} places in {city} with alcohol-free drinks.",
  q2="Are there fully alcohol-free bars in {city}?", a2y="Yes. {a} places in {city} serve only alcohol-free drinks: {alist}.", a2n="Most places listed in {city} have a separate alcohol-free menu alongside regular drinks.",
  q3="How are these places checked?", a3="Each place was introduced by the press or an official source as serving alcohol-free drinks, and closed places are removed. Last checked {date}.",
  q4="Can I suggest a place?", a4="Yes. Tap “Report a place” on the map. Every report is checked before it is added.",
  hq1="What is NonAlcohol Map?", ha1="A free map of bars, cafés and bottle shops that serve alcohol-free drinks, with {total} verified places in 7 cities. No sign-up needed.",
  hq2="Is NonAlcohol Map free?", ha2="Yes. The map is free with small ads. In the Android app you can remove ads for life with a one-time purchase.",
  hq3="Which cities are covered?", ha3="Seoul, New York, Los Angeles, London, Sydney, Toronto and Tokyo, with more places added from user reports.",
  report="Know a place? Report it on the map."),
 "ja": dict(path="ja", hreflang="ja", og="ja_JP", site="ノンアルマップ", date="2026年12月",
  hub_title="ノンアルマップ – 世界のノンアルバー・ボトルショップ地図",
  hub_h1="近くのノンアルバー・ボトルショップを探そう",
  hub_desc="ソウル、ニューヨーク、LA、ロンドン、シドニー、トロント、東京で、ノンアルビール・ワイン・カクテルが飲めるお店を無料の地図で。",
  hub_intro="お酒を控えても、夜の外出はあきらめなくていい。ノンアルマップは、ノンアルビール・ワイン・カクテルが頼めるお店がすぐ分かる無料の地図です。会員登録は不要です。",
  cities_h2="都市", list_h2="{city}のお店", other_cities="ほかの都市", faq_h2="よくある質問",
  open_map="地図を開く", see_map="地図で見る", website="公式サイト", all_na="すべてノンアル", has_na="ノンアルメニューあり",
  kinds=dict(bar="バー", shop="ボトルショップ", cafe="カフェ", restaurant="レストラン"),
  count="{n}件", updated="{date}更新",
  city_title="{city}のノンアルバー・ボトルショップ（{n}件）| ノンアルマップ",
  city_h1="{city}でノンアルが飲めるお店",
  city_desc="{city}でノンアルビール・ワイン・カクテルが飲めるお店{n}件。{date}更新。",
  city_intro="{city}でお酒なしの夜を楽しみたい方へ。ノンアルビール・ワイン・カクテルが飲める{n}件を集めました。{asent}どのお店も記事や公式情報でノンアルメニューが紹介されています（{date}）。",
  q1="{city}でノンアルが飲めるお店は？", a1="{top}などがおすすめです。ノンアルマップには{city}のお店が{n}件あります。",
  q2="{city}にすべてノンアルのバーはありますか？", a2y="はい。{city}には{a}件あります：{alist}。", a2n="{city}のお店の多くは、通常メニューとは別にノンアルメニューがあります。",
  q3="お店はどうやって確認していますか？", a3="記事や公式情報でノンアルメニューが紹介されたお店を載せ、閉店したお店は外しています。最終確認：{date}。",
  q4="お店を教えることはできますか？", a4="はい。地図の「ノンアルのお店を報告する」から送れます。確認してから地図に載せます。",
  hq1="ノンアルマップとは？", ha1="ノンアルドリンクが飲めるバー・カフェ・ボトルショップの無料地図です。7都市、確認済みのお店{total}件。会員登録は不要です。",
  hq2="無料で使えますか？", ha2="はい。小さな広告付きで無料です。Androidアプリでは一度の購入で広告をずっと消せます。",
  hq3="どの都市がありますか？", ha3="ソウル、ニューヨーク、ロサンゼルス、ロンドン、シドニー、トロント、東京です。報告をもとにお店を増やしています。",
  report="知っているお店はありますか？地図から報告できます。"),
 "zh-Hans": dict(path="zh-hans", hreflang="zh-Hans", og="zh_CN", site="无醇地图", date="2026年12月",
  hub_title="无醇地图 – 全球无醇酒吧·瓶装店地图",
  hub_h1="查找附近的无醇酒吧和瓶装店",
  hub_desc="免费地图：首尔、纽约、洛杉矶、伦敦、悉尼、多伦多、东京可以喝到无醇啤酒、葡萄酒、鸡尾酒的酒吧、咖啡馆和瓶装店。",
  hub_intro="少喝酒，不等于只能待在家。无醇地图告诉你哪里能点到无醇啤酒、葡萄酒和鸡尾酒——免费，无需注册。",
  cities_h2="城市", list_h2="{city}的店铺", other_cities="其他城市", faq_h2="常见问题",
  open_map="打开地图", see_map="在地图中查看", website="官方网站", all_na="全部无醇", has_na="有无醇菜单",
  kinds=dict(bar="酒吧", shop="瓶装店", cafe="咖啡馆", restaurant="餐厅"),
  count="{n}家", updated="{date}更新",
  city_title="{city}无醇酒吧·瓶装店（{n}家）| 无醇地图",
  city_h1="{city}可以喝无醇饮品的店",
  city_desc="{city}可以喝到无醇啤酒、葡萄酒、鸡尾酒的店铺{n}家，{date}更新。",
  city_intro="想在{city}度过一个不喝酒的夜晚？这里整理了{n}家提供无醇啤酒、葡萄酒或鸡尾酒的店{asent}。每家店都经媒体或官方信息介绍提供无醇饮品（{date}）。",
  q1="{city}哪里可以喝无醇饮品？", a1="推荐{top}等。无醇地图收录了{city}的{n}家店。",
  q2="{city}有全部无醇的酒吧吗？", a2y="有。{city}有{a}家只提供无醇饮品：{alist}。", a2n="{city}的大多数店在普通菜单外另有无醇菜单。",
  q3="店铺是如何确认的？", a3="只收录经媒体或官方信息介绍提供无醇饮品的店，已停业的店会移除。最近确认：{date}。",
  q4="可以推荐店铺吗？", a4="可以。在地图上点“推荐无醇店铺”提交，我们确认后会加到地图上。",
  hq1="无醇地图是什么？", ha1="一张免费地图，收录提供无醇饮品的酒吧、咖啡馆和瓶装店，7个城市共{total}家已确认的店。无需注册。",
  hq2="免费吗？", ha2="免费，带少量广告。在安卓应用中一次购买即可永久去除广告。",
  hq3="覆盖哪些城市？", ha3="首尔、纽约、洛杉矶、伦敦、悉尼、多伦多和东京，并根据用户推荐不断增加。",
  report="知道好店？可以在地图上推荐。"),
 "zh-Hant": dict(path="zh-hant", hreflang="zh-Hant", og="zh_TW", site="無酒精地圖", date="2026年12月",
  hub_title="無酒精地圖 – 全球無酒精酒吧·瓶裝店地圖",
  hub_h1="尋找附近的無酒精酒吧和瓶裝店",
  hub_desc="免費地圖：首爾、紐約、洛杉磯、倫敦、雪梨、多倫多、東京可以喝到無酒精啤酒、葡萄酒、調酒的酒吧、咖啡館和瓶裝店。",
  hub_intro="少喝酒，不代表只能待在家。無酒精地圖告訴你哪裡點得到無酒精啤酒、葡萄酒和調酒——免費，不用註冊。",
  cities_h2="城市", list_h2="{city}的店家", other_cities="其他城市", faq_h2="常見問題",
  open_map="開啟地圖", see_map="在地圖中查看", website="官方網站", all_na="全部無酒精", has_na="有無酒精菜單",
  kinds=dict(bar="酒吧", shop="瓶裝店", cafe="咖啡館", restaurant="餐廳"),
  count="{n}家", updated="{date}更新",
  city_title="{city}無酒精酒吧·瓶裝店（{n}家）| 無酒精地圖",
  city_h1="{city}可以喝無酒精飲品的店",
  city_desc="{city}可以喝到無酒精啤酒、葡萄酒、調酒的店家{n}家，{date}更新。",
  city_intro="想在{city}度過不喝酒的夜晚？這裡整理了{n}家提供無酒精啤酒、葡萄酒或調酒的店{asent}。每家店都經媒體或官方資訊介紹提供無酒精飲品（{date}）。",
  q1="{city}哪裡可以喝無酒精飲品？", a1="推薦{top}等。無酒精地圖收錄了{city}的{n}家店。",
  q2="{city}有全部無酒精的酒吧嗎？", a2y="有。{city}有{a}家只提供無酒精飲品：{alist}。", a2n="{city}的大多數店在一般菜單外另有無酒精菜單。",
  q3="店家是怎麼確認的？", a3="只收錄經媒體或官方資訊介紹提供無酒精飲品的店，已歇業的店會移除。最近確認：{date}。",
  q4="可以推薦店家嗎？", a4="可以。在地圖上點「推薦無酒精店家」送出，我們確認後會加到地圖上。",
  hq1="無酒精地圖是什麼？", ha1="一張免費地圖，收錄提供無酒精飲品的酒吧、咖啡館和瓶裝店，7個城市共{total}家已確認的店。不用註冊。",
  hq2="免費嗎？", ha2="免費，附少量廣告。在Android App中一次購買即可永久移除廣告。",
  hq3="有哪些城市？", ha3="首爾、紐約、洛杉磯、倫敦、雪梨、多倫多和東京，並依使用者推薦持續增加。",
  report="知道好店？可以在地圖上推薦。"),
 "es": dict(path="es", hreflang="es", og="es_ES", site="Mapa Sin Alcohol", date="diciembre de 2026",
  hub_title="Mapa Sin Alcohol – bares y tiendas sin alcohol en el mundo",
  hub_h1="Encuentra bares y tiendas sin alcohol cerca de ti",
  hub_desc="Mapa gratis de bares, cafés y tiendas con cerveza, vino y cócteles sin alcohol en Seúl, Nueva York, Los Ángeles, Londres, Sídney, Toronto y Tokio.",
  hub_intro="Beber menos no significa quedarse en casa. Mapa Sin Alcohol te muestra dónde pedir cerveza, vino y cócteles sin alcohol: gratis y sin registrarte.",
  cities_h2="Ciudades", list_h2="Lugares en {city}", other_cities="Otras ciudades", faq_h2="Preguntas frecuentes",
  open_map="Abrir el mapa", see_map="Ver en el mapa", website="Sitio web", all_na="100 % sin alcohol", has_na="Carta sin alcohol",
  kinds=dict(bar="Bar", shop="Tienda", cafe="Café", restaurant="Restaurante"),
  count="{n} lugares", updated="Actualizado: {date}",
  city_title="Bares y tiendas sin alcohol en {city} ({n} lugares) | Mapa Sin Alcohol",
  city_h1="Bares y tiendas sin alcohol en {city}",
  city_desc="{n} lugares en {city} con cerveza, vino o cócteles sin alcohol. Actualizado en {date}.",
  city_intro="¿Quieres salir en {city} sin alcohol? Estos {n} lugares sirven cerveza, vino o cócteles sin alcohol{asent}. Cada lugar fue presentado por la prensa o una fuente oficial por sus bebidas sin alcohol ({date}).",
  q1="¿Dónde tomar algo sin alcohol en {city}?", a1="Prueba {top}. Mapa Sin Alcohol reúne {n} lugares en {city}.",
  q2="¿Hay bares 100 % sin alcohol en {city}?", a2y="Sí. {a} lugares en {city} solo sirven bebidas sin alcohol: {alist}.", a2n="La mayoría de los lugares de {city} tienen una carta sin alcohol aparte.",
  q3="¿Cómo se verifican los lugares?", a3="Cada lugar fue presentado por la prensa o una fuente oficial por sus bebidas sin alcohol, y quitamos los que cierran. Última revisión: {date}.",
  q4="¿Puedo recomendar un lugar?", a4="Sí. Toca «Recomendar un lugar sin alcohol» en el mapa. Revisamos cada aviso antes de añadirlo.",
  hq1="¿Qué es Mapa Sin Alcohol?", ha1="Un mapa gratis de bares, cafés y tiendas con bebidas sin alcohol: {total} lugares verificados en 7 ciudades. Sin registro.",
  hq2="¿Es gratis?", ha2="Sí, es gratis con anuncios pequeños. En la app de Android puedes quitar los anuncios para siempre con un solo pago.",
  hq3="¿Qué ciudades incluye?", ha3="Seúl, Nueva York, Los Ángeles, Londres, Sídney, Toronto y Tokio, y sumamos más con los avisos de los usuarios.",
  report="¿Conoces un lugar? Recomiéndalo desde el mapa."),
 "pt": dict(path="pt", hreflang="pt", og="pt_BR", site="Mapa Sem Álcool", date="dezembro de 2026",
  hub_title="Mapa Sem Álcool – bares e lojas sem álcool pelo mundo",
  hub_h1="Encontre bares e lojas sem álcool perto de você",
  hub_desc="Mapa grátis de bares, cafés e lojas com cerveja, vinho e drinks sem álcool em Seul, Nova York, Los Angeles, Londres, Sydney, Toronto e Tóquio.",
  hub_intro="Beber menos não precisa significar ficar em casa. O Mapa Sem Álcool mostra onde pedir cerveja, vinho e drinks sem álcool — grátis e sem cadastro.",
  cities_h2="Cidades", list_h2="Lugares em {city}", other_cities="Outras cidades", faq_h2="Perguntas frequentes",
  open_map="Abrir o mapa", see_map="Ver no mapa", website="Site", all_na="100% sem álcool", has_na="Cardápio sem álcool",
  kinds=dict(bar="Bar", shop="Loja", cafe="Café", restaurant="Restaurante"),
  count="{n} lugares", updated="Atualizado em {date}",
  city_title="Bares e lojas sem álcool em {city} ({n} lugares) | Mapa Sem Álcool",
  city_h1="Bares e lojas sem álcool em {city}",
  city_desc="{n} lugares em {city} com cerveja, vinho ou drinks sem álcool. Atualizado em {date}.",
  city_intro="Quer sair em {city} sem álcool? Estes {n} lugares servem cerveja, vinho ou drinks sem álcool{asent}. Cada lugar foi indicado pela imprensa ou por uma fonte oficial por suas bebidas sem álcool ({date}).",
  q1="Onde beber sem álcool em {city}?", a1="Experimente {top}. O Mapa Sem Álcool reúne {n} lugares em {city}.",
  q2="Existem bares 100% sem álcool em {city}?", a2y="Sim. {a} lugares em {city} servem só bebidas sem álcool: {alist}.", a2n="A maioria dos lugares em {city} tem um cardápio sem álcool à parte.",
  q3="Como os lugares são verificados?", a3="Cada lugar foi indicado pela imprensa ou por uma fonte oficial por suas bebidas sem álcool, e removemos os que fecham. Última verificação: {date}.",
  q4="Posso indicar um lugar?", a4="Sim. Toque em “Indicar um lugar sem álcool” no mapa. Verificamos cada indicação antes de adicionar.",
  hq1="O que é o Mapa Sem Álcool?", ha1="Um mapa grátis de bares, cafés e lojas com bebidas sem álcool: {total} lugares verificados em 7 cidades. Sem cadastro.",
  hq2="É grátis?", ha2="Sim, é grátis com anúncios pequenos. No app Android você remove os anúncios para sempre com uma compra única.",
  hq3="Quais cidades estão no mapa?", ha3="Seul, Nova York, Los Angeles, Londres, Sydney, Toronto e Tóquio, com mais lugares vindos das indicações dos usuários.",
  report="Conhece um lugar? Indique pelo mapa."),
 "fr": dict(path="fr", hreflang="fr", og="fr_FR", site="Carte Sans Alcool", date="décembre 2026",
  hub_title="Carte Sans Alcool – bars et boutiques sans alcool dans le monde",
  hub_h1="Trouvez des bars et boutiques sans alcool près de chez vous",
  hub_desc="Carte gratuite des bars, cafés et boutiques qui servent bière, vin et cocktails sans alcool à Séoul, New York, Los Angeles, Londres, Sydney, Toronto et Tokyo.",
  hub_intro="Boire moins ne veut pas dire rester chez soi. La Carte Sans Alcool montre où commander bière, vin et cocktails sans alcool — gratuit, sans inscription.",
  cities_h2="Villes", list_h2="Adresses à {city}", other_cities="Autres villes", faq_h2="Questions fréquentes",
  open_map="Ouvrir la carte", see_map="Voir sur la carte", website="Site officiel", all_na="100 % sans alcool", has_na="Carte sans alcool",
  kinds=dict(bar="Bar", shop="Boutique", cafe="Café", restaurant="Restaurant"),
  count="{n} adresses", updated="Mis à jour : {date}",
  city_title="Bars et boutiques sans alcool à {city} ({n} adresses) | Carte Sans Alcool",
  city_h1="Bars et boutiques sans alcool à {city}",
  city_desc="{n} adresses à {city} pour boire bière, vin ou cocktails sans alcool. Mis à jour en {date}.",
  city_intro="Envie d'une soirée sans alcool à {city} ? Ces {n} adresses servent bière, vin ou cocktails sans alcool{asent}. Chaque adresse a été présentée par la presse ou une source officielle pour ses boissons sans alcool ({date}).",
  q1="Où boire sans alcool à {city} ?", a1="Essayez {top}. La Carte Sans Alcool recense {n} adresses à {city}.",
  q2="Y a-t-il des bars 100 % sans alcool à {city} ?", a2y="Oui. {a} adresses à {city} ne servent que des boissons sans alcool : {alist}.", a2n="La plupart des adresses de {city} ont une carte sans alcool à part.",
  q3="Comment les adresses sont-elles vérifiées ?", a3="Chaque adresse a été présentée par la presse ou une source officielle pour ses boissons sans alcool, et les adresses fermées sont retirées. Dernière vérification : {date}.",
  q4="Puis-je proposer une adresse ?", a4="Oui. Touchez « Signaler une adresse sans alcool » sur la carte. Chaque signalement est vérifié avant ajout.",
  hq1="Qu'est-ce que la Carte Sans Alcool ?", ha1="Une carte gratuite des bars, cafés et boutiques qui servent des boissons sans alcool : {total} adresses vérifiées dans 7 villes. Sans inscription.",
  hq2="Est-ce gratuit ?", ha2="Oui, gratuit avec de petites publicités. Dans l'app Android, un achat unique supprime les pubs pour toujours.",
  hq3="Quelles villes ?", ha3="Séoul, New York, Los Angeles, Londres, Sydney, Toronto et Tokyo, avec de nouvelles adresses grâce aux signalements.",
  report="Vous connaissez une adresse ? Signalez-la sur la carte."),
 "ko": dict(path="ko", hreflang="ko", og="ko_KR", site="논알콜맵", date="2026년 12월",
  hub_title="논알콜맵 – 전 세계 논알콜 바·바틀숍 지도",
  hub_h1="내 주변 논알콜 가게를 지도에서 찾아요",
  hub_desc="서울, 뉴욕, LA, 런던, 시드니, 토론토, 도쿄에서 논알콜 맥주·와인·칵테일을 마실 수 있는 바, 카페, 바틀숍을 무료 지도로.",
  hub_intro="술을 줄여도 약속은 그대로. 논알콜맵은 논알콜 맥주·와인·칵테일을 파는 가게를 바로 보여주는 무료 지도예요. 가입 없이 쓸 수 있어요.",
  cities_h2="도시", list_h2="{city} 논알콜 가게", other_cities="다른 도시", faq_h2="자주 묻는 질문",
  open_map="지도 열기", see_map="지도에서 보기", website="공식 사이트", all_na="전부 논알콜", has_na="논알콜 메뉴 있음",
  kinds=dict(bar="바·펍", shop="바틀숍·판매점", cafe="카페", restaurant="식당"),
  count="{n}곳", updated="{date} 업데이트",
  city_title="{city} 논알콜 바·바틀숍 {n}곳 | 논알콜맵",
  city_h1="{city}에서 논알콜 마실 수 있는 곳",
  city_desc="{city}에서 논알콜 맥주·와인·칵테일을 마실 수 있는 가게 {n}곳. {date} 업데이트.",
  city_intro="{city}에서 술 없이 즐기고 싶다면, 논알콜 맥주·와인·칵테일을 파는 {n}곳을 모았어요.{asent} 모든 가게는 기사나 공식 정보에 논알콜 메뉴가 소개된 곳이에요({date}).",
  q1="{city}에서 논알콜 마실 수 있는 곳은?", a1="{top} 등이 있어요. 논알콜맵에 {city} 가게 {n}곳이 있어요.",
  q2="{city}에 전부 논알콜인 바가 있나요?", a2y="네. {city}에 {a}곳 있어요: {alist}.", a2n="{city}의 가게 대부분은 일반 메뉴와 별도로 논알콜 메뉴가 있어요.",
  q3="가게는 어떻게 확인하나요?", a3="기사나 공식 정보에 논알콜 메뉴가 소개된 곳만 올리고, 문 닫은 곳은 뺍니다. 마지막 확인: {date}.",
  q4="가게를 제보할 수 있나요?", a4="네. 지도에서 '가게 제보'를 누르면 돼요. 확인한 뒤 지도에 올려요.",
  hq1="논알콜맵은 뭔가요?", ha1="논알콜 음료를 파는 바, 카페, 바틀숍을 모은 무료 지도예요. 7개 도시, 확인된 가게 {total}곳. 가입 없이 써요.",
  hq2="무료인가요?", ha2="네. 작은 광고와 함께 무료예요. 안드로이드 앱에서 한 번 결제하면 광고 없이 평생 쓸 수 있어요.",
  hq3="어느 도시가 있나요?", ha3="서울, 뉴욕, LA, 런던, 시드니, 토론토, 도쿄예요. 제보를 받아 계속 늘리고 있어요.",
  report="아는 가게가 있나요? 지도에서 제보해 주세요."),
}
ASENT = {'en': ', and {a} of them are 100% alcohol-free', 'ja': 'そのうち{a}件はすべてノンアルのお店です。', 'zh-Hans': '，其中{a}家全部是无醇饮品', 'zh-Hant': '，其中{a}家全部是無酒精飲品', 'es': ', y {a} son 100 % sin alcohol', 'pt': ', e {a} são 100% sem álcool', 'fr': ', dont {a} 100 % sans alcool', 'ko': ' 그중 {a}곳은 메뉴 전부가 논알콜이에요.'}
LANG_ORDER = ["en", "ja", "zh-Hans", "zh-Hant", "es", "pt", "fr", "ko"]
NATIVE = {"en": "English", "ja": "日本語", "zh-Hans": "简体中文", "zh-Hant": "繁體中文", "es": "Español",
          "pt": "Português", "fr": "Français", "ko": "한국어"}
SEP = {"ja": "、", "zh-Hans": "、", "zh-Hant": "、", "ko": ", "}

e = lambda s: html.escape(str(s), quote=True)


# 법적 안내 (출처·제휴 없음·정정 요청·OSM 출처)
DISC = {
    "ko": "가게 정보는 공식 메뉴·공식 매장 정보와 제보를 바탕으로 정리했으며 바뀔 수 있어요. 방문 전에 가게에 확인해 주세요. 논알콜맵은 나오는 브랜드·가게와 제휴 관계가 없고, 상표는 각 소유자의 것이에요. 정정·삭제 요청은 지도에서 가게를 눌러 '정보가 달라요'로 보내 주세요.",
    "en": "Venue info is based on official menus, official store lists and user reports, and may change. Please check with the venue before you go. Nonalcoholmap is not affiliated with the brands or venues listed; trademarks belong to their owners. To correct or remove a listing, tap the venue on the map and choose 'Info is wrong'.",
    "ja": "店舗情報は公式メニュー・公式店舗情報と投稿をもとにまとめており、変わることがあります。来店前にお店へご確認ください。ノンアルマップは掲載ブランド・店舗と提携関係はなく、商標は各権利者に帰属します。修正・削除の依頼は地図でお店を押し「情報が違います」からどうぞ。",
    "zh-Hans": "店铺信息依据官方菜单、官方门店信息和用户提交整理，可能会变动，前往前请向店家确认。无醇地图与所列品牌和店家没有合作关系，商标归各自所有者所有。如需更正或移除，请在地图上点击店家并选择“信息有误”。",
    "zh-Hant": "店家資訊依據官方菜單、官方門市資訊與使用者提供整理，可能會變動，前往前請先向店家確認。無酒精地圖與所列品牌和店家沒有合作關係，商標屬於各自的所有者。如需更正或移除，請在地圖上點選店家並選擇「資訊有誤」。",
    "es": "La información se basa en cartas oficiales, listas oficiales de locales y aportes de usuarios, y puede cambiar. Confírmala con el local antes de ir. Nonalcoholmap no tiene relación con las marcas ni los locales listados; las marcas pertenecen a sus propietarios. Para corregir o retirar un local, tócalo en el mapa y elige «La información es incorrecta».",
    "pt": "As informações se baseiam em cardápios oficiais, listas oficiais de lojas e envios de usuários, e podem mudar. Confirme com o estabelecimento antes de ir. O Nonalcoholmap não tem vínculo com as marcas e lugares listados; as marcas pertencem aos seus donos. Para corrigir ou remover um lugar, toque nele no mapa e escolha «Informação errada».",
    "fr": "Les informations reposent sur les cartes officielles, les listes officielles des établissements et les signalements, et peuvent changer. Vérifiez auprès de l'établissement avant d'y aller. Nonalcoholmap n'a aucun lien avec les marques et établissements listés ; les marques appartiennent à leurs propriétaires. Pour corriger ou retirer une fiche, touchez le lieu sur la carte puis « Infos incorrectes ».",
}
OSM = '<a href="https://www.openstreetmap.org/copyright" rel="noopener nofollow" target="_blank">© OpenStreetMap contributors</a>'

def fmt(s, **kw):
    for k, v in kw.items():
        s = s.replace("{" + k + "}", str(v))
    return s


def url_of(lang, city=None):
    p = "/" + L[lang]["path"] + "/"
    if city:
        p += city + "/"
    return SITE + p


def map_url(lang, city=None, place=None):
    if lang == "ko" and city == "seoul":
        return SITE + "/" + (("?place=" + place) if place else "")
    q = "lang=" + lang + ("&city=" + city if city else "") + ("&place=" + place if place else "")
    return SITE + "/world?" + q


def jsonld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False).replace("</", "<\\/") + "</script>"


SCHEMA_KIND = {"bar": "BarOrPub", "shop": "Store", "cafe": "CafeOrCoffeeShop", "restaurant": "Restaurant"}
# 꼬리말의 소개·이용약관 링크 문구(언어별)
ABOUT_LBL = {"ko": "소개", "en": "About", "ja": "概要", "zh-Hans": "关于", "zh-Hant": "關於", "es": "Acerca de", "pt": "Sobre", "fr": "À propos"}
TERMS_LBL = {"ko": "이용약관", "en": "Terms", "ja": "利用規約", "zh-Hans": "使用条款", "zh-Hant": "使用條款", "es": "Términos", "pt": "Termos", "fr": "Conditions"}
TOTAL = sum(len(PLACES.get(c, [])) for c in CITY_IDS)  # 허브 문구의 "7개 도시, 확인된 가게 N곳" 합계

CSS = """
*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans",sans-serif;color:#0f172a;background:#f8fafc;line-height:1.6}
a{color:#2563eb}header{background:linear-gradient(135deg,#2563eb,#10b981);color:#fff;padding:28px 20px 32px}
.wrap{max-width:760px;margin:0 auto;padding:0 16px}.logo{display:flex;align-items:center;gap:10px;font-weight:800;color:#fff;text-decoration:none}
.logo b{background:#fff;color:#2563eb;border-radius:10px;padding:4px 8px;font-size:14px}
h1{font-size:26px;line-height:1.3;margin:18px 0 8px}header p{margin:0;opacity:.95}
.cta{display:inline-block;margin-top:16px;background:#fff;color:#2563eb;font-weight:800;padding:12px 20px;border-radius:999px;text-decoration:none}
main{padding:20px 0 40px}h2{font-size:20px;margin:28px 0 12px}
.cities{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:0;list-style:none}
.cities a{display:block;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;text-decoration:none;color:#0f172a;font-weight:700}
.cities small{display:block;color:#64748b;font-weight:500}
.place{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:14px 16px;margin:0 0 10px;list-style:none}
.place h3{margin:0 0 4px;font-size:17px}.tags span{display:inline-block;font-size:12px;font-weight:700;background:#ecfdf5;color:#047857;border-radius:999px;padding:2px 10px;margin:0 6px 4px 0}
.tags span.k{background:#eff6ff;color:#1d4ed8}.addr{color:#475569;font-size:14px;margin:4px 0}.links a{font-size:14px;margin-right:14px}
ol.places{padding:0}details{background:#fff;border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px;margin-bottom:8px}
summary{font-weight:700;cursor:pointer}.muted{color:#64748b;font-size:13px}footer{padding:24px 0 40px;font-size:13px;color:#64748b}
.langs a{margin-right:10px;font-size:13px}
"""


def page(lang, city, title, desc, body, ld_list, alternates):
    t = L[lang]
    canon = url_of(lang, city)
    alt = "".join('<link rel="alternate" hreflang="%s" href="%s" />\n' % (L[x]["hreflang"], e(url_of(x, city))) for x in alternates)
    alt += '<link rel="alternate" hreflang="x-default" href="%s" />\n' % e(url_of("en", city))
    return """<!DOCTYPE html>
<html lang="%(lang)s">
<head>
<meta charset="UTF-8" />
<script async id="adsbygoogle-js" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5537150663547534" crossorigin="anonymous"></script>
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>%(title)s</title>
<meta name="description" content="%(desc)s" />
<link rel="canonical" href="%(canon)s" />
%(alt)s<meta property="og:type" content="website" />
<meta property="og:site_name" content="%(site)s" />
<meta property="og:title" content="%(title)s" />
<meta property="og:description" content="%(desc)s" />
<meta property="og:url" content="%(canon)s" />
<meta property="og:locale" content="%(og)s" />
<meta property="og:image" content="%(siteurl)s/icon-512.png" />
<meta name="twitter:card" content="summary" />
<link rel="icon" href="/icon-192.png" />
<style>%(css)s</style>
%(ld)s
</head>
<body>
%(body)s
</body>
</html>
""" % dict(lang=e(L[lang]["hreflang"]), title=e(title), desc=e(desc), canon=e(canon), alt=alt, site=e(t["site"]),
            og=t["og"], siteurl=SITE, css=CSS, ld="\n".join(jsonld(x) for x in ld_list), body=body)


def lang_links(lang, city):
    return '<p class="langs">' + "".join(
        '<a href="%s" hreflang="%s" lang="%s">%s</a>' % (e(url_of(x, city)), L[x]["hreflang"], L[x]["hreflang"], e(NATIVE[x]))
        for x in LANG_ORDER if x != lang) + "</p>"


def faq_html(t, qa):
    return "<h2>%s</h2>" % e(t["faq_h2"]) + "".join(
        "<details%s><summary>%s</summary><p>%s</p></details>" % (" open" if i == 0 else "", e(q), e(a)) for i, (q, a) in enumerate(qa))


def faq_ld(qa):
    return {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa]}


def write(rel, content):
    p = os.path.join(ROOT, rel)
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, "w", encoding="utf-8") as f:
        f.write(content)


def build():
    sitemap_urls = []
    for lang in LANG_ORDER:
        t = L[lang]
        names = dict(zip(CITY_IDS, CITY_NAMES[lang]))
        # ── 허브 ──
        cards = "".join('<li><a href="%s">%s<small>%s</small></a></li>' % (
            e(url_of(lang, c)), e(names[c]), e(fmt(t["count"], n=len(PLACES.get(c, []))))) for c in CITY_IDS)
        hub_qa = [(t["hq1"], fmt(t["ha1"], total=TOTAL)), (t["hq2"], t["ha2"]), (t["hq3"], t["ha3"])]
        body = """<header><div class="wrap"><a class="logo" href="%s"><b>NON</b>%s</a>
<h1>%s</h1><p>%s</p><a class="cta" href="%s">%s →</a></div></header>
<main class="wrap"><h2>%s</h2><ul class="cities">%s</ul>%s
<p class="muted">%s</p></main>
<footer class="wrap">%s<p>%s</p><p>© BLACK BAY · <a href="/about">%s</a> · <a href="/terms">%s</a> · <a href="/privacy">Privacy</a> · %s</p></footer>""" % (
            e(url_of(lang)), e(t["site"]), e(t["hub_h1"]), e(t["hub_intro"]), e(map_url(lang)), e(t["open_map"]),
            e(t["cities_h2"]), cards, faq_html(t, hub_qa), e(fmt(t["updated"], date=t["date"])), lang_links(lang, None), e(DISC[lang]),
            e(ABOUT_LBL[lang]), e(TERMS_LBL[lang]), OSM)
        ld = [{"@context": "https://schema.org", "@type": "WebSite", "name": t["site"], "url": url_of(lang), "inLanguage": t["hreflang"],
               "publisher": {"@type": "Organization", "name": "BLACK BAY", "url": SITE, "logo": SITE + "/icon-512.png",
                             "email": "nonalcholmap@gmail.com"}},
              faq_ld(hub_qa)]
        write(t["path"] + "/index.html", page(lang, None, t["hub_title"], t["hub_desc"], body, ld, LANG_ORDER))
        sitemap_urls.append((None, lang))
        # ── 도시 ──
        for c in CITY_IDS:
            ps = PLACES.get(c, [])
            n, city = len(ps), names[c]
            alln = [p for p in ps if p["allNA"]]
            sep = SEP.get(lang, ", ")
            top = sep.join(p["name"] for p in ps[:3])
            alist = sep.join(p["name"] for p in alln[:6])
            items = []
            for p in ps:
                tags = '<span class="k">%s</span>' % e(t["kinds"].get(p["kind"], t["kinds"]["bar"]))
                tags += "<span>%s</span>" % e(t["all_na"] if p["allNA"] else t["has_na"])
                links = '<a href="%s">%s</a>' % (e(map_url(lang, c, p["id"])), e(t["see_map"]))
                if p["url"]:
                    links += '<a href="%s" rel="noopener nofollow" target="_blank">%s</a>' % (e(p["url"]), e(t["website"]))
                note = ('<p class="muted">%s</p>' % e(p["note"])) if (p["note"] and lang == "en") else ""
                items.append('<li class="place"><h3>%s</h3><div class="tags">%s</div><p class="addr">📍 %s</p>%s<p class="links">%s</p></li>' % (
                    e(p["name"]), tags, e(p["address"]), note, links))
            qa = [(fmt(t["q1"], city=city), fmt(t["a1"], city=city, top=top, n=n)),
                  (fmt(t["q2"], city=city), fmt(t["a2y"], city=city, a=len(alln), alist=alist) if alln else fmt(t["a2n"], city=city)),
                  (t["q3"], fmt(t["a3"], date=t["date"])), (t["q4"], t["a4"])]
            others = "".join('<li><a href="%s">%s<small>%s</small></a></li>' % (
                e(url_of(lang, o)), e(names[o]), e(fmt(t["count"], n=len(PLACES.get(o, []))))) for o in CITY_IDS if o != c)
            body = """<header><div class="wrap"><a class="logo" href="%s"><b>NON</b>%s</a>
<h1>%s</h1><p>%s</p><a class="cta" href="%s">%s →</a></div></header>
<main class="wrap"><h2>%s</h2><ol class="places">%s</ol>%s
<p class="muted">%s · %s</p><h2>%s</h2><ul class="cities">%s</ul></main>
<footer class="wrap">%s<p>%s</p><p>© BLACK BAY · <a href="/about">%s</a> · <a href="/terms">%s</a> · <a href="/privacy">Privacy</a> · %s</p></footer>""" % (
                e(url_of(lang)), e(t["site"]), e(fmt(t["city_h1"], city=city)),
                e(fmt(t["city_intro"], city=city, n=n, date=t["date"], asent=(fmt(ASENT[lang], a=len(alln)) if alln else ""))), e(map_url(lang, c)), e(t["open_map"]),
                e(fmt(t["list_h2"], city=city)), "".join(items), faq_html(t, qa), e(t["report"]),
                e(fmt(t["updated"], date=t["date"])), e(t["other_cities"]), others, lang_links(lang, c), e(DISC[lang]),
                e(ABOUT_LBL[lang]), e(TERMS_LBL[lang]), OSM)
            itemlist = {"@context": "https://schema.org", "@type": "ItemList", "name": fmt(t["city_h1"], city=city),
                        "numberOfItems": n, "itemListElement": []}
            for i, p in enumerate(ps):
                biz = {"@type": SCHEMA_KIND.get(p["kind"], "LocalBusiness"), "name": p["name"], "address": p["address"],
                       "geo": {"@type": "GeoCoordinates", "latitude": p["lat"], "longitude": p["lng"]}}
                same = []
                if p["url"]:
                    biz["url"] = p["url"]
                if p["placeId"]:
                    same.append("https://www.google.com/maps/place/?q=place_id:" + p["placeId"])
                if same:
                    biz["sameAs"] = same
                itemlist["itemListElement"].append({"@type": "ListItem", "position": i + 1, "item": biz})
            crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": t["site"], "item": url_of(lang)},
                {"@type": "ListItem", "position": 2, "name": city, "item": url_of(lang, c)}]}
            write("%s/%s/index.html" % (t["path"], c), page(
                lang, c, fmt(t["city_title"], city=city, n=n), fmt(t["city_desc"], city=city, n=n, date=t["date"]),
                body, [itemlist, faq_ld(qa), crumbs], LANG_ORDER))
            sitemap_urls.append((c, lang))

    # ── 사이트맵 (언어별 대체 주소 포함) ──
    today = datetime.date.today().isoformat()
    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for loc, pr in ((SITE + "/", "1.0"), (SITE + "/shop", "0.6"), (SITE + "/privacy", "0.3"), (SITE + "/about", "0.4"), (SITE + "/for-owners", "0.5"), (SITE + "/app", "0.6"), (SITE + "/sober", "0.6"), (SITE + "/terms", "0.3")):
        out.append("  <url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>" % (loc, today, pr))
    for city, lang in sitemap_urls:
        alts = "".join('\n    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (L[x]["hreflang"], url_of(x, city)) for x in LANG_ORDER)
        alts += '\n    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % url_of("en", city)
        out.append("  <url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority>%s\n  </url>" % (
            url_of(lang, city), today, "0.9" if city is None else "0.8", alts))
    # 도구 페이지(금주 일수 계산기·드라이 재뉴어리 체크리스트, 8개 언어)
    for lang in LANG_ORDER:
        for slug in ("sober-day-counter", "dry-january"):
            alts = "".join('\n    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (
                L[x]["hreflang"], SITE + "/" + L[x]["path"] + "/" + slug + "/") for x in LANG_ORDER)
            alts += '\n    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % (SITE + "/en/" + slug + "/")
            out.append("  <url><loc>%s</loc><lastmod>%s</lastmod><priority>0.7</priority>%s\n  </url>" % (
                SITE + "/" + L[lang]["path"] + "/" + slug + "/", today, alts))
    out.append("</urlset>")
    write("sitemap.xml", "\n".join(out) + "\n")

    # ── llms.txt (AI 검색용 요약) ──
    lines = ["# NonAlcohol Map (논알콜맵)", "",
             "> Free map of bars, cafés and bottle shops that serve alcohol-free (non-alcoholic) beer, wine and cocktails. "
             "%d verified places in Seoul, New York, Los Angeles, London, Sydney, Toronto and Tokyo. No sign-up. "
             "Each place was featured by the press or an official source as serving alcohol-free drinks (last checked %s). "
             "Operated by BLACK BAY, Seoul. Contact: nonalcholmap@gmail.com" % (TOTAL, L["en"]["date"]), "",
             "## Cities (English)"]
    for c, name in zip(CITY_IDS, CITY_NAMES["en"]):
        lines.append("- [Alcohol-free bars & bottle shops in %s](%s): %d places" % (name, url_of("en", c), len(PLACES.get(c, []))))
    lines += ["", "## Other languages"]
    for x in LANG_ORDER:
        if x != "en":
            lines.append("- [%s](%s)" % (NATIVE[x], url_of(x)))
    lines += ["", "## App", "- Interactive map: %s/world" % SITE, "- Korea (Kakao map, Korean): %s/" % SITE, ""]
    write("llms.txt", "\n".join(lines))
    print("pages:", len(sitemap_urls), "places:", TOTAL)


if __name__ == "__main__":
    build()
