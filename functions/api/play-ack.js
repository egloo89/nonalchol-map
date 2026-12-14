// 구글 플레이 '광고 없애기' 구매 확인(acknowledge) (Cloudflare Pages Function)
// - 구글 플레이는 3일 안에 구매 확인을 안 하면 자동 환불한다.
// - 비밀값(서비스 계정 키 JSON)은 Cloudflare 환경변수 GOOGLE_PLAY_SA 에만 둔다.
// - 받는 값: { sku: "remove_ads", token } → { valid: true|false }
import { json, originOk, readJson } from "../_shared.js";

const PACKAGE = "com.blackbay.nonalcoholmap";
const ALLOWED_SKUS = new Set(["remove_ads"]);
const TOKEN_RE = /^[A-Za-z0-9._-]{20,1000}$/;
let cached = { token: "", exp: 0 };

function b64url(bytes) {
  let s = typeof bytes === "string" ? btoa(unescape(encodeURIComponent(bytes))) : btoa(String.fromCharCode(...new Uint8Array(bytes)));
  return s.replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}
function pemToDer(pem) {
  const b = atob(pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, ""));
  const out = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) out[i] = b.charCodeAt(i);
  return out.buffer;
}
async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && cached.exp - 60 > now) return cached.token;
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email, scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3600,
  }));
  const key = await crypto.subtle.importKey("pkcs8", pemToDer(sa.private_key), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(header + "." + claim));
  const jwt = header + "." + claim + "." + b64url(sig);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt }),
  });
  if (!r.ok) throw new Error("token " + r.status);
  const j = await r.json();
  cached = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return cached.token;
}

export async function onRequest({ request, env }) {
  if (request.method !== "POST") return json(405, null);
  if (!originOk(request)) return json(403, null);
  let body;
  try { body = await readJson(request); } catch (e) { return json(400, null); }
  const sku = typeof body.sku === "string" ? body.sku : "";
  const token = typeof body.token === "string" ? body.token : "";
  if (!ALLOWED_SKUS.has(sku) || !TOKEN_RE.test(token)) return json(400, null);

  let sa;
  try { sa = JSON.parse(env.GOOGLE_PLAY_SA || ""); } catch (e) { sa = null; }
  if (!sa || !sa.client_email || !sa.private_key) return json(503, null);

  try {
    const at = await accessToken(sa);
    const base = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + PACKAGE +
      "/purchases/products/" + encodeURIComponent(sku) + "/tokens/" + encodeURIComponent(token);
    const g = await fetch(base, { headers: { Authorization: "Bearer " + at } });
    if (!g.ok) return json(200, { valid: false });
    const p = await g.json();
    const valid = p.purchaseState === 0; // 0 = 결제 완료
    if (valid && p.acknowledgementState === 0) {
      await fetch(base + ":acknowledge", { method: "POST", headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" }, body: "{}" });
    }
    return json(200, { valid });
  } catch (e) {
    return json(502, null);
  }
}
