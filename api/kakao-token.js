// 카카오 로그인 토큰 교환 (Vercel 서버 함수)
//
// 카카오 문서: 인가 코드 → 토큰 요청은 REST API 키(+ 클라이언트 시크릿)로 '서버에서' 해야 한다.
// 그래서 REST 키와 시크릿은 코드/저장소에 두지 않고 Vercel 환경변수에만 둔다.
//   KAKAO_REST_API_KEY   : 카카오 콘솔 > 앱 키 > REST API 키
//   KAKAO_CLIENT_SECRET  : 카카오 콘솔 > 보안 > Client Secret (활성화 필수, 없으면 함수가 동작하지 않는다)
//
// 브라우저는 JavaScript 키로 Kakao.Auth.authorize() 만 하고, 받은 인가 코드를 여기로 보낸다.
// 응답으로는 로그인에 필요한 최소한의 프로필과 액세스 토큰만 돌려준다.

// 새 주소(nonalcoholmap.com)와 옛 주소(옮기는 동안만) 둘 다 받는다
const SITE_ORIGINS = ["https://nonalcoholmap.com", "https://nonalchol-map.vercel.app"];
// 카카오 콘솔에 등록된 Redirect URI 와 같아야 한다
const ALLOWED_REDIRECTS = new Set(SITE_ORIGINS.flatMap((o) => [o + "/", o + "/index.html"]));

function readBody(req) {
  const body = req.body;
  if (body && typeof body === "object") return body;
  if (typeof body === "string") {
    try { return JSON.parse(body); } catch (e) { return {}; }
  }
  return {};
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");

  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "method_not_allowed" });
  }

  // 우리 사이트에서 온 요청만 받는다 (다른 사이트가 이 함수를 대신 부르는 것 방지)
  const origin = req.headers.origin || "";
  if (!SITE_ORIGINS.includes(origin)) {
    return res.status(403).json({ error: "forbidden_origin" });
  }

  const restKey = process.env.KAKAO_REST_API_KEY;
  const clientSecret = process.env.KAKAO_CLIENT_SECRET;
  // 예전 REST 키가 공개 저장소 기록에 남아 있으므로, 클라이언트 시크릿까지 있어야만 동작한다
  if (!restKey || !clientSecret) {
    return res.status(503).json({ error: "not_configured" });
  }

  let body;
  try { body = readBody(req); } catch (e) {
    return res.status(400).json({ error: "invalid_body" });
  }
  const code = typeof body.code === "string" ? body.code : "";
  const redirectUri = typeof body.redirectUri === "string" ? body.redirectUri : "";
  if (!code || code.length > 1024 || !/^[A-Za-z0-9._~-]+$/.test(code)) {
    return res.status(400).json({ error: "invalid_code" });
  }
  if (!ALLOWED_REDIRECTS.has(redirectUri)) {
    return res.status(400).json({ error: "invalid_redirect_uri" });
  }

  try {
    const params = new URLSearchParams({
      grant_type: "authorization_code",
      client_id: restKey,
      redirect_uri: redirectUri,
      code,
    });
    params.set("client_secret", clientSecret);

    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
      body: params,
    });
    const token = await tokenRes.json().catch(() => ({}));
    if (!token.access_token) {
      // 카카오 오류 내용은 서버 로그에만 남기고, 브라우저에는 코드만 돌려준다
      console.error("kakao token error", tokenRes.status, token.error, token.error_code);
      return res.status(400).json({ error: "token_failed" });
    }

    const meRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: "Bearer " + token.access_token },
    });
    const me = await meRes.json().catch(() => ({}));
    if (!me || !me.id) {
      console.error("kakao user/me error", meRes.status);
      return res.status(400).json({ error: "profile_failed" });
    }

    const profile = (me.kakao_account && me.kakao_account.profile) || {};
    const props = me.properties || {};
    return res.status(200).json({
      accessToken: token.access_token,
      profile: {
        id: String(me.id),
        nickname: String(profile.nickname || props.nickname || "카카오사용자").slice(0, 50),
        photoURL: (() => {
          const u = String(profile.thumbnail_image_url || profile.profile_image_url || props.thumbnail_image || props.profile_image || "");
          return /^https:\/\//.test(u) ? u.slice(0, 500) : ""; // https 이미지 주소만
        })(),
        email: String((me.kakao_account && me.kakao_account.email) || "").slice(0, 200),
      },
    });
  } catch (e) {
    console.error("kakao login server error", e && e.message);
    return res.status(502).json({ error: "upstream_failed" });
  }
};
