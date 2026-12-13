// =====================================================
// Firebase 설정 파일
// 아래 값들을 본인의 Firebase 프로젝트 설정값으로 교체하세요.
// 설정 방법: README.md 파일의 "Firebase 설정" 단계를 참고하세요.
// =====================================================

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDG15N1TK5mSKTgYsJz5huZjQWlQDbWDjM",
  authDomain: "non-alchol-map.firebaseapp.com",
  projectId: "non-alchol-map",
  storageBucket: "non-alchol-map.firebasestorage.app",
  messagingSenderId: "950373297714",
  appId: "1:950373297714:web:767553592e5913afa3562b"
};

// =====================================================
// 카카오맵 JavaScript 키
// kakao developers > 앱 > 플랫폼 키 > JavaScript 키
// =====================================================

const KAKAO_MAP_KEY = "96651efd5ec0fb0a78ea99976a5eb85f";

// =====================================================
// 카카오 로그인용 REST API 키는 여기 두지 않는다.
// 토큰 발급은 서버 함수(api/kakao-token.js)가 Vercel 환경변수
// KAKAO_REST_API_KEY / KAKAO_CLIENT_SECRET 로 처리한다.
// 브라우저는 위의 JavaScript 키(KAKAO_MAP_KEY)만 쓴다.
// =====================================================

// =====================================================
// 네이버 로그인 Client ID
// naver developers > 애플리케이션 등록 후 발급
// 발급 전까지는 빈 문자열로 두면 "준비 중"으로 표시됩니다.
// =====================================================

const NAVER_CLIENT_ID = "RhCb44eK3eolEQf4YbWm";

// =====================================================
// 운영자 계정 (이메일 원문 대신 SHA-256 지문만 저장)
// 관리자 페이지는 이 계정으로 '구글 로그인' 했을 때만 열린다.
// 가게 추가·수정·삭제·제보 승인도 firestore.rules 에서 같은 지문으로 막는다.
// 이 파일은 누구나 볼 수 있으므로 이메일 주소를 그대로 두지 않는다.
// 관리자를 추가하려면: 사이트에서 브라우저 콘솔을 열고
//   await adminEmailHash("새관리자@example.com")
// 을 실행해 나온 값을 아래 목록에 추가하고, firestore.rules 의 isOperator() 에도 같은 값을 넣어 게시한다.
// =====================================================

const ADMIN_EMAIL_HASHES = [
  "ed3c5f1ca9048078ae1cd2790fecf9d36794755403a8685f39c00d7a25ed1616", // 운영자 (구글 로그인 전용)
];

async function adminEmailHash(email) {
  const data = new TextEncoder().encode(String(email || "").trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function isAdminEmailAsync(email) {
  if (!email) return false;
  try { return ADMIN_EMAIL_HASHES.includes(await adminEmailHash(email)); } catch (e) { return false; }
}


// =====================================================
// 구글 지도 JavaScript 키 (해외 지도 world.html 전용)
// Firebase 와 같은 구글 클라우드 프로젝트(non-alchol-map)의 키. 브라우저에 공개되는 키이므로
// nonalcoholmap.com (과 옛 주소 nonalchol-map.vercel.app) 에서만 작동하도록 잠가 두었다.
// 지도 불러오기 하루 330회 상한, 월 1만 원 예산 알림 설정됨.
// =====================================================

const GOOGLE_MAPS_KEY = "AIzaSyAZhdqA2SvJj7aYGZ7po5xbV-OuH2EYOvQ";

// ─── 구글 애드센스 (사이트 승인 후 채운다) ───────────
// 게시자 ID(ca-pub-...)와 광고 단위 ID는 웹페이지에 원래 공개되는 값이라 여기 둬도 된다.
// 둘 중 하나라도 비어 있으면 광고를 띄우지 않는다 (ads.js).
window.ADSENSE_CLIENT = "ca-pub-5537150663547534";
window.ADSENSE_SLOT = "";
