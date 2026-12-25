// İletişim formu: gelen mesajı Resend ile info@ adresine e-posta olarak gönderir.
// Anahtar kodda durmaz; Cloudflare Pages'teki RESEND_API_KEY gizli değişkeninden okunur.
const ALICI = "info@alibaydijital.com";
const GONDEREN = "alibaydijital form <form@alibaydijital.com>";

const yanit = (durum, govde) => Response.json(govde, { status: durum });
const temizle = (v, sinir) => (typeof v === "string" ? v.trim().slice(0, sinir) : "");

export async function onRequestPost({ request, env }) {
  // Başka sitelerden gönderimi reddet
  const kaynak = request.headers.get("Origin");
  if (kaynak && kaynak !== new URL(request.url).origin) return yanit(403, { ok: false });

  let veri;
  try { veri = await request.json(); } catch { return yanit(400, { ok: false }); }
  if (!veri || typeof veri !== "object") return yanit(400, { ok: false });

  // Gizli tuzak alanını yalnızca botlar doldurur
  if (veri.web) return yanit(200, { ok: true });

  const ad = temizle(veri.ad, 80).replace(/\s+/g, " ");
  const iletisim = temizle(veri.iletisim, 120);
  const isletme = temizle(veri.isletme, 120);
  const not = temizle(veri.not, 3000);
  if (!ad || !iletisim || !not) return yanit(400, { ok: false });
  if (!env.RESEND_API_KEY) return yanit(503, { ok: false });

  const eposta = {
    from: GONDEREN,
    to: [ALICI],
    subject: `Site formu: ${ad}`,
    text: `Ad: ${ad}\nTelefon / e-posta: ${iletisim}\nİşletme: ${isletme || "-"}\n\n${not}`,
  };
  if (/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(iletisim)) eposta.reply_to = iletisim;

  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify(eposta),
  });
  if (!r.ok) {
    console.log("Resend hatası", r.status);
    return yanit(502, { ok: false });
  }
  return yanit(200, { ok: true });
}
