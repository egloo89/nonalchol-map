# 해외(일본·영국·아일랜드 제외) 도시 목록. (id, cc, lat, lng, zoom, 반경km, [ko,en,ja,zh-Hans,zh-Hant,es,pt,fr])
# 반경 0 = '그 밖의 지역' 묶음. names 가 None 이면 이미 world-cities.js 에 있는 도시(배정에만 사용).
INTL_CITIES = [
    # 이미 있는 도시
    ("seoul", "KR", 37.5565, 126.978, 12, 30, None),
    ("nyc", "US", 40.728, -73.985, 12, 40, None),
    ("la", "US", 34.05, -118.3, 11, 50, None),
    ("sydney", "AU", -33.84, 151.22, 11, 40, None),
    ("toronto", "CA", 43.656, -79.39, 12, 40, None),
    # 미국
    ("us-las-vegas", "US", 36.1147, -115.1728, 12, 30, ["라스베이거스", "Las Vegas", "ラスベガス", "拉斯维加斯", "拉斯維加斯", "Las Vegas", "Las Vegas", "Las Vegas"]),
    ("us-columbus", "US", 39.9612, -82.9988, 11, 35, ["콜럼버스", "Columbus", "コロンバス", "哥伦布", "哥倫布", "Columbus", "Columbus", "Columbus"]),
    ("us-cleveland", "US", 41.4993, -81.6944, 12, 30, ["클리블랜드", "Cleveland", "クリーブランド", "克利夫兰", "克里夫蘭", "Cleveland", "Cleveland", "Cleveland"]),
    ("us-denver", "US", 39.7392, -104.9903, 12, 30, ["덴버", "Denver", "デンバー", "丹佛", "丹佛", "Denver", "Denver", "Denver"]),
    ("us-other", "US", 39.5, -98.35, 4, 0, ["미국 (그 밖의 지역)", "USA (other areas)", "アメリカ(その他)", "美国(其他地区)", "美國(其他地區)", "EE. UU. (otras zonas)", "EUA (outras áreas)", "États-Unis (autres)"]),
    # 호주
    ("au-melbourne", "AU", -37.8136, 144.9631, 11, 40, ["멜버른", "Melbourne", "メルボルン", "墨尔本", "墨爾本", "Melbourne", "Melbourne", "Melbourne"]),
    ("au-brisbane", "AU", -27.4698, 153.0251, 11, 35, ["브리즈번", "Brisbane", "ブリスベン", "布里斯班", "布里斯本", "Brisbane", "Brisbane", "Brisbane"]),
    ("au-perth", "AU", -31.9523, 115.8613, 11, 35, ["퍼스", "Perth", "パース", "珀斯", "伯斯", "Perth", "Perth", "Perth"]),
    ("au-other", "AU", -25.3, 134.0, 4, 0, ["호주 (그 밖의 지역)", "Australia (other areas)", "オーストラリア(その他)", "澳大利亚(其他地区)", "澳洲(其他地區)", "Australia (otras zonas)", "Austrália (outras áreas)", "Australie (autres)"]),
    # 아랍에미리트·태국·네덜란드
    ("ae-dubai", "AE", 25.2048, 55.2708, 11, 40, ["두바이", "Dubai", "ドバイ", "迪拜", "杜拜", "Dubái", "Dubai", "Dubaï"]),
    ("th-bangkok", "TH", 13.7563, 100.5018, 11, 40, ["방콕", "Bangkok", "バンコク", "曼谷", "曼谷", "Bangkok", "Bangkok", "Bangkok"]),
    ("nl-amsterdam", "NL", 52.3676, 4.9041, 12, 25, ["암스테르담", "Amsterdam", "アムステルダム", "阿姆斯特丹", "阿姆斯特丹", "Ámsterdam", "Amsterdã", "Amsterdam"]),
    ("nl-rotterdam", "NL", 51.9244, 4.4777, 12, 20, ["로테르담", "Rotterdam", "ロッテルダム", "鹿特丹", "鹿特丹", "Róterdam", "Roterdã", "Rotterdam"]),
    ("nl-other", "NL", 52.2, 5.3, 7, 0, ["네덜란드 (그 밖의 지역)", "Netherlands (other areas)", "オランダ(その他)", "荷兰(其他地区)", "荷蘭(其他地區)", "Países Bajos (otras zonas)", "Países Baixos (outras áreas)", "Pays-Bas (autres)"]),
]
