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
    "Hippopotamus": {
      n: ["히포포타무스 · 프랑스 스테이크하우스", "Hippopotamus · French steakhouse", "イポポタミュス · ステーキハウス", "Hippopotamus · 法式牛排馆", "Hippopotamus · 法式牛排館", "Hippopotamus · asador francés", "Hippopotamus · churrascaria francesa", "Hippopotamus"],
      note: ["공식 메뉴에 논알콜 맥주 '1664 0.0'", "Non-alcoholic beer 1664 0.0 on the official menu", "公式メニューにノンアルコールビール「1664 0.0」", "官方菜单有无醇啤酒「1664 0.0」", "官方菜單有無酒精啤酒「1664 0.0」", "Cerveza sin alcohol 1664 0,0 en la carta oficial", "Cerveja sem álcool 1664 0.0 no cardápio oficial", "Bière sans alcool 1664 0,0° à la carte officielle"]
    }
  },
  // 직접 모은 가게의 짧은 설명(영어 원문) → 각 언어
  notes: {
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
