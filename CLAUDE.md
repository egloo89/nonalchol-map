# 논알콜맵 — 작업 규칙

정적 사이트(Cloudflare Pages, `main` 브랜치 자동 배포, 빌드 `bash scripts/cf-build.sh` → `dist/`) + Firebase(Firestore, Auth)를 브라우저에서 직접 쓰는 구조다. 서버가 없으므로 **데이터 보안은 전부 `firestore.rules`가 책임진다.** 이 저장소는 공개(public)다.

## 보안 규칙 (모든 변경에 적용)

운영자 지시: 앞으로 만드는 모든 서비스에 아래 보안 기준을 적용한다.

### 배포 전 보안 점검
- 기능을 추가하거나 출시하기 전에 `.claude/skills/security-audit` 스킬(Cloudflare security-audit-skill, MIT)로 점검한다.
  - 전체 점검: "이 코드 전체 보안 감사하고 보고서 만들어줘" (security audit this codebase)
  - 찾는 AI와 검증하는 AI를 분리하고, 검증을 통과한 것만 고친다.
  - 배포된 실제 사이트·API를 공격하듯 시험하지 않는다. 소스와 로컬 테스트로만 확인한다.
- `firestore.rules`를 바꾸면 Firebase 에뮬레이터로 허용/차단 테스트를 돌린 뒤 운영자에게 콘솔 게시를 요청한다. (규칙은 저장소 파일이 아니라 Firebase 콘솔에서 게시해야 적용된다.)

### 지켜야 할 원칙
1. **권한은 규칙에서 막는다.** 화면에서 버튼을 숨기는 것은 보안이 아니다. 쓰기·삭제·관리 기능은 `firestore.rules`에서 운영자(`isOperator()`)만 허용한다.
2. **누구나 쓸 수 있는 컬렉션은 필드·타입·길이를 검증한다.** (`reports`: `keys().hasOnly`, 문자열·숫자·배열 타입, 길이 제한, `status == 'pending'`)
3. **외부 입력은 화면에 넣기 전에 이스케이프한다.** `innerHTML`·템플릿 문자열에 넣는 값은 `escapeHtml`/`h()`를 거치고, `onclick="...'${값}'..."`처럼 속성 안 자바스크립트 문자열에 사용자 데이터를 넣지 않는다 (`data-*` 속성 + 이벤트 위임 사용).
4. **비밀값을 클라이언트·저장소에 넣지 않는다.** 공개 저장소라 커밋 기록까지 영구히 남는다. 브라우저용으로 공개해도 되는 값(Firebase 웹 설정, 도메인 제한된 카카오 JS 키)과 그 자체로 권한이 되는 값(REST/서버 키, client secret)을 구분한다.
   - 서버에서만 써야 하는 키는 `functions/` 의 Cloudflare Pages Functions + **Cloudflare 환경변수(Secret)**로만 쓴다. (예: 카카오 로그인 토큰 발급 → `functions/api/kakao-token.js`, `KAKAO_REST_API_KEY` / `KAKAO_CLIENT_SECRET`; 결제 확인 → `functions/api/play-ack.js`, `GOOGLE_PLAY_SA`)
   - Firebase 웹 API 키는 공개용이지만 Google Cloud 콘솔에서 **HTTP 리퍼러 제한**(사이트 주소 + `non-alchol-map.firebaseapp.com`)을 걸어 둔다.
5. **개인정보(이메일 등)를 소스에 원문으로 두지 않는다.** 운영자 확인은 이메일 SHA-256 지문(`ADMIN_EMAIL_HASHES`, `isOperator()`)으로 한다.
6. **보안 헤더는 `_headers`에서 관리한다.** (클릭재킹 방지 등)
7. **사이트에 올라가면 안 되는 파일**(작업 문서, 규칙 원본 등)은 `scripts/cf-build.sh`의 제외 목록에 넣는다. (`dist/`에 복사되지 않으면 사이트에 안 올라간다)

## 작업 습관
- 변경 후 `node --check`로 문법 확인, Playwright로 휴대폰 폭(360~412px)과 PC에서 화면 확인.
- 커밋 후 `claude/fix-map-display-UCjtM`와 `main` 둘 다 푸시하고, 실제 사이트에 반영됐는지 확인한다.
- 사용자(운영자)에게는 쉬운 한국어로 보고한다.
