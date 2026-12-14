// Cloudflare Pages Functions 공용 도우미
export function json(status, obj, extra = {}) {
  return new Response(obj === null ? null : JSON.stringify(obj), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", ...extra },
  });
}
// 우리 사이트에서 온 요청만 받는다 (다른 사이트가 대신 부르는 것 방지)
export const SITE_ORIGINS = ["https://nonalcoholmap.com", "https://nonalchol-map.vercel.app", "https://nonalchol-map.pages.dev"];
export function originOk(request) {
  return SITE_ORIGINS.includes(request.headers.get("Origin") || "");
}
export async function readJson(request, max = 4096) {
  const text = await request.text();
  if (text.length > max) throw new Error("too large");
  return JSON.parse(text || "{}");
}
