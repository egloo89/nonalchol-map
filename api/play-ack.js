// =====================================================
// 구글 플레이 '광고 없애기' 구매 확인(acknowledge) 서버 함수 (Vercel)
// - 구글 플레이는 3일 안에 구매 확인을 안 하면 자동 환불한다.
// - 비밀값(서비스 계정 키)은 저장소에 두지 않고 Vercel 환경변수 GOOGLE_PLAY_SA 에만 둔다.
// - 받는 값: { sku: "remove_ads", token: "<purchaseToken>" } → { valid: true|false }
// =====================================================
const crypto = require("crypto");

const PACKAGE = "com.blackbay.nonalcoholmap";
const ALLOWED_SKUS = new Set(["remove_ads"]);
const ALLOWED_ORIGINS = new Set(["https://nonalcoholmap.com", "https://nonalchol-map.vercel.app"]);
const TOKEN_RE = /^[A-Za-z0-9._-]{20,1000}$/;

let cached = { token: "", exp: 0 };

function b64url(buf) {
  return Buffer.from(buf).toString("base64").replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function accessToken(sa) {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && cached.exp - 60 > now) return cached.token;
  const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/androidpublisher",
    aud: "https://oauth2.googleapis.com/token",
    iat: now, exp: now + 3600
  }));
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(header + "." + claim);
  const jwt = header + "." + claim + "." + b64url(signer.sign(sa.private_key));
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: jwt })
  });
  if (!r.ok) throw new Error("token " + r.status);
  const j = await r.json();
  cached = { token: j.access_token, exp: now + (j.expires_in || 3600) };
  return cached.token;
}

async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = "";
  for await (const chunk of req) { raw += chunk; if (raw.length > 4096) throw new Error("too large"); }
  return JSON.parse(raw || "{}");
}

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.statusCode = 405; return res.end(); }
  if (!ALLOWED_ORIGINS.has(req.headers.origin || "")) { res.statusCode = 403; return res.end(); }

  let body;
  try { body = await readBody(req); } catch (e) { res.statusCode = 400; return res.end(); }
  const sku = typeof body.sku === "string" ? body.sku : "";
  const token = typeof body.token === "string" ? body.token : "";
  if (!ALLOWED_SKUS.has(sku) || !TOKEN_RE.test(token)) { res.statusCode = 400; return res.end(); }

  let sa;
  try { sa = JSON.parse(process.env.GOOGLE_PLAY_SA || ""); } catch (e) { sa = null; }
  if (!sa || !sa.client_email || !sa.private_key) { res.statusCode = 503; return res.end(); }

  try {
    const at = await accessToken(sa);
    const base = "https://androidpublisher.googleapis.com/androidpublisher/v3/applications/" + PACKAGE +
      "/purchases/products/" + encodeURIComponent(sku) + "/tokens/" + encodeURIComponent(token);
    const g = await fetch(base, { headers: { Authorization: "Bearer " + at } });
    if (!g.ok) { res.statusCode = 200; res.setHeader("Content-Type", "application/json"); return res.end(JSON.stringify({ valid: false })); }
    const p = await g.json();
    const valid = p.purchaseState === 0; // 0 = 결제 완료
    if (valid && p.acknowledgementState === 0) {
      await fetch(base + ":acknowledge", {
        method: "POST",
        headers: { Authorization: "Bearer " + at, "Content-Type": "application/json" },
        body: "{}"
      });
    }
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    return res.end(JSON.stringify({ valid }));
  } catch (e) {
    res.statusCode = 502;
    return res.end();
  }
};
