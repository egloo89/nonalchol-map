// 해외 지도 도시 목록 (지도 도시 버튼, 검색, 검색용 도시 페이지가 모두 이 파일을 쓴다)
// id: 주소에 쓰는 영문 소문자, cc: 나라 코드(ISO 2자리), n: 언어별 이름 [ko, en, ja, zh-Hans, zh-Hant, es, pt, fr]
// tz: 휴대폰 시간대로 가까운 도시를 고를 때 쓴다 (없어도 됨)
window.WORLD_CITIES = [
 { id: "seoul", cc: "KR", lat: 37.5565, lng: 126.978, zoom: 12, tz: ["Asia/Seoul"], n: ["서울", "Seoul", "ソウル", "首尔", "首爾", "Seúl", "Seul", "Séoul"] },
 { id: "nyc", cc: "US", lat: 40.728, lng: -73.985, zoom: 12, tz: ["America/New_York"], n: ["뉴욕", "New York", "ニューヨーク", "纽约", "紐約", "Nueva York", "Nova York", "New York"] },
 { id: "la", cc: "US", lat: 34.05, lng: -118.3, zoom: 11, tz: ["America/Los_Angeles"], n: ["LA", "Los Angeles", "ロサンゼルス", "洛杉矶", "洛杉磯", "Los Ángeles", "Los Angeles", "Los Angeles"] },
 { id: "london", cc: "GB", lat: 51.513, lng: -0.12, zoom: 12, tz: ["Europe/London"], n: ["런던", "London", "ロンドン", "伦敦", "倫敦", "Londres", "Londres", "Londres"] },
 { id: "sydney", cc: "AU", lat: -33.84, lng: 151.22, zoom: 11, tz: ["Australia/Sydney"], n: ["시드니", "Sydney", "シドニー", "悉尼", "雪梨", "Sídney", "Sydney", "Sydney"] },
 { id: "toronto", cc: "CA", lat: 43.656, lng: -79.39, zoom: 12, tz: ["America/Toronto"], n: ["토론토", "Toronto", "トロント", "多伦多", "多倫多", "Toronto", "Toronto", "Toronto"] },
 { id: "tokyo", cc: "JP", lat: 35.672, lng: 139.72, zoom: 12, tz: ["Asia/Tokyo"], n: ["도쿄", "Tokyo", "東京", "东京", "東京", "Tokio", "Tóquio", "Tokyo"] },
];
