# -*- coding: utf-8 -*-
"""
가입 없이 바로 쓰는 무료 도구 페이지 (사람들이 검색하는 이름 그대로) — 8개 언어
- /{lang}/sober-day-counter/  : 금주 며칠째인지 세는 계산기 (+ 아낀 돈)
- /{lang}/dry-january/        : 1월 금주(Dry January) 체크리스트 (체크는 이 기기에만 저장)
- 각 페이지 아래 '근처 논알콜 가게 찾기' 버튼으로 지도에 보낸다.
- 건강·의학 효과는 말하지 않는다 (근거 없는 주장 금지).
사용: python3 seo-src/build_tools.py   (build_seo 를 먼저 실행하고 사이트맵에 도구 주소를 덧붙인다)
"""
import os, sys, json, datetime
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_seo as B

e, fmt, L, SITE = B.e, B.fmt, B.L, B.SITE

T = {
 "en": dict(
  c_title="Sober Day Counter – how many days alcohol-free? | NonAlcohol Map",
  c_desc="Free sober day counter: enter the day you stopped drinking and see how many days, weeks and months you've been alcohol-free, plus the money you've saved. No sign-up.",
  c_h1="Sober day counter", c_intro="Enter the day you stopped (or cut back on) drinking. We count the days for you — it stays on this device only.",
  c_start="Alcohol-free since", c_spend="What you used to spend on drinks per week (optional)", c_days="days alcohol-free",
  c_weeks="weeks", c_months="months", c_saved="saved so far",
  c_tip="Celebrating a milestone? Find a bar that serves alcohol-free drinks near you.",
  c_q1="How do I count my sober days?", c_a1="Pick the date you had your last drink. The counter shows the days since then, updated every day you come back.",
  c_q2="Is my data saved anywhere?", c_a2="Only in your own browser. Nothing is sent to our servers and no sign-up is needed.",
  d_title="Dry January checklist – 12 steps for an alcohol-free January | NonAlcohol Map",
  d_desc="A free, practical Dry January checklist: 12 simple steps to plan an alcohol-free month, from stocking alcohol-free drinks to finding alcohol-free bars near you.",
  d_h1="Dry January checklist", d_intro="12 practical steps for an alcohol-free month. Tick them off as you go — your checks stay on this device.",
  d_items=["Pick your start date and write it down", "Tell a friend or partner you're doing it", "Clear the alcohol out of your fridge", "Stock up on alcohol-free beer, wine or sparkling drinks", "Find alcohol-free bars and cafés near you", "Plan a short answer for when someone offers you a drink", "Swap your usual drinks night for a different plan", "Start a sober day counter", "Choose a reward for day 31", "Order an alcohol-free drink at your next night out", "Track the money you would have spent", "Look back at day 31: what will you keep?"],
  d_q1="What is Dry January?", d_a1="Dry January is a challenge to go without alcohol for the whole month of January.",
  d_q2="Where can I drink alcohol-free when I go out?", d_a2="NonAlcohol Map lists bars, cafés and bottle shops with alcohol-free drinks in Seoul, New York, LA, London, Sydney, Toronto and Tokyo.",
  done="{n}/{t} done", find="Find alcohol-free places near me", tools_h="Free tools", counter_name="Sober day counter", dry_name="Dry January checklist"),
 "ja": dict(
  c_title="禁酒日数カウンター – 何日お酒を飲んでいない？ | ノンアルマップ",
  c_desc="無料の禁酒日数カウンター。お酒をやめた日を入れるだけで、禁酒した日数・週数・月数と節約できたお金がわかります。登録不要。",
  c_h1="禁酒日数カウンター", c_intro="お酒をやめた（減らした）日を入れてください。日数を数えます。記録はこの端末だけに保存されます。",
  c_start="禁酒を始めた日", c_spend="1週間にお酒に使っていた金額（任意）", c_days="日 禁酒中",
  c_weeks="週", c_months="か月", c_saved="これまでに節約",
  c_tip="節目のお祝いに、近くのノンアルが飲めるお店を探してみませんか。",
  c_q1="禁酒日数はどう数えますか？", c_a1="最後にお酒を飲んだ日を選ぶと、その日からの日数を表示します。開くたびに更新されます。",
  c_q2="データはどこかに保存されますか？", c_a2="お使いのブラウザの中だけです。サーバーには送られず、登録も不要です。",
  d_title="ドライ・ジャニュアリー チェックリスト – 1月をノンアルで過ごす12のステップ | ノンアルマップ",
  d_desc="無料のドライ・ジャニュアリー（1月の禁酒）チェックリスト。ノンアルドリンクの用意から近くのノンアルバー探しまで、12の簡単なステップ。",
  d_h1="ドライ・ジャニュアリー チェックリスト", d_intro="お酒なしの1か月のための12ステップ。終わったらチェック。記録はこの端末だけに保存されます。",
  d_items=["始める日を決めて書いておく", "友だちや家族にやると伝える", "冷蔵庫のお酒を片づける", "ノンアルビール・ワイン・炭酸を用意する", "近くのノンアルバーやカフェを探す", "お酒をすすめられたときの返事を決めておく", "いつもの飲み会の日に別の予定を入れる", "禁酒日数カウンターを始める", "31日目のごほうびを決める", "次の外食でノンアルドリンクを頼む", "飲んでいたら使っていたお金を記録する", "31日目に振り返る：何を続ける？"],
  d_q1="ドライ・ジャニュアリーとは？", d_a1="1月の1か月間、お酒を飲まずに過ごすチャレンジです。",
  d_q2="外でノンアルが飲めるお店は？", d_a2="ノンアルマップに、ソウル・ニューヨーク・LA・ロンドン・シドニー・トロント・東京のノンアルが飲めるお店があります。",
  done="{n}/{t} 完了", find="近くのノンアルのお店を探す", tools_h="無料ツール", counter_name="禁酒日数カウンター", dry_name="ドライ・ジャニュアリー チェックリスト"),
 "zh-Hans": dict(
  c_title="戒酒天数计算器 – 我已经多少天没喝酒？ | 无醇地图",
  c_desc="免费戒酒天数计算器：输入停止喝酒的日期，查看已坚持的天数、周数、月数和省下的钱。无需注册。",
  c_h1="戒酒天数计算器", c_intro="输入你停止（或减少）喝酒的日期，我们帮你计算天数。记录只保存在本设备上。",
  c_start="开始戒酒的日期", c_spend="以前每周花在酒上的钱（可选）", c_days="天没喝酒",
  c_weeks="周", c_months="个月", c_saved="目前已省下",
  c_tip="想庆祝一下？找找附近能喝无醇饮品的店吧。",
  c_q1="怎么计算戒酒天数？", c_a1="选择最后一次喝酒的日期，就会显示从那天起的天数，每次打开都会更新。",
  c_q2="我的数据会保存到哪里？", c_a2="只保存在你的浏览器里，不会发送到服务器，也无需注册。",
  d_title="无酒一月（Dry January）打卡清单 – 12个步骤 | 无醇地图",
  d_desc="免费的无酒一月打卡清单：从准备无醇饮品到寻找附近的无醇酒吧，12个简单步骤帮你度过不喝酒的一月。",
  d_h1="无酒一月打卡清单", d_intro="不喝酒的一个月，12个实用步骤。完成就打勾，记录只保存在本设备上。",
  d_items=["定好开始日期并写下来", "告诉朋友或家人你要挑战", "清掉冰箱里的酒", "准备无醇啤酒、葡萄酒或气泡饮料", "找到附近的无醇酒吧和咖啡馆", "想好别人劝酒时怎么回答", "把平时喝酒的日子换成别的安排", "开始使用戒酒天数计算器", "给第31天定一个奖励", "下次聚餐点一杯无醇饮品", "记下本来会花在酒上的钱", "第31天回顾：哪些习惯要保留？"],
  d_q1="什么是无酒一月？", d_a1="无酒一月（Dry January）是整个一月不喝酒的挑战。",
  d_q2="外出时哪里能喝无醇饮品？", d_a2="无醇地图收录了首尔、纽约、洛杉矶、伦敦、悉尼、多伦多、东京提供无醇饮品的店。",
  done="已完成 {n}/{t}", find="查找附近的无醇店铺", tools_h="免费工具", counter_name="戒酒天数计算器", dry_name="无酒一月打卡清单"),
 "zh-Hant": dict(
  c_title="戒酒天數計算器 – 我已經幾天沒喝酒？ | 無酒精地圖",
  c_desc="免費戒酒天數計算器：輸入停止喝酒的日期，查看已堅持的天數、週數、月數和省下的錢。不用註冊。",
  c_h1="戒酒天數計算器", c_intro="輸入你停止（或減少）喝酒的日期，我們幫你計算天數。紀錄只存在這台裝置上。",
  c_start="開始戒酒的日期", c_spend="以前每週花在酒上的錢（選填）", c_days="天沒喝酒",
  c_weeks="週", c_months="個月", c_saved="目前已省下",
  c_tip="想慶祝一下？找找附近能喝無酒精飲品的店吧。",
  c_q1="怎麼計算戒酒天數？", c_a1="選擇最後一次喝酒的日期，就會顯示從那天起的天數，每次打開都會更新。",
  c_q2="我的資料會存在哪裡？", c_a2="只存在你的瀏覽器裡，不會傳到伺服器，也不用註冊。",
  d_title="無酒一月（Dry January）打卡清單 – 12個步驟 | 無酒精地圖",
  d_desc="免費的無酒一月打卡清單：從準備無酒精飲品到尋找附近的無酒精酒吧，12個簡單步驟陪你度過不喝酒的一月。",
  d_h1="無酒一月打卡清單", d_intro="不喝酒的一個月，12個實用步驟。完成就打勾，紀錄只存在這台裝置上。",
  d_items=["定好開始日期並寫下來", "告訴朋友或家人你要挑戰", "清掉冰箱裡的酒", "準備無酒精啤酒、葡萄酒或氣泡飲", "找到附近的無酒精酒吧和咖啡館", "想好別人勸酒時怎麼回答", "把平常喝酒的日子換成別的安排", "開始使用戒酒天數計算器", "替第31天訂一個獎勵", "下次聚餐點一杯無酒精飲品", "記下本來會花在酒上的錢", "第31天回顧：哪些習慣要保留？"],
  d_q1="什麼是無酒一月？", d_a1="無酒一月（Dry January）是整個一月不喝酒的挑戰。",
  d_q2="外出時哪裡能喝無酒精飲品？", d_a2="無酒精地圖收錄了首爾、紐約、洛杉磯、倫敦、雪梨、多倫多、東京提供無酒精飲品的店。",
  done="已完成 {n}/{t}", find="尋找附近的無酒精店家", tools_h="免費工具", counter_name="戒酒天數計算器", dry_name="無酒一月打卡清單"),
 "es": dict(
  c_title="Contador de días sin alcohol – ¿cuántos días llevo? | Mapa Sin Alcohol",
  c_desc="Contador gratis de días sin alcohol: indica el día en que dejaste de beber y mira cuántos días, semanas y meses llevas, y el dinero ahorrado. Sin registro.",
  c_h1="Contador de días sin alcohol", c_intro="Indica el día en que dejaste (o redujiste) el alcohol. Contamos los días por ti; se guarda solo en este dispositivo.",
  c_start="Sin alcohol desde", c_spend="Lo que gastabas en bebidas por semana (opcional)", c_days="días sin alcohol",
  c_weeks="semanas", c_months="meses", c_saved="ahorrado hasta ahora",
  c_tip="¿Celebras un logro? Encuentra un bar con bebidas sin alcohol cerca de ti.",
  c_q1="¿Cómo cuento mis días sin alcohol?", c_a1="Elige la fecha de tu última copa. El contador muestra los días desde entonces y se actualiza cada vez que vuelves.",
  c_q2="¿Se guardan mis datos en algún sitio?", c_a2="Solo en tu navegador. No se envía nada a nuestros servidores y no hace falta registrarse.",
  d_title="Enero seco (Dry January): lista de 12 pasos | Mapa Sin Alcohol",
  d_desc="Lista gratis y práctica para el enero seco: 12 pasos sencillos para un mes sin alcohol, desde tener bebidas sin alcohol en casa hasta encontrar bares sin alcohol cerca.",
  d_h1="Lista para el enero seco", d_intro="12 pasos prácticos para un mes sin alcohol. Márcalos al avanzar; se guardan solo en este dispositivo.",
  d_items=["Elige la fecha de inicio y apúntala", "Cuéntaselo a un amigo o a tu pareja", "Saca el alcohol de la nevera", "Ten cerveza, vino o bebidas con gas sin alcohol", "Encuentra bares y cafés sin alcohol cerca de ti", "Prepara una respuesta corta cuando te ofrezcan una copa", "Cambia tu noche de copas por otro plan", "Empieza un contador de días sin alcohol", "Elige un premio para el día 31", "Pide una bebida sin alcohol en tu próxima salida", "Anota el dinero que te habrías gastado", "Día 31: ¿qué hábitos te quedas?"],
  d_q1="¿Qué es el enero seco?", d_a1="El enero seco (Dry January) es el reto de no beber alcohol durante todo enero.",
  d_q2="¿Dónde beber sin alcohol al salir?", d_a2="Mapa Sin Alcohol reúne bares, cafés y tiendas con bebidas sin alcohol en Seúl, Nueva York, Los Ángeles, Londres, Sídney, Toronto y Tokio.",
  done="{n}/{t} hechos", find="Buscar lugares sin alcohol cerca", tools_h="Herramientas gratis", counter_name="Contador de días sin alcohol", dry_name="Lista para el enero seco"),
 "pt": dict(
  c_title="Contador de dias sem álcool – quantos dias estou sem beber? | Mapa Sem Álcool",
  c_desc="Contador grátis de dias sem álcool: informe o dia em que parou de beber e veja quantos dias, semanas e meses já foram, e quanto dinheiro economizou. Sem cadastro.",
  c_h1="Contador de dias sem álcool", c_intro="Informe o dia em que parou (ou diminuiu) o álcool. A gente conta os dias; fica salvo só neste aparelho.",
  c_start="Sem álcool desde", c_spend="Quanto você gastava com bebida por semana (opcional)", c_days="dias sem álcool",
  c_weeks="semanas", c_months="meses", c_saved="economizado até agora",
  c_tip="Comemorando uma conquista? Encontre um bar com bebidas sem álcool perto de você.",
  c_q1="Como contar meus dias sem álcool?", c_a1="Escolha a data do seu último drink. O contador mostra os dias desde então e atualiza toda vez que você volta.",
  c_q2="Meus dados ficam salvos em algum lugar?", c_a2="Só no seu navegador. Nada é enviado aos nossos servidores e não precisa de cadastro.",
  d_title="Janeiro Seco (Dry January): checklist de 12 passos | Mapa Sem Álcool",
  d_desc="Checklist grátis e prática para o Janeiro Seco: 12 passos simples para um mês sem álcool, de ter bebidas sem álcool em casa a encontrar bares sem álcool perto de você.",
  d_h1="Checklist do Janeiro Seco", d_intro="12 passos práticos para um mês sem álcool. Marque conforme avança; fica salvo só neste aparelho.",
  d_items=["Escolha a data de início e anote", "Conte para um amigo ou parceiro", "Tire o álcool da geladeira", "Tenha cerveja, vinho ou bebidas com gás sem álcool", "Encontre bares e cafés sem álcool perto de você", "Prepare uma resposta curta para quando oferecerem bebida", "Troque a noite de drinks por outro programa", "Comece um contador de dias sem álcool", "Escolha um prêmio para o dia 31", "Peça uma bebida sem álcool na próxima saída", "Anote o dinheiro que você gastaria", "Dia 31: quais hábitos você vai manter?"],
  d_q1="O que é o Janeiro Seco?", d_a1="O Janeiro Seco (Dry January) é o desafio de ficar sem álcool durante todo o mês de janeiro.",
  d_q2="Onde beber sem álcool quando saio?", d_a2="O Mapa Sem Álcool reúne bares, cafés e lojas com bebidas sem álcool em Seul, Nova York, Los Angeles, Londres, Sydney, Toronto e Tóquio.",
  done="{n}/{t} feitos", find="Encontrar lugares sem álcool perto", tools_h="Ferramentas grátis", counter_name="Contador de dias sem álcool", dry_name="Checklist do Janeiro Seco"),
 "fr": dict(
  c_title="Compteur de jours sans alcool – depuis combien de jours ? | Carte Sans Alcool",
  c_desc="Compteur gratuit de jours sans alcool : indiquez le jour où vous avez arrêté et voyez vos jours, semaines et mois sans alcool, et l'argent économisé. Sans inscription.",
  c_h1="Compteur de jours sans alcool", c_intro="Indiquez le jour où vous avez arrêté (ou réduit) l'alcool. On compte les jours pour vous ; tout reste sur cet appareil.",
  c_start="Sans alcool depuis le", c_spend="Ce que vous dépensiez en boissons par semaine (facultatif)", c_days="jours sans alcool",
  c_weeks="semaines", c_months="mois", c_saved="économisés jusqu'ici",
  c_tip="Une étape à fêter ? Trouvez un bar qui sert des boissons sans alcool près de chez vous.",
  c_q1="Comment compter mes jours sans alcool ?", c_a1="Choisissez la date de votre dernier verre. Le compteur affiche les jours depuis, mis à jour à chaque visite.",
  c_q2="Mes données sont-elles enregistrées quelque part ?", c_a2="Seulement dans votre navigateur. Rien n'est envoyé à nos serveurs et aucune inscription n'est nécessaire.",
  d_title="Dry January : la checklist en 12 étapes | Carte Sans Alcool",
  d_desc="Checklist gratuite et pratique pour le Dry January (Défi de janvier) : 12 étapes simples pour un mois sans alcool, des boissons sans alcool à la maison aux bars sans alcool près de chez vous.",
  d_h1="Checklist du Dry January", d_intro="12 étapes pratiques pour un mois sans alcool. Cochez au fur et à mesure ; tout reste sur cet appareil.",
  d_items=["Choisissez la date de départ et notez-la", "Prévenez un ami ou votre partenaire", "Videz le frigo de l'alcool", "Prévoyez bière, vin ou boissons pétillantes sans alcool", "Trouvez des bars et cafés sans alcool près de chez vous", "Préparez une réponse courte quand on vous propose un verre", "Remplacez votre soirée apéro par un autre plan", "Lancez un compteur de jours sans alcool", "Choisissez une récompense pour le 31e jour", "Commandez un verre sans alcool à votre prochaine sortie", "Notez l'argent que vous auriez dépensé", "Jour 31 : quelles habitudes garder ?"],
  d_q1="Qu'est-ce que le Dry January ?", d_a1="Le Dry January (Défi de janvier) consiste à ne pas boire d'alcool pendant tout le mois de janvier.",
  d_q2="Où boire sans alcool en sortant ?", d_a2="La Carte Sans Alcool recense des bars, cafés et boutiques sans alcool à Séoul, New York, Los Angeles, Londres, Sydney, Toronto et Tokyo.",
  done="{n}/{t} fait", find="Trouver des adresses sans alcool près de moi", tools_h="Outils gratuits", counter_name="Compteur de jours sans alcool", dry_name="Checklist du Dry January"),
 "ko": dict(
  c_title="금주 일수 계산기 – 술 끊은 지 며칠째? | 논알콜맵",
  c_desc="무료 금주 일수 계산기. 술을 끊은 날만 넣으면 금주 며칠째인지, 몇 주·몇 달인지, 아낀 돈까지 바로 보여줘요. 가입 필요 없어요.",
  c_h1="금주 일수 계산기", c_intro="술을 끊은(줄인) 날을 넣어 주세요. 며칠째인지 세어 드려요. 기록은 이 기기에만 저장돼요.",
  c_start="금주 시작한 날", c_spend="예전에 일주일 동안 술값으로 쓰던 돈 (선택)", c_days="일째 금주 중",
  c_weeks="주", c_months="개월", c_saved="지금까지 아낀 돈",
  c_tip="기념하고 싶다면, 근처 논알콜 가게에서 한잔 어때요?",
  c_q1="금주 일수는 어떻게 세나요?", c_a1="마지막으로 술을 마신 날을 고르면 그날부터 지난 날짜를 보여줘요. 다시 열 때마다 새로 계산돼요.",
  c_q2="내 기록은 어디에 저장되나요?", c_a2="내 브라우저 안에만 저장돼요. 서버로 보내지 않고, 가입도 필요 없어요.",
  d_title="드라이 재뉴어리(1월 금주) 체크리스트 – 12단계 | 논알콜맵",
  d_desc="무료 드라이 재뉴어리(1월 한 달 금주) 체크리스트. 논알콜 음료 준비부터 근처 논알콜 바 찾기까지, 술 없는 한 달을 위한 12가지 실천 단계.",
  d_h1="드라이 재뉴어리 체크리스트", d_intro="술 없는 한 달을 위한 12단계. 하나씩 체크해 보세요. 체크는 이 기기에만 저장돼요.",
  d_items=["시작 날짜를 정하고 적어 두기", "친구나 가족에게 도전한다고 말하기", "냉장고의 술 치우기", "논알콜 맥주·와인·탄산음료 채워 두기", "근처 논알콜 바와 카페 찾아 두기", "술 권할 때 할 짧은 대답 정해 두기", "늘 마시던 날에 다른 약속 잡기", "금주 일수 계산기 시작하기", "31일째 나에게 줄 선물 정하기", "다음 모임에서 논알콜 음료 주문하기", "술값으로 나갔을 돈 기록하기", "31일째 돌아보기: 무엇을 계속할까?"],
  d_q1="드라이 재뉴어리가 뭔가요?", d_a1="1월 한 달 동안 술을 마시지 않는 도전이에요.",
  d_q2="밖에서 논알콜 마실 수 있는 곳은?", d_a2="논알콜맵에 서울, 뉴욕, LA, 런던, 시드니, 토론토, 도쿄의 논알콜 가게가 모여 있어요.",
  done="{n}/{t} 완료", find="근처 논알콜 가게 찾기", tools_h="무료 도구", counter_name="금주 일수 계산기", dry_name="드라이 재뉴어리 체크리스트"),
}
CURRENCY = {"en": "USD", "ja": "JPY", "zh-Hans": "CNY", "zh-Hant": "TWD", "es": "EUR", "pt": "BRL", "fr": "EUR", "ko": "KRW"}

TOOL_CSS = """
.tool{background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin:16px 0}
.tool label{display:block;font-weight:700;font-size:14px;margin:10px 0 6px}
.tool input[type=date],.tool input[type=number]{width:100%;padding:12px;border:1px solid #cbd5e1;border-radius:12px;font-size:16px}
.big{font-size:44px;font-weight:800;color:#2563eb;line-height:1.1;margin:14px 0 2px}
.sub{color:#475569}.chk{list-style:none;padding:0;margin:0}.chk li{border-bottom:1px solid #f1f5f9}
.chk label{display:flex;gap:10px;align-items:flex-start;padding:10px 2px;font-weight:500;font-size:15px;margin:0}
.chk input{flex:0 0 20px;width:20px;height:20px;margin-top:2px}.prog{font-weight:700;color:#047857}
.find{display:block;text-align:center;background:#2563eb;color:#fff;font-weight:800;padding:14px;border-radius:999px;text-decoration:none;margin:16px 0}
"""

COUNTER_JS = """
(function(){var K='nam_sober_start',S='nam_sober_spend';var d=document.getElementById('d'),s=document.getElementById('s');
var CUR=%(cur)s,LOC=%(loc)s;
try{d.value=localStorage.getItem(K)||'';s.value=localStorage.getItem(S)||'';}catch(e){}
d.max=new Date().toISOString().slice(0,10);
function run(){try{localStorage.setItem(K,d.value);localStorage.setItem(S,s.value);}catch(e){}
var out=document.getElementById('out');if(!d.value){out.hidden=true;return;}
var start=new Date(d.value+'T00:00:00'),now=new Date();var days=Math.max(0,Math.floor((now-start)/864e5));
document.getElementById('n').textContent=days.toLocaleString(LOC);
document.getElementById('w').textContent=Math.floor(days/7).toLocaleString(LOC);
document.getElementById('m').textContent=(days/30.44).toFixed(1);
var sp=parseFloat(s.value);var sv=document.getElementById('sv');
if(sp>0){sv.hidden=false;document.getElementById('money').textContent=new Intl.NumberFormat(LOC,{style:'currency',currency:CUR,maximumFractionDigits:0}).format(sp*days/7);}else sv.hidden=true;
out.hidden=false;}
d.addEventListener('input',run);s.addEventListener('input',run);run();})();
"""

DRY_JS = """
(function(){var K='nam_dryjan';var boxes=[].slice.call(document.querySelectorAll('.chk input'));var st={};
try{st=JSON.parse(localStorage.getItem(K)||'{}')||{};}catch(e){}
var TPL=%(tpl)s;function prog(){var n=boxes.filter(function(b){return b.checked;}).length;
document.getElementById('p').textContent=TPL.replace('{n}',n).replace('{t}',boxes.length);}
boxes.forEach(function(b,i){b.checked=!!st[i];b.addEventListener('change',function(){st[i]=b.checked;try{localStorage.setItem(K,JSON.stringify(st));}catch(e){}prog();});});prog();})();
"""

LOCALE = {"en": "en-US", "ja": "ja-JP", "zh-Hans": "zh-CN", "zh-Hant": "zh-TW", "es": "es-ES", "pt": "pt-BR", "fr": "fr-FR", "ko": "ko-KR"}
TOOLS = ["sober-day-counter", "dry-january"]


def tool_url(lang, slug):
    return SITE + "/" + L[lang]["path"] + "/" + slug + "/"


def tool_page(lang, slug, title, desc, body, ld):
    t = L[lang]
    alt = "".join('<link rel="alternate" hreflang="%s" href="%s" />\n' % (L[x]["hreflang"], e(tool_url(x, slug))) for x in B.LANG_ORDER)
    alt += '<link rel="alternate" hreflang="x-default" href="%s" />\n' % e(tool_url("en", slug))
    langs = '<p class="langs">' + "".join('<a href="%s" hreflang="%s">%s</a>' % (e(tool_url(x, slug)), L[x]["hreflang"], e(B.NATIVE[x]))
                                         for x in B.LANG_ORDER if x != lang) + "</p>"
    return """<!DOCTYPE html>
<html lang="%s"><head><meta charset="UTF-8" /><script async id="adsbygoogle-js" src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5537150663547534" crossorigin="anonymous"></script><meta name="viewport" content="width=device-width, initial-scale=1" />
<title>%s</title><meta name="description" content="%s" /><link rel="canonical" href="%s" />
%s<meta property="og:type" content="website" /><meta property="og:site_name" content="%s" /><meta property="og:title" content="%s" />
<meta property="og:description" content="%s" /><meta property="og:url" content="%s" /><meta property="og:locale" content="%s" />
<meta property="og:image" content="%s/icon-512.png" /><link rel="icon" href="/icon-192.png" />
<style>%s%s</style>
%s
</head><body>%s
<footer class="wrap">%s<p>© BLACK BAY · <a href="/privacy.html">Privacy</a></p></footer></body></html>
""" % (e(t["hreflang"]), e(title), e(desc), e(tool_url(lang, slug)), alt, e(t["site"]), e(title), e(desc), e(tool_url(lang, slug)),
       t["og"], SITE, B.CSS, TOOL_CSS, "\n".join(B.jsonld(x) for x in ld), body, langs)


def header(lang, h1, intro):
    t = L[lang]
    return '<header><div class="wrap"><a class="logo" href="%s"><b>NON</b>%s</a><h1>%s</h1><p>%s</p></div></header>' % (
        e(B.url_of(lang)), e(t["site"]), e(h1), e(intro))


def build():
    urls = []
    for lang in B.LANG_ORDER:
        x = T[lang]
        find = '<a class="find" href="%s">📍 %s</a>' % (e(B.map_url(lang)), e(x["find"]))
        other = lambda slug, name: '<p><a href="%s">→ %s</a></p>' % (e(tool_url(lang, slug)), e(name))
        # 금주 일수 계산기
        qa = [(x["c_q1"], x["c_a1"]), (x["c_q2"], x["c_a2"])]
        body = header(lang, x["c_h1"], x["c_intro"]) + """<main class="wrap"><div class="tool">
<label for="d">%s</label><input type="date" id="d" />
<label for="s">%s</label><input type="number" id="s" min="0" inputmode="decimal" />
<div id="out" hidden><p class="big"><span id="n">0</span></p><p class="sub">%s · <span id="w">0</span> %s · <span id="m">0</span> %s</p>
<p class="sub" id="sv" hidden>💰 <b id="money"></b> %s</p></div></div>
<p>%s</p>%s%s%s</main><script>%s</script>""" % (
            e(x["c_start"]), e(x["c_spend"]), e(x["c_days"]), e(x["c_weeks"]), e(x["c_months"]), e(x["c_saved"]),
            e(x["c_tip"]), find, B.faq_html(L[lang], qa), other("dry-january", x["dry_name"]),
            COUNTER_JS % dict(cur=json.dumps(CURRENCY[lang]), loc=json.dumps(LOCALE[lang])))
        ld = [{"@context": "https://schema.org", "@type": "WebApplication", "name": x["c_h1"], "url": tool_url(lang, "sober-day-counter"),
               "applicationCategory": "HealthApplication", "operatingSystem": "Any", "inLanguage": L[lang]["hreflang"],
               "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}}, B.faq_ld(qa)]
        B.write("%s/sober-day-counter/index.html" % L[lang]["path"], tool_page(lang, "sober-day-counter", x["c_title"], x["c_desc"], body, ld))
        # 드라이 재뉴어리 체크리스트
        qa = [(x["d_q1"], x["d_a1"]), (x["d_q2"], x["d_a2"])]
        items = "".join('<li><label><input type="checkbox" /> <span>%s</span></label></li>' % e(i) for i in x["d_items"])
        body = header(lang, x["d_h1"], x["d_intro"]) + """<main class="wrap"><div class="tool"><p class="prog" id="p"></p>
<ul class="chk">%s</ul></div>%s%s%s</main><script>%s</script>""" % (
            items, find, B.faq_html(L[lang], qa), other("sober-day-counter", x["counter_name"]),
            DRY_JS % dict(tpl=json.dumps(x["done"], ensure_ascii=False)))
        ld = [{"@context": "https://schema.org", "@type": "HowTo", "name": x["d_h1"], "inLanguage": L[lang]["hreflang"],
               "step": [{"@type": "HowToStep", "position": i + 1, "text": s} for i, s in enumerate(x["d_items"])]}, B.faq_ld(qa)]
        B.write("%s/dry-january/index.html" % L[lang]["path"], tool_page(lang, "dry-january", x["d_title"], x["d_desc"], body, ld))
        urls += [(lang, s) for s in TOOLS]

    # 허브 페이지에 도구 링크 넣기
    for lang in B.LANG_ORDER:
        x = T[lang]
        p = os.path.join(B.ROOT, L[lang]["path"], "index.html")
        s = open(p, encoding="utf-8").read()
        block = '<h2>%s</h2><ul class="cities"><li><a href="%s">%s</a></li><li><a href="%s">%s</a></li></ul>' % (
            e(x["tools_h"]), e(tool_url(lang, "sober-day-counter")), e(x["counter_name"]),
            e(tool_url(lang, "dry-january")), e(x["dry_name"]))
        s = s.replace('<h2>%s</h2>' % e(L[lang]["faq_h2"]), block + '<h2>%s</h2>' % e(L[lang]["faq_h2"]), 1)
        open(p, "w", encoding="utf-8").write(s)

    # 사이트맵에 덧붙이기
    sm = os.path.join(B.ROOT, "sitemap.xml")
    s = open(sm, encoding="utf-8").read()
    today = datetime.date.today().isoformat()
    add = []
    for lang, slug in urls:
        alts = "".join('\n    <xhtml:link rel="alternate" hreflang="%s" href="%s"/>' % (L[y]["hreflang"], tool_url(y, slug)) for y in B.LANG_ORDER)
        alts += '\n    <xhtml:link rel="alternate" hreflang="x-default" href="%s"/>' % tool_url("en", slug)
        add.append("  <url><loc>%s</loc><lastmod>%s</lastmod><priority>0.7</priority>%s\n  </url>" % (tool_url(lang, slug), today, alts))
    s = s.replace("</urlset>", "\n".join(add) + "\n</urlset>")
    open(sm, "w", encoding="utf-8").write(s)
    # llms.txt
    lp = os.path.join(B.ROOT, "llms.txt")
    s = open(lp, encoding="utf-8").read()
    s = s.replace("## App", "## Free tools\n- [Sober day counter](%s)\n- [Dry January checklist](%s)\n\n## App" % (
        tool_url("en", "sober-day-counter"), tool_url("en", "dry-january")))
    open(lp, "w", encoding="utf-8").write(s)
    print("tool pages:", len(urls))


if __name__ == "__main__":
    B.build()
    build()
