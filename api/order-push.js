// Vercel serverless relay: browser -> /api/order-push -> ntfy.sh
// (ntfy.sh rejects browser-origin publishes with 403, so the order push goes
// through this server-side function instead. No secrets involved.)
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") { res.status(204).end(); return; }
  if (req.method !== "POST") { res.status(405).json({ ok: false, error: "method not allowed" }); return; }
  try {
    const data = typeof req.body === "string" ? JSON.parse(req.body || "{}") : (req.body || {});
    const topic = String(data.topic || "ao-always-original-orders-9f3k7x2q").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64) || "ao-always-original-orders-9f3k7x2q";
    const message = String(data.message || "🧾 أوردر جديد من متجر Always Original").slice(0, 1000);
    const title = String(data.title || "🧾 أوردر جديد — Always Original").slice(0, 200);
    const r = await fetch("https://ntfy.sh/" + topic, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ topic, message, title, priority: 4, tags: ["shopping"] })
    });
    const ok = r.ok;
    let detail = "";
    try { detail = (await r.text()).slice(0, 200); } catch (e) {}
    res.status(ok ? 200 : 502).json({ ok, status: r.status, detail });
  } catch (e) {
    res.status(500).json({ ok: false, error: String((e && e.message) || e) });
  }
};
