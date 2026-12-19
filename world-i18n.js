// =====================================================
// 해외 지도 가게 설명을 휴대폰 언어로 보여주기 위한 번역
// 순서: [ko, en, ja, zh-Hans, zh-Hant, es, pt, fr]
// - 가게 이름·주소는 간판·택시 기사에게 보여줄 수 있게 원래 글자 그대로 두고,
//   체인 이름(읽는 법)과 설명만 사용자의 언어로 바꿔 보여준다.
// =====================================================
window.WORLD_I18N = {
  chains: {
    "鳥貴族": {
      n: ["토리키조쿠 · 꼬치구이 이자카야", "Torikizoku · yakitori izakaya", "鳥貴族", "鸟贵族 · 烤鸡串居酒屋", "鳥貴族 · 串燒居酒屋", "Torikizoku · izakaya de yakitori", "Torikizoku · izakaya de yakitori", "Torikizoku · izakaya yakitori"],
      note: ["논알콜 맥주 '산토리 올프리' 판매 (공식 메뉴)", "Non-alcoholic beer: Suntory All-Free (official menu)", "ノンアルコールビール「オールフリー」あり(公式メニュー)", "有无醇啤酒「三得利 All-Free」(官方菜单)", "有無酒精啤酒「三得利 All-Free」(官方菜單)", "Cerveza sin alcohol: Suntory All-Free (carta oficial)", "Cerveja sem álcool: Suntory All-Free (cardápio oficial)", "Bière sans alcool : Suntory All-Free (carte officielle)"]
    },
    "串カツ田中": {
      n: ["쿠시카츠 다나카 · 꼬치튀김 이자카야", "Kushikatsu Tanaka · fried skewers", "串カツ田中", "串炸田中 · 炸串居酒屋", "串炸田中 · 炸串居酒屋", "Kushikatsu Tanaka · brochetas fritas", "Kushikatsu Tanaka · espetinhos fritos", "Kushikatsu Tanaka · brochettes frites"],
      note: ["논알콜 맥주 '산토리 올프리' 판매 (공식 메뉴)", "Non-alcoholic beer: Suntory All-Free (official menu)", "ノンアルコールビール「オールフリー」あり(公式メニュー)", "有无醇啤酒「三得利 All-Free」(官方菜单)", "有無酒精啤酒「三得利 All-Free」(官方菜單)", "Cerveza sin alcohol: Suntory All-Free (carta oficial)", "Cerveja sem álcool: Suntory All-Free (cardápio oficial)", "Bière sans alcool : Suntory All-Free (carte officielle)"]
    },
    "餃子の王将": {
      n: ["교자노오쇼 · 중화요리·교자", "Gyoza no Ohsho · Chinese & gyoza", "餃子の王将", "饺子的王将 · 中华料理", "餃子的王將 · 中華料理", "Gyoza no Ohsho · comida china", "Gyoza no Ohsho · comida chinesa", "Gyoza no Ohsho · cuisine chinoise"],
      note: ["논알콜 맥주 '아사히 드라이 제로' 판매 (일부 매장 제외)", "Non-alcoholic beer: Asahi Dry Zero (not at every store)", "ノンアルコールビール「ドライゼロ」あり(一部店舗除く)", "有无醇啤酒「朝日 Dry Zero」(部分门店除外)", "有無酒精啤酒「朝日 Dry Zero」(部分門市除外)", "Cerveza sin alcohol: Asahi Dry Zero (no en todos los locales)", "Cerveja sem álcool: Asahi Dry Zero (exceto algumas lojas)", "Bière sans alcool : Asahi Dry Zero (pas dans tous les restaurants)"]
    },
    "Wetherspoon": {
      n: ["웨더스푼 · 영국 펍 체인", "Wetherspoon · pub", "ウェザースプーン · 英国パブ", "Wetherspoon · 英式酒吧", "Wetherspoon · 英式酒吧", "Wetherspoon · pub británico", "Wetherspoon · pub britânico", "Wetherspoon · pub britannique"],
      note: ["논알콜 맥주 여러 종류 (하이네켄 0.0, 기네스 0.0 등, 공식 메뉴)", "Alcohol-free beers such as Heineken 0.0 and Guinness 0.0 (official menu)", "ノンアルコールビール各種(ハイネケン0.0、ギネス0.0など・公式メニュー)", "多款无醇啤酒(喜力0.0、健力士0.0等,官方菜单)", "多款無酒精啤酒(海尼根0.0、健力士0.0等,官方菜單)", "Varias cervezas sin alcohol (Heineken 0.0, Guinness 0.0…; carta oficial)", "Várias cervejas sem álcool (Heineken 0.0, Guinness 0.0…; cardápio oficial)", "Plusieurs bières sans alcool (Heineken 0.0, Guinness 0.0… ; carte officielle)"]
    },
    "BrewDog": {
      n: ["브루독 · 수제맥주 바", "BrewDog · craft beer bar", "ブリュードッグ · クラフトビールバー", "BrewDog · 精酿啤酒吧", "BrewDog · 精釀啤酒吧", "BrewDog · bar de cerveza artesana", "BrewDog · bar de cerveja artesanal", "BrewDog · bar à bière artisanale"],
      note: ["모든 바에 논알콜 생맥주 있음 (브루독 공식)", "Alcohol-free beer on tap at every bar (BrewDog official)", "全店にノンアルコールの生ビールあり(BrewDog公式)", "每家酒吧都有无醇生啤(BrewDog 官方)", "每家酒吧都有無酒精生啤(BrewDog 官方)", "Cerveza sin alcohol de barril en todos los bares (oficial)", "Chope sem álcool em todos os bares (oficial)", "Bière sans alcool à la pression dans tous les bars (officiel)"]
    },
    "Hard Rock Cafe": {
      n: ["하드록 카페", "Hard Rock Cafe", "ハードロックカフェ", "硬石餐厅", "硬石餐廳", "Hard Rock Cafe", "Hard Rock Cafe", "Hard Rock Cafe"],
      note: ["메뉴에 논알콜 맥주 (하이네켄 0.0 등, 매장마다 다를 수 있음)", "Non-alcoholic beer on the menu (e.g. Heineken 0.0; may vary by cafe)", "メニューにノンアルコールビール(ハイネケン0.0など・店舗により異なる場合あり)", "菜单有无醇啤酒(如喜力0.0,各店可能不同)", "菜單有無酒精啤酒(如海尼根0.0,各店可能不同)", "Cerveza sin alcohol en la carta (p. ej. Heineken 0.0; puede variar)", "Cerveja sem álcool no cardápio (ex.: Heineken 0.0; pode variar)", "Bière sans alcool à la carte (ex. Heineken 0.0 ; peut varier)"]
    },
    "100 Montaditos": {
      n: ["100 몬타디토스 · 미니 샌드위치·맥주 바", "100 Montaditos · tapas & beer", "100モンタディートス · スペインバル", "100 Montaditos · 西班牙小吃吧", "100 Montaditos · 西班牙小吃吧", "100 Montaditos", "100 Montaditos", "100 Montaditos · tapas et bière"],
      note: ["공식 메뉴에 논알콜 맥주 '하이네켄 0.0'", "Non-alcoholic beer Heineken 0.0 on the official menu", "公式メニューにノンアルコールビール「ハイネケン0.0」", "官方菜单有无醇啤酒「喜力0.0」", "官方菜單有無酒精啤酒「海尼根0.0」", "Cerveza sin alcohol Heineken 0,0 en la carta oficial", "Cerveja sem álcool Heineken 0.0 no cardápio oficial", "Bière sans alcool Heineken 0.0 à la carte officielle"]
    },
    "Outback Steakhouse": {
      n: ["아웃백 스테이크하우스", "Outback Steakhouse", "アウトバック・ステーキハウス", "澳拜客牛排馆", "澳美客牛排館", "Outback Steakhouse", "Outback Steakhouse", "Outback Steakhouse"],
      note: ["공식 메뉴에 논알콜 맥주 '코로나 세로'", "Non-alcoholic beer Corona Cero on the official menu", "公式メニューにノンアルコールビール「コロナ・セロ」", "官方菜单有无醇啤酒「科罗娜 Cero」", "官方菜單有無酒精啤酒「可樂娜 Cero」", "Cerveza sin alcohol Corona Cero en la carta oficial", "Cerveja sem álcool Corona Cero no cardápio oficial", "Bière sans alcool Corona Cero à la carte officielle"]
    },
    "Block House": {
      n: ["블록하우스 · 독일 스테이크하우스", "Block House · German steakhouse", "ブロックハウス · ステーキハウス", "Block House · 德国牛排馆", "Block House · 德國牛排館", "Block House · asador alemán", "Block House · churrascaria alemã", "Block House · steakhouse allemand"],
      note: ["공식 메뉴에 무알콜 맥주·무알콜 밀맥주", "Alcohol-free beer and alcohol-free wheat beer on the official menu", "公式メニューにノンアルコールビール・ノンアル小麦ビール", "官方菜单有无醇啤酒和无醇小麦啤酒", "官方菜單有無酒精啤酒和無酒精小麥啤酒", "Cerveza sin alcohol y de trigo sin alcohol en la carta oficial", "Cerveja sem álcool e de trigo sem álcool no cardápio oficial", "Bière sans alcool et bière blanche sans alcool à la carte"]
    },
    "Moxies": {
      n: ["목시스 · 캐나다 캐주얼 다이닝", "Moxies · Canadian casual dining", "モクシーズ · カナダのレストラン", "Moxies · 加拿大休闲餐厅", "Moxies · 加拿大休閒餐廳", "Moxies · restaurante canadiense", "Moxies · restaurante canadense", "Moxies · restaurant canadien"],
      note: ["공식 메뉴에 논알콜 맥주 '하이네켄 0.0'", "Non-alcoholic beer Heineken 0.0 on the official menu", "公式メニューにノンアルコールビール「ハイネケン0.0」", "官方菜单有无醇啤酒「喜力0.0」", "官方菜單有無酒精啤酒「海尼根0.0」", "Cerveza sin alcohol Heineken 0,0 en la carta oficial", "Cerveja sem álcool Heineken 0.0 no cardápio oficial", "Bière sans alcool Heineken 0.0 à la carte officielle"]
    },
    "La Cage": {
      n: ["라 카주 · 퀘벡 스포츠 펍", "La Cage · Quebec sports bar", "ラ・カージュ · ケベックのスポーツバー", "La Cage · 魁北克体育酒吧", "La Cage · 魁北克運動酒吧", "La Cage · bar deportivo de Quebec", "La Cage · bar esportivo de Quebec", "La Cage · brasserie sportive"],
      note: ["공식 메뉴에 논알콜 맥주 '코로나 세로'·'미켈롭 울트라 0.0'", "Non-alcoholic beers Corona Cero and Michelob Ultra 0.0 on the official menu", "公式メニューにノンアルビール「コロナ・セロ」「ミケロブ・ウルトラ0.0」", "官方菜单有无醇啤酒「科罗娜 Cero」「米凯罗 Ultra 0.0」", "官方菜單有無酒精啤酒「可樂娜 Cero」「米凱羅 Ultra 0.0」", "Cervezas sin alcohol Corona Cero y Michelob Ultra 0,0 en la carta oficial", "Cervejas sem álcool Corona Cero e Michelob Ultra 0.0 no cardápio oficial", "Bières sans alcool Corona Cero et Michelob Ultra 0.0 au menu officiel"]
    },
    "Boston's Pizza": {
      n: ["보스턴스 피자 · 스포츠 바 겸 레스토랑", "Boston's Pizza · sports bar & restaurant", "ボストンズ・ピザ · スポーツバー", "Boston's Pizza · 体育酒吧餐厅", "Boston's Pizza · 運動酒吧餐廳", "Boston's Pizza · restaurante y sports bar", "Boston's Pizza · restaurante e sports bar", "Boston's Pizza · restaurant et bar sportif"],
      note: ["공식 메뉴에 논알콜 맥주 '하이네켄 0.0'", "Non-alcoholic beer Heineken 0.0 on the official menu", "公式メニューにノンアルコールビール「ハイネケン0.0」", "官方菜单有无醇啤酒「喜力0.0」", "官方菜單有無酒精啤酒「海尼根0.0」", "Cerveza sin alcohol Heineken 0.0 en el menú oficial", "Cerveja sem álcool Heineken 0.0 no cardápio oficial", "Bière sans alcool Heineken 0.0 à la carte officielle"]
    },
    "Au Bureau": {
      n: ["오 뷔로 · 프랑스 펍 브라스리", "Au Bureau · French pub-brasserie", "オ・ビュロー · フランスのパブ", "Au Bureau · 法式酒馆餐厅", "Au Bureau · 法式酒館餐廳", "Au Bureau · pub-brasserie francés", "Au Bureau · pub-brasserie francês", "Au Bureau · pub brasserie"],
      note: ["전국 공통 음료 메뉴에 논알콜 맥주 '코로나 0.0'·'레페 0.0'", "Alcohol-free beers Corona 0.0 and Leffe 0.0 on the national drinks menu", "全国共通ドリンクメニューにノンアルビール「コロナ0.0」「レフ0.0」", "全国统一饮品菜单有无醇啤酒「科罗娜0.0」「乐飞0.0」", "全國統一飲品菜單有無酒精啤酒「可樂娜0.0」「萊福0.0」", "Cervezas sin alcohol Corona 0.0 y Leffe 0.0 en la carta nacional de bebidas", "Cervejas sem álcool Corona 0.0 e Leffe 0.0 no cardápio nacional de bebidas", "Bières sans alcool Corona 0.0 et Leffe 0.0 à la carte nationale des boissons"]
    },
    "Hans im Glück": {
      n: ["한스 임 글뤽 · 독일 버거 레스토랑", "Hans im Glück · German burger grill", "ハンス・イム・グリュック · ドイツのバーガー店", "Hans im Glück · 德国汉堡餐厅", "Hans im Glück · 德國漢堡餐廳", "Hans im Glück · hamburguesería alemana", "Hans im Glück · hamburgueria alemã", "Hans im Glück · burger grill allemand"],
      note: ["공식 메뉴에 논알콜 밀맥주(바이스비어 알코올프라이)", "Alcohol-free wheat beer (Weißbier alkoholfrei) on the official menu", "公式メニューにノンアルコールの白ビール（ヴァイスビア・アルコールフライ）", "官方菜单有无醇小麦啤酒", "官方菜單有無酒精小麥啤酒", "Cerveza de trigo sin alcohol en la carta oficial", "Cerveja de trigo sem álcool no cardápio oficial", "Bière blanche sans alcool à la carte officielle"]
    },
    "Madero": {
      n: ["마데로 · 브라질 스테이크하우스", "Madero · Brazilian steakhouse", "マデロ · ブラジルのステーキハウス", "Madero · 巴西牛排馆", "Madero · 巴西牛排館", "Madero · steakhouse brasileño", "Madero · steakhouse brasileira", "Madero · steakhouse brésilien"],
      note: ["공식 메뉴에 논알콜 맥주 '하이네켄 0.0'", "Non-alcoholic beer Heineken 0.0 on the official menu", "公式メニューにノンアルコールビール「ハイネケン0.0」", "官方菜单有无醇啤酒「喜力0.0」", "官方菜單有無酒精啤酒「海尼根0.0」", "Cerveza sin alcohol Heineken 0.0 en la carta oficial", "Cerveja sem álcool Heineken 0.0 no cardápio oficial", "Bière sans alcool Heineken 0.0 à la carte officielle"]
    },
    "Loetje": {
      n: ["루쳐 · 네덜란드 스테이크 레스토랑", "Loetje · Dutch steak restaurant", "ルーチェ · オランダのステーキ店", "Loetje · 荷兰牛排餐厅", "Loetje · 荷蘭牛排餐廳", "Loetje · restaurante de carne neerlandés", "Loetje · restaurante de carne holandês", "Loetje · restaurant de steak néerlandais"],
      note: ["공식 음료 메뉴에 논알콜 0.0 맥주 여러 종(하이네켄 0.0 등)", "Several alcohol-free 0.0 beers (e.g. Heineken 0.0) on the official drinks menu", "公式ドリンクメニューにノンアル0.0ビールが複数（ハイネケン0.0など）", "官方饮品菜单有多款无醇0.0啤酒（如喜力0.0）", "官方飲品菜單有多款無酒精0.0啤酒（如海尼根0.0）", "Varias cervezas sin alcohol 0.0 (como Heineken 0.0) en la carta oficial de bebidas", "Várias cervejas sem álcool 0.0 (como Heineken 0.0) no cardápio oficial de bebidas", "Plusieurs bières sans alcool 0.0 (dont Heineken 0.0) à la carte officielle des boissons"]
    },
    "TGI Fridays": {
      n: ["TGI 프라이데이스 · 미국식 레스토랑", "TGI Fridays · American restaurant & bar", "TGIフライデーズ · アメリカンレストラン", "TGI Fridays · 美式餐厅酒吧", "TGI Fridays · 美式餐廳酒吧", "TGI Fridays · restaurante americano", "TGI Fridays · restaurante americano", "TGI Fridays · restaurant américain"],
      note: ["영국 공식 음료 메뉴에 논알콜 맥주 '하이네켄 0.0'·'코로나 세로'·'기네스 0.0'", "Alcohol-free Heineken 0.0, Corona Cero and Guinness 0.0 on the official UK drinks menu", "英国の公式ドリンクメニューにノンアルビール「ハイネケン0.0」「コロナ・セロ」「ギネス0.0」", "英国官方饮品菜单有无醇啤酒「喜力0.0」「科罗娜 Cero」「健力士0.0」", "英國官方飲品菜單有無酒精啤酒「海尼根0.0」「可樂娜 Cero」「健力士0.0」", "Cervezas sin alcohol Heineken 0.0, Corona Cero y Guinness 0.0 en la carta oficial de bebidas del Reino Unido", "Cervejas sem álcool Heineken 0.0, Corona Cero e Guinness 0.0 no cardápio oficial de bebidas do Reino Unido", "Bières sans alcool Heineken 0.0, Corona Cero et Guinness 0.0 à la carte officielle des boissons au Royaume-Uni"]
    },
    "Las Iguanas": {
      n: ["라스 이구아나스 · 중남미 레스토랑", "Las Iguanas · Latin American restaurant", "ラス・イグアナス · 中南米料理", "Las Iguanas · 拉美餐厅", "Las Iguanas · 拉美餐廳", "Las Iguanas · restaurante latinoamericano", "Las Iguanas · restaurante latino-americano", "Las Iguanas · restaurant latino-américain"],
      note: ["공식 음료 메뉴에 논알콜 맥주 '코로나 세로(0.0%)'", "Alcohol-free Corona Cero (0.0%) on the official drinks menu", "公式ドリンクメニューにノンアルビール「コロナ・セロ（0.0%）」", "官方饮品菜单有无醇啤酒「科罗娜 Cero（0.0%）」", "官方飲品菜單有無酒精啤酒「可樂娜 Cero（0.0%）」", "Cerveza sin alcohol Corona Cero (0,0 %) en la carta oficial de bebidas", "Cerveja sem álcool Corona Cero (0,0%) no cardápio oficial de bebidas", "Bière sans alcool Corona Cero (0,0 %) à la carte officielle des boissons"]
    },
    "The Keg": {
      n: ["더 케그 · 캐나다 스테이크하우스", "The Keg · Canadian steakhouse & bar", "ザ・ケグ · カナダのステーキハウス", "The Keg · 加拿大牛排馆", "The Keg · 加拿大牛排館", "The Keg · asador canadiense", "The Keg · steakhouse canadense", "The Keg · steakhouse canadien"],
      note: ["공식 매장 메뉴에 논알콜 맥주 '코로나 세로'·'기네스 0'", "Alcohol-free Corona Cero and Guinness 0 on the official location menu", "公式店舗メニューにノンアルビール「コロナ・セロ」「ギネス0」", "官方门店菜单有无醇啤酒「科罗娜 Cero」「健力士0」", "官方門市菜單有無酒精啤酒「可樂娜 Cero」「健力士0」", "Cervezas sin alcohol Corona Cero y Guinness 0 en la carta oficial del local", "Cervejas sem álcool Corona Cero e Guinness 0 no cardápio oficial da unidade", "Bières sans alcool Corona Cero et Guinness 0 au menu officiel du restaurant"]
    },
    "Earls Kitchen + Bar": {
      n: ["얼스 키친 + 바 · 캐나다 레스토랑", "Earls Kitchen + Bar · Canadian restaurant", "アールズ · カナダのレストラン", "Earls · 加拿大餐厅", "Earls · 加拿大餐廳", "Earls · restaurante canadiense", "Earls · restaurante canadense", "Earls · restaurant canadien"],
      note: ["공식 매장 메뉴에 논알콜 맥주와 제로 프루프 음료", "Alcohol-free beers and zero-proof drinks on the official location menu", "公式店舗メニューにノンアルビールとノンアルドリンク", "官方门店菜单有无醇啤酒和无酒精饮品", "官方門市菜單有無酒精啤酒和無酒精飲品", "Cervezas sin alcohol y bebidas sin alcohol en la carta oficial del local", "Cervejas sem álcool e drinks sem álcool no cardápio oficial da unidade", "Bières sans alcool et boissons sans alcool au menu officiel du restaurant"]
    },
    "World of Beer": {
      n: ["월드 오브 비어 · 맥주 펍", "World of Beer · craft beer tavern", "ワールド・オブ・ビア · ビアパブ", "World of Beer · 精酿啤酒馆", "World of Beer · 精釀啤酒館", "World of Beer · cervecería", "World of Beer · cervejaria", "World of Beer · bar à bières"],
      note: ["공식 매장 맥주 리스트에 논알콜 맥주(애슬레틱 브루잉 등)", "Non-alcoholic beers (e.g. Athletic Brewing) on the official location beer list", "公式店舗ビールリストにノンアルビール（アスレチック・ブルーイングなど）", "官方门店啤酒单有无醇啤酒（如 Athletic Brewing）", "官方門市啤酒單有無酒精啤酒（如 Athletic Brewing）", "Cervezas sin alcohol (p. ej. Athletic Brewing) en la lista oficial del local", "Cervejas sem álcool (ex.: Athletic Brewing) na lista oficial da unidade", "Bières sans alcool (ex. Athletic Brewing) sur la carte officielle du bar"]
    },
    "Hopdoddy Burger Bar": {
      n: ["홉도디 버거 바 · 미국 버거집", "Hopdoddy Burger Bar · burger bar", "ホップドディ · バーガーバー", "Hopdoddy · 汉堡酒吧", "Hopdoddy · 漢堡酒吧", "Hopdoddy · hamburguesería", "Hopdoddy · hamburgueria", "Hopdoddy · bar à burgers"],
      note: ["공식 메뉴에 애슬레틱 브루잉 논알콜 맥주와 제로 프루프 음료", "Athletic Brewing non-alcoholic beer and zero-proof drinks on the official menu", "公式メニューにアスレチック・ブルーイングのノンアルビールとノンアルドリンク", "官方菜单有 Athletic Brewing 无醇啤酒和无酒精饮品", "官方菜單有 Athletic Brewing 無酒精啤酒和無酒精飲品", "Cerveza sin alcohol Athletic Brewing y bebidas sin alcohol en la carta oficial", "Cerveja sem álcool Athletic Brewing e drinks sem álcool no cardápio oficial", "Bière sans alcool Athletic Brewing et boissons sans alcool à la carte officielle"]
    },
    "Bar Louie": {
      n: ["바 루이 · 미국 바", "Bar Louie · bar & grill", "バー・ルーイ · バー＆グリル", "Bar Louie · 酒吧餐厅", "Bar Louie · 酒吧餐廳", "Bar Louie · bar y parrilla", "Bar Louie · bar e grill", "Bar Louie · bar-grill"],
      note: ["공식 음료 메뉴에 제로 프루프(논알콜) 칵테일", "Zero-proof cocktails on the official drinks menu", "公式ドリンクメニューにノンアルカクテル", "官方饮品菜单有无酒精鸡尾酒", "官方飲品菜單有無酒精雞尾酒", "Cócteles sin alcohol en la carta oficial de bebidas", "Coquetéis sem álcool no cardápio oficial de bebidas", "Cocktails sans alcool à la carte officielle des boissons"]
    },
    "Honorato": {
      n: ["오노라투 · 포르투갈 버거 레스토랑", "Honorato · Portuguese burger restaurant", "オノラト · ポルトガルのバーガー店", "Honorato · 葡萄牙汉堡餐厅", "Honorato · 葡萄牙漢堡餐廳", "Honorato · hamburguesería portuguesa", "Honorato · hamburgueria", "Honorato · burger portugais"],
      note: ["공식 바 메뉴에 무알콜 칵테일과 '비피터 0.0'", "Alcohol-free cocktails and Beefeater 0.0 on the official bar menu", "公式バーメニューにノンアルカクテルと「ビーフィーター0.0」", "官方酒吧菜单有无酒精鸡尾酒和 Beefeater 0.0", "官方酒吧菜單有無酒精雞尾酒和 Beefeater 0.0", "Cócteles sin alcohol y Beefeater 0.0 en la carta oficial del bar", "Cocktails sem álcool e Beefeater 0.0 no menu oficial do bar", "Cocktails sans alcool et Beefeater 0.0 à la carte officielle du bar"]
    },
    "Dan Murphy's": {
      n: ["댄 머피스 · 호주 주류 매장", "Dan Murphy's · bottle shop", "ダン・マーフィーズ · 酒屋", "Dan Murphy's · 酒类商店", "Dan Murphy's · 酒類商店", "Dan Murphy's · licorería", "Dan Murphy's · loja de bebidas", "Dan Murphy's · caviste"],
      note: ["무알코올(Zero%) 맥주·와인·증류주 코너가 있는 주류 매장 (매장마다 재고 다를 수 있음)", "Bottle shop with a Zero% range of non-alcoholic beer, wine and spirits (stock varies by store)", "ノンアル（Zero%）ビール・ワイン・スピリッツのコーナーがある酒屋（在庫は店舗により異なる）", "设有无酒精（Zero%）啤酒、葡萄酒、烈酒专区的酒类商店（各店库存不同）", "設有無酒精（Zero%）啤酒、葡萄酒、烈酒專區的酒類商店（各店庫存不同）", "Licorería con sección Zero% de cerveza, vino y destilados sin alcohol (el stock varía)", "Loja com seção Zero% de cerveja, vinho e destilados sem álcool (estoque varia por loja)", "Caviste avec un rayon Zero% de bières, vins et spiritueux sans alcool (stock variable)"]
    },
    "Total Wine & More": {
      n: ["토탈 와인 앤 모어 · 미국 주류 매장", "Total Wine & More · wine & spirits store", "トータルワイン · 酒類専門店", "Total Wine & More · 酒类商店", "Total Wine & More · 酒類商店", "Total Wine & More · licorería", "Total Wine & More · loja de bebidas", "Total Wine & More · caviste"],
      note: ["무알코올 맥주·와인·증류주 코너가 따로 있는 주류 매장 (매장마다 재고 다를 수 있음)", "Store with a dedicated non-alcoholic section: beer, wine and spirits (stock varies by store)", "ノンアルのビール・ワイン・スピリッツ売り場がある酒屋（在庫は店舗により異なる）", "设有无酒精啤酒、葡萄酒、烈酒专区的酒类商店（各店库存不同）", "設有無酒精啤酒、葡萄酒、烈酒專區的酒類商店（各店庫存不同）", "Licorería con sección sin alcohol: cerveza, vino y destilados (el stock varía)", "Loja com seção sem álcool: cerveja, vinho e destilados (estoque varia por loja)", "Caviste avec un rayon sans alcool : bières, vins, spiritueux (stock variable)"]
    },
    "TGI FRIDAYS 台灣": {
      n: ["TGI 프라이데이스 · 대만 미국식 레스토랑", "TGI Fridays Taiwan · American restaurant", "TGIフライデーズ（台湾）· アメリカンレストラン", "TGI FRIDAYS 星期五美式餐厅", "TGI FRIDAYS 星期五美式餐廳", "TGI Fridays Taiwán · restaurante americano", "TGI Fridays Taiwan · restaurante americano", "TGI Fridays Taïwan · restaurant américain"],
      note: ["공식 음료 메뉴에 '무알코올 특제 음료(無酒精特調)' 코너", "Alcohol-free signature drinks (mocktails) on the official drinks menu", "公式ドリンクメニューにノンアル特製ドリンク（無酒精特調）", "官方饮品菜单有「无酒精特调」", "官方飲品菜單有「無酒精特調」", "Bebidas sin alcohol de la casa en la carta oficial", "Drinks sem álcool da casa no cardápio oficial", "Boissons signature sans alcool à la carte officielle"]
    },
    "Mama Shelter": {
      n: ["마마 셸터 · 호텔 레스토랑·바", "Mama Shelter · hotel restaurant & bar", "ママシェルター · ホテルのレストラン＆バー", "Mama Shelter · 酒店餐厅酒吧", "Mama Shelter · 飯店餐廳酒吧", "Mama Shelter · restaurante y bar de hotel", "Mama Shelter · restaurante e bar de hotel", "Mama Shelter · restaurant & bar d'hôtel"],
      note: ["공식 레스토랑·바 메뉴에 논알콜 맥주·무알코올 칵테일", "Alcohol-free beer and alcohol-free cocktails on the official restaurant & bar menu", "公式メニューにノンアルビール・ノンアルカクテル", "官方餐厅酒吧菜单有无醇啤酒和无酒精鸡尾酒", "官方餐廳酒吧菜單有無酒精啤酒和無酒精雞尾酒", "Cerveza y cócteles sin alcohol en la carta oficial", "Cerveja e coquetéis sem álcool no cardápio oficial", "Bière et cocktails sans alcool à la carte officielle"]
    },
    "Ellis Gourmet Burger": {
      n: ["엘리스 고메 버거 · 벨기에 버거집", "Ellis Gourmet Burger · burger restaurant", "エリス・グルメバーガー · バーガー店", "Ellis Gourmet Burger · 汉堡餐厅", "Ellis Gourmet Burger · 漢堡餐廳", "Ellis Gourmet Burger · hamburguesería", "Ellis Gourmet Burger · hamburgueria", "Ellis Gourmet Burger · restaurant de burgers"],
      note: ["공식 음료 메뉴에 논알콜 맥주 '베뎃 엑스트라 눌 0.0%'", "Alcohol-free beer Vedett Extra Null 0.0% on the official drinks menu", "公式ドリンクメニューにノンアルビール「ヴェデット・エクストラ・ヌル0.0%」", "官方饮品菜单有无醇啤酒 Vedett Extra Null 0.0%", "官方飲品菜單有無酒精啤酒 Vedett Extra Null 0.0%", "Cerveza sin alcohol Vedett Extra Null 0,0 % en la carta oficial", "Cerveja sem álcool Vedett Extra Null 0,0% no cardápio oficial", "Bière sans alcool Vedett Extra Null 0,0 % à la carte officielle"]
    },
    "Holy Cow!": {
      n: ["홀리 카우 · 스위스 버거집", "Holy Cow! · Swiss burger restaurant", "ホーリー・カウ · スイスのバーガー店", "Holy Cow! · 瑞士汉堡店", "Holy Cow! · 瑞士漢堡店", "Holy Cow! · hamburguesería suiza", "Holy Cow! · hamburgueria suíça", "Holy Cow! · burger suisse"],
      note: ["공식 메뉴에 스위스 논알콜 맥주 '발레산 상 알콜'", "Alcohol-free Swiss beer Valaisanne Sans Alcool on the official menu", "公式メニューにスイスのノンアルビール「ヴァレザンヌ・サン・アルコール」", "官方菜单有瑞士无醇啤酒 Valaisanne Sans Alcool", "官方菜單有瑞士無酒精啤酒 Valaisanne Sans Alcool", "Cerveza suiza sin alcohol Valaisanne Sans Alcool en la carta oficial", "Cerveja suíça sem álcool Valaisanne Sans Alcool no cardápio oficial", "Bière suisse sans alcool Valaisanne Sans Alcool à la carte officielle"]
    },
    "Dislicores": {
      n: ["디스리코레스 · 콜롬비아 주류 매장", "Dislicores · liquor store", "ディスリコレス · 酒屋", "Dislicores · 酒类商店", "Dislicores · 酒類商店", "Dislicores · licorera", "Dislicores · loja de bebidas", "Dislicores · caviste"],
      note: ["논알콜 맥주 코너와 무알코올 칵테일 'MIL976 0.0'을 파는 주류 매장 (매장마다 재고 다를 수 있음)", "Liquor store with a 'Cero alcohol' beer section and MIL976 0.0 alcohol-free cocktails (stock varies)", "ノンアルビール売り場とノンアルカクテル「MIL976 0.0」がある酒屋（在庫は店舗により異なる）", "有无醇啤酒专区和 MIL976 0.0 无酒精鸡尾酒的酒类商店（各店库存不同）", "有無酒精啤酒專區和 MIL976 0.0 無酒精雞尾酒的酒類商店（各店庫存不同）", "Licorera con sección de cerveza 'Cero alcohol' y cócteles MIL976 0.0 (el stock varía)", "Loja com seção de cerveja sem álcool e coquetéis MIL976 0.0 (estoque varia)", "Caviste avec rayon bières sans alcool et cocktails MIL976 0.0 (stock variable)"]
    },
    "Wine Connection": {
      n: ["와인 커넥션 · 와인숍 & 비스트로", "Wine Connection · wine shop & bistro", "ワインコネクション · ワインショップ&ビストロ", "Wine Connection · 葡萄酒商店与餐馆", "Wine Connection · 葡萄酒專賣店與餐館", "Wine Connection · vinoteca y bistró", "Wine Connection · loja de vinhos e bistrô", "Wine Connection · cave à vin et bistrot"],
      note: ["무알코올 와인을 파는 와인숍·비스트로 (매장마다 재고 다를 수 있음)", "Wine shop & bistro selling non-alcoholic wines (stock varies)", "ノンアルコールワインを扱うワインショップ&ビストロ(在庫は店舗により異なります)", "出售无醇葡萄酒的葡萄酒商店与餐馆(各店库存不同)", "販售無酒精葡萄酒的葡萄酒專賣店與餐館(各店庫存不同)", "Vinoteca y bistró con vinos sin alcohol (el stock varía)", "Loja de vinhos e bistrô com vinhos sem álcool (o estoque varia)", "Cave à vin et bistrot proposant des vins sans alcool (stock variable)"],
    },
    "Hippopotamus": {
      n: ["히포포타무스 · 프랑스 스테이크하우스", "Hippopotamus · French steakhouse", "イポポタミュス · ステーキハウス", "Hippopotamus · 法式牛排馆", "Hippopotamus · 法式牛排館", "Hippopotamus · asador francés", "Hippopotamus · churrascaria francesa", "Hippopotamus"],
      note: ["공식 메뉴에 논알콜 맥주 '1664 0.0'", "Non-alcoholic beer 1664 0.0 on the official menu", "公式メニューにノンアルコールビール「1664 0.0」", "官方菜单有无醇啤酒「1664 0.0」", "官方菜單有無酒精啤酒「1664 0.0」", "Cerveza sin alcohol 1664 0,0 en la carta oficial", "Cerveja sem álcool 1664 0.0 no cardápio oficial", "Bière sans alcool 1664 0,0° à la carte officielle"]
    }
  },
  // 직접 모은 가게의 짧은 설명(영어 원문) → 각 언어
  notes: {
    "rooftop bar with zero-abv cocktails": ["논알콜 칵테일이 있는 루프탑 바", "Rooftop bar with zero-ABV cocktails", "ノンアルカクテルのあるルーフトップバー", "有无酒精鸡尾酒的屋顶酒吧", "有無酒精雞尾酒的屋頂酒吧", "Bar en azotea con cócteles sin alcohol", "Bar no terraço com coquetéis sem álcool", "Bar en rooftop avec cocktails sans alcool"],
    "steakhouse with lo & no menu": ["저도수·논알콜 메뉴가 있는 스테이크하우스", "Steakhouse with Lo & No menu", "低アル・ノンアルメニューのあるステーキハウス", "有低酒精与无酒精菜单的牛排馆", "有低酒精與無酒精菜單的牛排館", "Asador con carta baja y sin alcohol", "Churrascaria com menu de baixo teor e sem álcool", "Steakhouse avec carte peu ou pas alcoolisée"],
    "speakeasy with na cocktails": ["논알콜 칵테일이 있는 스피크이지 바", "Speakeasy with NA cocktails", "ノンアルカクテルのあるスピークイージー", "有无酒精鸡尾酒的地下酒吧", "有無酒精雞尾酒的隱藏酒吧", "Speakeasy con cócteles sin alcohol", "Speakeasy com coquetéis sem álcool", "Speakeasy avec cocktails sans alcool"],
    "pub by the alcohol-free beer brand": ["논알콜 맥주 브랜드가 직접 운영하는 펍", "Pub by the alcohol-free beer brand", "ノンアルビールブランド直営のパブ", "无醇啤酒品牌直营酒吧", "無酒精啤酒品牌直營酒吧", "Pub de la marca de cerveza sin alcohol", "Pub da marca de cerveja sem álcool", "Pub de la marque de bière sans alcool"],
    "cocktail bar with na serves": ["논알콜 메뉴가 있는 칵테일 바", "Cocktail bar with NA serves", "ノンアルメニューのあるカクテルバー", "有无酒精饮品的鸡尾酒吧", "有無酒精飲品的雞尾酒吧", "Coctelería con opciones sin alcohol", "Bar de coquetéis com opções sem álcool", "Bar à cocktails avec options sans alcool"],
    "hotel bar with na menu": ["논알콜 메뉴가 있는 호텔 바", "Hotel bar with NA menu", "ノンアルメニューのあるホテルバー", "有无酒精菜单的酒店酒吧", "有無酒精菜單的飯店酒吧", "Bar de hotel con carta sin alcohol", "Bar de hotel com menu sem álcool", "Bar d'hôtel avec carte sans alcool"],
    "non-alcoholic distillery & bar": ["논알콜 증류소 겸 바", "Non-alcoholic distillery & bar", "ノンアルコール蒸留所&バー", "无酒精蒸馏所与酒吧", "無酒精蒸餾所與酒吧", "Destilería y bar sin alcohol", "Destilaria e bar sem álcool", "Distillerie et bar sans alcool"],
    "booze-free drinks by the harbour": ["항구 앞 논알콜 음료", "Booze-free drinks by the harbour", "港沿いでノンアルドリンク", "港边的无酒精饮品", "港邊的無酒精飲品", "Bebidas sin alcohol junto al puerto", "Bebidas sem álcool à beira do porto", "Boissons sans alcool au bord du port"],
    "non-alcoholic cocktail bar & bottle shop": ["논알콜 칵테일 바 & 바틀숍", "Non-alcoholic cocktail bar & bottle shop", "ノンアルカクテルバー&ボトルショップ", "无酒精鸡尾酒吧与饮品店", "無酒精雞尾酒吧與飲品店", "Bar de cócteles sin alcohol y tienda", "Bar de coquetéis sem álcool e loja", "Bar à cocktails et cave sans alcool"],
    "spirit-free bar & bottle shop": ["논알콜 바 & 바틀숍", "Spirit-free bar & bottle shop", "ノンアルバー&ボトルショップ", "无酒精酒吧与饮品店", "無酒精酒吧與飲品店", "Bar y tienda sin alcohol", "Bar e loja sem álcool", "Bar et cave sans alcool"],
    "fun na drink menu": ["재미있는 논알콜 음료 메뉴", "Fun NA drink menu", "楽しいノンアルドリンクメニュー", "有趣的无酒精饮品菜单", "有趣的無酒精飲品菜單", "Divertida carta sin alcohol", "Menu divertido sem álcool", "Carte sans alcool ludique"],
    "signature non-alcoholic menu": ["시그니처 논알콜 메뉴", "Signature non-alcoholic menu", "看板ノンアルメニュー", "招牌无酒精菜单", "招牌無酒精菜單", "Carta de autor sin alcohol", "Menu assinatura sem álcool", "Carte signature sans alcool"],
    "bar with na drinks & bottle shop": ["논알콜 음료 바 & 바틀숍", "Bar with NA drinks & bottle shop", "ノンアルドリンクのバー&ボトルショップ", "有无酒精饮品的酒吧与饮品店", "有無酒精飲品的酒吧與飲品店", "Bar con bebidas sin alcohol y tienda", "Bar com bebidas sem álcool e loja", "Bar avec boissons sans alcool et cave"],
    "hotel bar with na cocktails": ["논알콜 칵테일이 있는 호텔 바", "Hotel bar with NA cocktails", "ノンアルカクテルのあるホテルバー", "有无酒精鸡尾酒的酒店酒吧", "有無酒精雞尾酒的飯店酒吧", "Bar de hotel con cócteles sin alcohol", "Bar de hotel com coquetéis sem álcool", "Bar d'hôtel avec cocktails sans alcool"],
    "low & no-alcohol bar": ["저도수·논알콜 바", "Low & no-alcohol bar", "低アル・ノンアルのバー", "低酒精与无酒精酒吧", "低酒精與無酒精酒吧", "Bar de bebidas bajas y sin alcohol", "Bar de baixo teor e sem álcool", "Bar peu ou pas alcoolisé"],
    "alcohol-free & low-alcohol beers": ["논알콜·저도수 맥주", "Alcohol-free & low-alcohol beers", "ノンアル・低アルビール", "无醇与低醇啤酒", "無酒精與低酒精啤酒", "Cervezas sin y bajas en alcohol", "Cervejas sem e com baixo álcool", "Bières sans alcool et peu alcoolisées"],
    "alcohol-free cocktails with city views": ["도시 전망과 논알콜 칵테일", "Alcohol-free cocktails with city views", "街を見渡すノンアルカクテル", "俯瞰城市的无酒精鸡尾酒", "俯瞰城市的無酒精雞尾酒", "Cócteles sin alcohol con vistas", "Coquetéis sem álcool com vista da cidade", "Cocktails sans alcool avec vue sur la ville"],
    "mocktail bar (thu/fri/sun/holidays 15:00–18:00), bar after 18:00 · モクテルバー": ["목테일 바 (목·금·일·공휴일 15:00–18:00), 18시 이후 일반 바", "Mocktail bar (Thu/Fri/Sun/holidays 15:00–18:00), regular bar after 18:00", "モクテルバー(木・金・日・祝 15:00–18:00)、18時以降は通常バー", "无酒精特调吧(周四/五/日/节假日 15:00–18:00),18点后为普通酒吧", "無酒精特調吧(週四/五/日/假日 15:00–18:00),18點後為一般酒吧", "Bar de mocktails (jue/vie/dom/festivos 15:00–18:00), bar normal desde las 18:00", "Bar de mocktails (qui/sex/dom/feriados 15:00–18:00), bar normal após 18:00", "Bar à mocktails (jeu/ven/dim/fériés 15h–18h), bar classique après 18h"],
    "asia's 50 best bar that switched to a non-alcoholic cocktail menu in 2025 · 無酒精雞尾酒": ["아시아 50 베스트 바 출신, 2025년부터 논알콜 칵테일 메뉴로 전환", "Asia's 50 Best bar that switched to a non-alcoholic cocktail menu in 2025", "アジアのベストバー50入りの店、2025年からノンアルカクテル中心に", "亚洲50佳酒吧,2025年起改为无酒精鸡尾酒菜单", "亞洲50最佳酒吧,2025年起改為無酒精雞尾酒菜單", "Bar de Asia's 50 Best que pasó a cócteles sin alcohol en 2025", "Bar do Asia's 50 Best que mudou para coquetéis sem álcool em 2025", "Bar du classement Asia's 50 Best passé aux cocktails sans alcool en 2025"],
    "non-alcoholic cocktails": ["논알콜 칵테일", "Non-alcoholic cocktails", "ノンアルコールカクテル", "无酒精鸡尾酒", "無酒精雞尾酒", "Cócteles sin alcohol", "Coquetéis sem álcool", "Cocktails sans alcool"],
    "alcohol-free cocktails": ["논알콜 칵테일", "Alcohol-free cocktails", "ノンアルコールカクテル", "无酒精鸡尾酒", "無酒精雞尾酒", "Cócteles sin alcohol", "Coquetéis sem álcool", "Cocktails sans alcool"],
    "na cocktails": ["논알콜 칵테일", "Non-alcoholic cocktails", "ノンアルコールカクテル", "无酒精鸡尾酒", "無酒精雞尾酒", "Cócteles sin alcohol", "Coquetéis sem álcool", "Cocktails sans alcool"],
    "alcohol-free drinks": ["논알콜 음료", "Alcohol-free drinks", "ノンアルコールドリンク", "无酒精饮品", "無酒精飲品", "Bebidas sin alcohol", "Bebidas sem álcool", "Boissons sans alcool"],
    "mocktails": ["목테일(논알콜 칵테일)", "Mocktails", "モクテル", "无酒精特调", "無酒精特調", "Mocktails", "Mocktails", "Mocktails"],
    "mocktails on the menu": ["메뉴에 목테일", "Mocktails on the menu", "メニューにモクテル", "菜单有无酒精特调", "菜單有無酒精特調", "Mocktails en la carta", "Mocktails no cardápio", "Mocktails à la carte"],
    "cocktail bar with na menu": ["논알콜 메뉴가 있는 칵테일 바", "Cocktail bar with NA menu", "ノンアルメニューのあるカクテルバー", "有无酒精菜单的鸡尾酒吧", "有無酒精菜單的雞尾酒吧", "Coctelería con carta sin alcohol", "Bar de coquetéis com menu sem álcool", "Bar à cocktails avec carte sans alcool"],
    "non-alcoholic bottle shop": ["논알콜 전문 바틀숍", "Non-alcoholic bottle shop", "ノンアルコール専門ボトルショップ", "无酒精饮品专卖店", "無酒精飲品專賣店", "Tienda de bebidas sin alcohol", "Loja de bebidas sem álcool", "Cave sans alcool"],
    "alcohol-free bottle shop": ["논알콜 전문 바틀숍", "Alcohol-free bottle shop", "ノンアルコール専門ボトルショップ", "无酒精饮品专卖店", "無酒精飲品專賣店", "Tienda de bebidas sin alcohol", "Loja de bebidas sem álcool", "Cave sans alcool"],
    "booze-free bottle shop": ["논알콜 전문 바틀숍", "Booze-free bottle shop", "ノンアルコール専門ボトルショップ", "无酒精饮品专卖店", "無酒精飲品專賣店", "Tienda de bebidas sin alcohol", "Loja de bebidas sem álcool", "Cave sans alcool"],
    "dry drinks shop": ["논알콜 음료 가게", "Dry drinks shop", "ノンアルコールドリンクの店", "无酒精饮品店", "無酒精飲品店", "Tienda de bebidas sin alcohol", "Loja de bebidas sem álcool", "Boutique de boissons sans alcool"],
    "speakeasy with alcohol-free cocktails": ["논알콜 칵테일이 있는 스피크이지 바", "Speakeasy with alcohol-free cocktails", "ノンアルカクテルのあるスピークイージー", "有无酒精鸡尾酒的地下酒吧", "有無酒精雞尾酒的隱藏酒吧", "Speakeasy con cócteles sin alcohol", "Speakeasy com coquetéis sem álcool", "Speakeasy avec cocktails sans alcool"],
    "non-alcoholic pairings": ["논알콜 페어링", "Non-alcoholic pairings", "ノンアルコールペアリング", "无酒精餐饮搭配", "無酒精餐飲搭配", "Maridaje sin alcohol", "Harmonização sem álcool", "Accords sans alcool"],
    "non-alcoholic drink pairing": ["논알콜 페어링", "Non-alcoholic drink pairing", "ノンアルコールペアリング", "无酒精餐饮搭配", "無酒精餐飲搭配", "Maridaje sin alcohol", "Harmonização sem álcool", "Accords sans alcool"],
    "na beer and mocktails": ["논알콜 맥주와 목테일", "NA beer and mocktails", "ノンアルビールとモクテル", "无醇啤酒和无酒精特调", "無酒精啤酒和無酒精特調", "Cerveza sin alcohol y mocktails", "Cerveja sem álcool e mocktails", "Bière sans alcool et mocktails"],
    "every cocktail has a non-alcoholic version": ["모든 칵테일에 논알콜 버전이 있음", "Every cocktail has a non-alcoholic version", "全カクテルにノンアル版あり", "每款鸡尾酒都有无酒精版本", "每款雞尾酒都有無酒精版本", "Cada cóctel tiene versión sin alcohol", "Todo coquetel tem versão sem álcool", "Chaque cocktail existe sans alcool"],
    "non-alcoholic cocktail café": ["논알콜 칵테일 카페", "Non-alcoholic cocktail café", "ノンアルコールカクテルのカフェ", "无酒精鸡尾酒咖啡馆", "無酒精雞尾酒咖啡館", "Café de cócteles sin alcohol", "Café de coquetéis sem álcool", "Café de cocktails sans alcool"],
    "alcohol-free bar & café": ["논알콜 바 & 카페", "Alcohol-free bar & café", "ノンアルコールのバー&カフェ", "无酒精酒吧&咖啡馆", "無酒精酒吧&咖啡館", "Bar y café sin alcohol", "Bar e café sem álcool", "Bar & café sans alcool"],
    "low & no-alcohol cocktails": ["저도수·논알콜 칵테일", "Low & no-alcohol cocktails", "低アル・ノンアルカクテル", "低酒精与无酒精鸡尾酒", "低酒精與無酒精雞尾酒", "Cócteles bajos y sin alcohol", "Coquetéis de baixo teor e sem álcool", "Cocktails peu ou pas alcoolisés"]
  }
};
