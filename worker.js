// وسيط CORS خاص — لأداة استخراج ملفات ألعاب AppCreator24
// طريقة النشر (دقيقتين، مجاناً):
// 1) افتح https://dash.cloudflare.com وسجّل دخول
// 2) من القائمة: Workers & Pages ← Create ← Create Worker
// 3) اختر أي اسم (مثلاً my-game-proxy) واضغط Deploy
// 4) اضغط Edit code، امسح الكود الموجود والصق هذا الملف كله مكانه، ثم Deploy
// 5) انسخ رابط الـ Worker (مثلاً https://my-game-proxy.you.workers.dev)
//    والصقه في إعدادات الأداة بالشكل: https://my-game-proxy.you.workers.dev/?url=
//
// الاستخدام: GET https://<worker>/?url=<الرابط المراد جلبه>
// يعيد المحتوى كما هو مع ترويسات CORS مفتوحة، ويدعم الملفات الثنائية (صور/صوت).

export default {
  async fetch(request) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "*",
    };
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }
    const target = new URL(request.url).searchParams.get("url");
    if (!target) {
      return new Response("Missing ?url= parameter", { status: 400, headers: cors });
    }
    let url;
    try {
      url = new URL(target);
    } catch {
      return new Response("Invalid url", { status: 400, headers: cors });
    }
    if (!/^https?:$/.test(url.protocol)) {
      return new Response("Only http/https allowed", { status: 400, headers: cors });
    }
    const res = await fetch(url.toString(), {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" },
      redirect: "follow",
    });
    const headers = new Headers(cors);
    const ct = res.headers.get("content-type");
    if (ct) headers.set("content-type", ct);
    return new Response(res.body, { status: res.status, headers });
  },
};
