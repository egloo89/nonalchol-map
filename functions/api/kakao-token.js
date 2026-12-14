// 카카오 로그인 토큰 교환 (Cloudflare Pages Function)
// 비밀값은 저장소에 두지 않고 Cloudflare 환경변수(암호화)에만 둔다.
//   KAKAO_REST_API_KEY, KAKAO_CLIENT_SECRET
import { json, originOk, readJson, SITE_ORIGINS } from "../_shared.js";

// 카카오 콘솔에 등록된 Redirect URI 와 같아야 한다
const ALLOWED_REDIRECTS = new Set(SITE_ORIGINS.flatMap((o) => [o + "/", o + "/index.html"]));

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json(405, { error: "method_not_allowed" }, { Allow: "POST" });
  if (!originOk(request)) return json(403, { error: "forbidden_origin" });

  const restKey = env.KAKAO_REST_API_KEY;
  const clientSecret = env.KAKAO_CLIENT_SECRET;
  // 예전 REST 키가 공개 저장소 기록에 남아 있으므로, 클라이언트 시크릿까지 있어야만 동작한다
  if (!restKey || !clientSecret) return json(503, { error: "not_configured" });

  let body;
  try { body = await readJson(request); } catch (e) { return json(400, { error: "invalid_body" }); }
  const code = typeof body.code === "string" ? body.code : "";
  const redirectUri = typeof body.redirectUri === "string" ? body.redirectUri : "";
  if (!code || code.length > 1024 || !/^[A-Za-z0-9._~-]+$/.test(code)) return json(400, { error: "invalid_code" });
  if (!ALLOWED_REDIRECTS.has(redirectUri)) return json(400, { error: "invalid_redirect_uri" });

  try {
    const params = new URLSearchParams({ grant_type: "authorization_code", client_id: restKey, redirect_uri: redirectUri, code });
    params.set("client_secret", clientSecret);
    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
      body: params,
    });
    const token = await tokenRes.json().catch(() => ({}));
    if (!token.access_token) {
      console.error("kakao token error", tokenRes.status, token.error, token.error_code);
      return json(400, { error: "token_failed" });
    }
    const meRes = await fetch("https://kapi.kakao.com/v2/user/me", { headers: { Authorization: "Bearer " + token.access_token } });
    const me = await meRes.json().catch(() => ({}));
    if (!me || !me.id) {
      console.error("kakao user/me error", meRes.status);
      return json(400, { error: "profile_failed" });
    }
    const profile = (me.kakao_account && me.kakao_account.profile) || {};
    const props = me.properties || {};
    const photo = String(profile.thumbnail_image_url || profile.profile_image_url || props.thumbnail_image || props.profile_image || "");
    return json(200, {
      accessToken: token.access_token,
      profile: {
        id: String(me.id),
        nickname: String(profile.nickname || props.nickname || "카카오사용자").slice(0, 50),
        photoURL: /^https:\/\//.test(photo) ? photo.slice(0, 500) : "",
        email: String((me.kakao_account && me.kakao_account.email) || "").slice(0, 200),
      },
    });
  } catch (e) {
    console.error("kakao login server error", e && e.message);
    return json(502, { error: "upstream_failed" });
  }
}
