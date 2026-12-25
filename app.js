const WA = "905436583489";
const $ = (s) => document.querySelector(s);
const waLink = (text) => `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;

/* Menü */
const menuBtn = $(".menu-btn"), menu = $("#menu");
const setMenu = (open) => { menu.classList.toggle("open", open); menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });

/* İhtiyaç analizi */
const SEKTORLER = ["Güzellik salonu", "Diş kliniği", "Kurs merkezi", "Spor salonu", "Veteriner", "Diyetisyen", "Araç filosu", "Diğer"];
const SORUNLAR = [
  ["Randevuya gelmeyen oluyor", "Hatırlatma listesi", "Yarının randevuları için hazır WhatsApp mesajı."],
  ["Mesajlara geç dönüyoruz", "Hazır cevaplar", "Sık sorulanlar için tek tuşla açılan metinler."],
  ["Seans, aidat ya da borç karışıyor", "Kişi kartı ve kasa", "Kalan seans, ödeme ve borç tek kartta."],
  ["Eski müşteriyi aramayı unutuyoruz", "Geri çağırma listesi", "Zamanı gelenler listelenir, izinli kişilere mesaj hazırlanır."],
  ["İnternette bizi bulan yok", "Web sitesi", "Hizmet, adres, saat ve tek dokunuşla iletişim."],
  ["Kayıtlar defterde ve telefonda dağınık", "Tek ekran kayıt takibi", "Arama, yedek alma ve düzenli liste."],
];
const radio = (name, i) => `<label><input type="radio" name="sektor" value="${name}"${i === 0 ? " checked" : ""}><span>${name}</span></label>`;
$("#sektorler .chips").insertAdjacentHTML("beforeend",SEKTORLER.map(radio).join(""));
$("#sorunlar").insertAdjacentHTML("beforeend", SORUNLAR.map(([s], i) => `<label><input type="checkbox" value="${i}">${s}</label>`).join(""));

function analiz() {
  const sektor = $("#sektorler input:checked").value;
  const secili = [...document.querySelectorAll("#sorunlar input:checked")].map((c) => SORUNLAR[+c.value]);
  const link = $("#oneri-wa");
  link.hidden = !secili.length;
  if (!secili.length) {
    $("#oneri").innerHTML = "<li><span>En az bir aksayan iş işaretleyin.</span></li>";
    return;
  }
  $("#oneri").innerHTML = secili.map(([, ad, aciklama]) => `<li><b>${ad}</b><span>${aciklama}</span></li>`).join("");
  link.href = waLink(`Merhaba, sitenizden yazıyorum.\nSektör: ${sektor}\nAksayan işler:\n${secili.map(([s]) => "- " + s).join("\n")}\nGörüşebilir miyiz?`);
}
$("#analiz").addEventListener("change", analiz);
analiz();

/* Demolar */
const body = $("#demo-body"), msg = $("#phone-msg"), to = $("#phone-to"), send = $("#phone-send"), info = $("#phone-info");

function show(name, text) {
  to.textContent = name ? `WhatsApp: ${name}` : "WhatsApp";
  msg.textContent = text;
  send.disabled = !text;
  send.removeAttribute("aria-disabled");
  $(".phone").classList.remove("gitti");
  info.textContent = text ? "" : "Demodaki bir düğmeye basın, mesaj burada hazırlansın.";
}
send.addEventListener("click", () => {
  if (send.getAttribute("aria-disabled") === "true") return;
  /* disabled yerine aria-disabled: klavye odağı kaybolmasın */
  send.setAttribute("aria-disabled", "true");
  $(".phone").classList.add("gitti");
  info.textContent = "Bu bir demo, mesaj gönderilmedi. Gerçek programda WhatsApp açılır ve gönder tuşuna siz basarsınız.";
});

const row = (time, name, detail, acts) =>
  `<div class="row"><div class="who">${time ? `<time>${time}</time>` : ""}<div><b>${name}</b><small>${detail}</small></div></div><div class="acts">${acts}</div></div>`;
const btn = (label, act, i, extra = "") => `<button type="button" class="mini" data-act="${act}" data-i="${i}" ${extra}>${label}</button>`;

const DEMOS = {
  guzellik: {
    title: "Salonun günü",
    note: "Hatırlatın, gelen müşterinin seansını düşün, bakım zamanı geleni çağırın. GuzellikPro programımızın küçük bir örneği.",
    data: () => [
      { t: "09:30", n: "Elif K.", s: "Cilt bakımı", used: 1, total: 4 },
      { t: "11:00", n: "Merve A.", s: "Lazer epilasyon", used: 2, total: 8 },
      { t: "13:30", n: "Selin T.", s: "Protez tırnak" },
    ],
    render: (d) => d.map((r, i) => row(r.t, r.n,
      r.total ? `${r.s}, kullanılan ${r.used} / ${r.total} seans` : r.s,
      btn("Hatırlat", "remind", i) + btn(r.came ? "Geldi ✓" : "Geldi", "came", i, `aria-pressed="${!!r.came}"`))).join("")
      + row("", "Derya Ö.", "Kaş tasarımı, son geliş 5 hafta önce", btn("Bakıma çağır", "recall", 0)),
    act: {
      remind: (r) => show(r.n, `Merhaba ${r.n}, ${r.t} ${r.s.toLocaleLowerCase("tr")} randevunuzu hatırlatmak istedik. Gelebilecek misiniz?`),
      came: (r) => {
        r.came = !r.came;
        if (r.total) r.used += r.came ? 1 : -1;
        show(r.n, r.came && r.total ? `Merhaba ${r.n}, bugünkü seansınız işlendi. Paketinizde ${r.total - r.used} seans kaldı.` : "");
      },
      recall: () => show("Derya Ö.", "Merhaba Derya Hanım, son kaş tasarımınızın üzerinden 5 hafta geçti. Bu hafta uygun saatlerimizi yazalım mı?"),
    },
  },
  dis: {
    title: "Klinik paneli",
    note: "Randevu, 6 aylık kontrol ve ödeme hatırlatması. DentaKlinik programımızın küçük bir örneği.",
    data: () => [
      { t: "10:00", n: "Ahmet Y.", s: "Yarın, dolgu, Dr. Ece", k: "Hatırlat", m: "Merhaba Ahmet Bey, yarın saat 10:00 randevunuzu hatırlatırız. Gelemeyecekseniz lütfen bize yazın." },
      { t: "14:30", n: "Zeynep D.", s: "Yarın, kanal tedavisi, Dr. Can", k: "Hatırlat", m: "Merhaba Zeynep Hanım, yarın saat 14:30 randevunuzu hatırlatırız. Gelemeyecekseniz lütfen bize yazın." },
      { n: "Mustafa K.", s: "Son kontrol 6 ay önce", k: "Kontrole çağır", m: "Merhaba Mustafa Bey, son kontrolünüzün üzerinden 6 ay geçti. Uygun bir gün için randevu oluşturalım mı?" },
      { n: "Aylin S.", s: "Kalan ödeme 1.500 TL", k: "Ödeme hatırlat", m: "Merhaba Aylin Hanım, hesabınızda 1.500 TL kalan ödeme görünüyor. Bir yanlışlık varsa lütfen bize bildirin." },
    ],
    render: (d) => d.map((r, i) => row(r.t, r.n, r.s, btn(r.k, "write", i))).join(""),
    act: { write: (r) => show(r.n, r.m) },
  },
  kurs: {
    title: "Yoklama: 8. sınıf matematik grubu",
    note: "Gelmedi işaretleyin, veliye gidecek mesaj hazırlansın. KursPro programımızın küçük bir örneği.",
    data: () => ["Ece", "Kerem", "Defne", "Yiğit"].map((n) => ({ n })),
    render: (d) => d.map((r, i) => row("", r.n,
      r.state === "yok" ? "Gelmedi, veli mesajı hazır" : r.state === "var" ? "Derste" : "İşaretlenmedi",
      btn("Geldi", "here", i, `aria-pressed="${r.state === "var"}"`) + btn("Gelmedi", "absent", i, `aria-pressed="${r.state === "yok"}"`))).join(""),
    act: {
      here: (r) => { r.state = "var"; show("", ""); },
      absent: (r) => { r.state = "yok"; show(`${r.n} velisi`, `Sayın velimiz, ${r.n} bugünkü matematik dersine katılmadı. Bilginiz dışındaysa lütfen bize dönüş yapın.`); },
    },
  },
  veteriner: {
    title: "Aşı ve kontrol listesi",
    note: "Zamanı gelen aşıyı, parazit ilacını ve kontrolü görün, hayvan sahibine mesaj hazırlansın.",
    data: () => [
      { n: "Pamuk", s: "Kedi, karma aşı yarın. Sahibi: Seda K.", k: "Aşıyı hatırlat", o: "Seda K.", m: "Merhaba Seda Hanım, Pamuk'un karma aşısı yarın. Hangi saatte gelebilirsiniz?" },
      { n: "Zeytin", s: "Köpek, parazit ilacı bu hafta. Sahibi: Onur A.", k: "İlacı hatırlat", o: "Onur A.", m: "Merhaba Onur Bey, Zeytin'in parazit ilacının zamanı bu hafta. Uygun bir gün yazar mısınız?" },
      { n: "Boncuk", s: "Kedi, ameliyat sonrası kontrol. Sahibi: Gizem T.", k: "Kontrole çağır", o: "Gizem T.", m: "Merhaba Gizem Hanım, Boncuk'un ameliyat sonrası kontrol zamanı geldi. Yarın uygun musunuz?" },
    ],
    render: (d) => d.map((r, i) => row("", r.n, r.s, btn(r.k, "write", i))).join(""),
    act: { write: (r) => show(r.o, r.m) },
  },
  diyet: {
    title: "Danışan takibi",
    note: "Tartı günü, kontrol çağrısı, yeni liste ve paket hatırlatması. DiyetPro programımızın küçük bir örneği.",
    data: () => [
      { n: "Elif Y.", s: "Kilo verme, 4 haftada −3,2 kg. Son tartı 7 gün önce", k: "Tartı günü", m: "Merhaba Elif Hanım, bu hafta tartı günü! Sabah aç karnına tartılıp kilonuzu bana yazar mısınız?" },
      { n: "Mehmet K.", s: "Diyabet, son görüşme 26 gün önce", k: "Kontrole çağır", m: "Merhaba Mehmet Bey, son görüşmemizin üzerinden 26 gün geçti. Kontrol randevusu için uygun gününüzü yazar mısınız?" },
      { n: "Selin Ö.", s: "Yeni liste hazır, yaklaşık 1500 kcal, glutensiz", k: "Listeyi gönder", m: "Merhaba Selin Hanım, yeni beslenme listeniz aşağıdadır:\n\n▪ KAHVALTI\n- Haşlanmış yumurta: 1 adet\n- Beyaz peynir: 1 kibrit kutusu\n- Glutensiz ekmek: 2 dilim\n- Domates, salatalık\n\n▪ ARA ÖĞÜN\n- Elma: 1 orta\n- Ceviz içi: 2 adet\n\n(listenin devamı…)" },
      { n: "Zeynep A.", s: "Paketinde 1 seans kaldı", k: "Paket hatırlat", m: "Merhaba Zeynep Hanım, paketinizde 1 seans kaldı. Devam etmek isterseniz yeni paket için bana yazabilirsiniz." },
    ],
    render: (d) => d.map((r, i) => row("", r.n, r.s, btn(r.k, "write", i))).join(""),
    act: { write: (r) => show(r.n, r.m) },
  },
  yakit: { title: "Yakıt talebi: 35 ABC 123", note: "Örnek limit 150 litre, son kayıtlı kilometre 120.000. Değerleri değiştirip deneyin. MazotPro programımızın küçük bir örneği." },
};

/* Dar ekranda hazırlanan mesaj aşağıda kalmasın */
function reveal() {
  if (msg.textContent && matchMedia("(max-width: 900px)").matches) $(".phone").scrollIntoView({ block: "nearest" });
}

let current, state;
function draw() { body.innerHTML = DEMOS[current].render(state); }

function fuel() {
  body.innerHTML = `<form class="fuel" id="fuel" novalidate>
    <label>İstenen litre<input id="litre" name="litre" autocomplete="off" type="number" inputmode="numeric" min="1" value="100"></label>
    <label>Güncel kilometre<input id="km" name="km" autocomplete="off" type="number" inputmode="numeric" min="0" value="120650"></label>
    <button class="btn" type="submit">Talebi kontrol et</button></form>
    <p class="verdict" id="verdict" role="status">Sonuç burada görünecek.</p>
    <p class="facts">Limit aşılırsa ya da kilometre ilerlememişse talep ofis onayına düşer.</p>`;
}

function checkFuel() {
  const litre = +$("#litre").value, km = +$("#km").value, v = $("#verdict");
  show("", "");
  if (!(litre > 0) || !(km > 0)) { v.className = "verdict hold"; v.textContent = "Litre ve kilometre için sıfırdan büyük bir sayı yazın."; return; }
  const neden = [];
  if (litre > 150) neden.push("150 litre limiti aşılıyor");
  if (km <= 120000) neden.push("kilometre ilerlememiş");
  if (neden.length) { v.className = "verdict hold"; v.textContent = `Ofis onayı gerekli: ${neden.join(", ")}.`; return; }
  v.className = "verdict good";
  v.textContent = "Talep uygun. İstasyon mesajı hazırlandı.";
  show("Akaryakıt istasyonu", `35 ABC 123 plakalı araca ${litre} litre mazot verilebilir.\nKilometre: ${km.toLocaleString("tr-TR")}`);
}

function demoAc(name) {
  current = name;
  const d = DEMOS[name];
  $("#demo-title").textContent = d.title;
  $("#demo-note").textContent = d.note;
  if (name === "yakit") fuel(); else { state = d.data(); draw(); }
  show("", "");
}

body.addEventListener("click", (e) => {
  const b = e.target.closest("[data-act]");
  if (!b) return;
  const { act, i } = b.dataset;
  DEMOS[current].act[act](state[+i]);
  draw();
  body.querySelector(`[data-act="${act}"][data-i="${i}"]`).focus({ preventScroll: true });
  reveal();
});
body.addEventListener("submit", (e) => { e.preventDefault(); checkFuel(); reveal(); });

const tabs = [...document.querySelectorAll("[role=tab]")];
function selectTab(tab) {
  tabs.forEach((t) => { t.setAttribute("aria-selected", t === tab); t.tabIndex = t === tab ? 0 : -1; });
  $("#demo").setAttribute("aria-labelledby", tab.id);
  demoAc(tab.dataset.demo);
}
/* Seçili demo adrese yazılır; bağlantı gönderilince aynı demo açılır */
const adresYaz = (tab) => { try { history.replaceState(null, "", `?demo=${tab.dataset.demo}#demolar`); } catch { /* adres değişmese de demo çalışır */ } };
tabs.forEach((t, i) => {
  t.addEventListener("click", () => { selectTab(t); adresYaz(t); });
  t.addEventListener("keydown", (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = tabs[(i + step + tabs.length) % tabs.length];
    selectTab(next);
    adresYaz(next);
    next.focus();
  });
});
const istenen = tabs.find((t) => t.dataset.demo === new URLSearchParams(location.search).get("demo"));
if (istenen) {
  selectTab(istenen);
  if (!location.hash || location.hash === "#demolar") $("#demolar").scrollIntoView();
} else demoAc("guzellik");

/* İletişim formu: ziyaretçi WhatsApp ya da e-posta yolunu seçer */
const form = $("#form"), durum = $("#form-durum");
const dugmeler = form.querySelectorAll("button[type=submit]"), epostaBtn = form.querySelector("button[value=eposta]");
const iletisimAlani = $("#iletisim-bilgi");
const alanlar = [$("#ad"), iletisimAlani, $("#not")];
form.noValidate = true;

function kontrol(alan) {
  const bos = !alan.value.trim();
  alan.setAttribute("aria-invalid", bos);
  $(`#${alan.id}-hata`).hidden = !bos;
  return !bos;
}
alanlar.forEach((alan) => alan.addEventListener("input", () => {
  if (alan.getAttribute("aria-invalid") === "true") kontrol(alan);
}));

const waAdresi = (v) => {
  const isletme = v.isletme.trim();
  return waLink(`Merhaba, ben ${v.ad.trim()}.${isletme ? "\nİşletmem: " + isletme : ""}\n${v.not.trim()}`);
};
const yedekBaglanti = (baslik, url) => {
  durum.classList.add("kotu");
  durum.innerHTML = `${baslik}<br><a href="${url}" target="_blank" rel="noopener">WhatsApp'tan gönder</a><a href="tel:+905436583489">0543 658 34 89</a>`;
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const eposta = e.submitter?.value === "eposta";
  durum.className = "form-durum";
  durum.textContent = "";
  /* Telefon/e-posta yalnızca e-posta yolunda zorunlu: WhatsApp'ta numara zaten görünür */
  if (!eposta) {
    iletisimAlani.removeAttribute("aria-invalid");
    $("#iletisim-bilgi-hata").hidden = true;
  }
  const hatali = alanlar.filter((alan) => (eposta || alan !== iletisimAlani) && !kontrol(alan));
  if (hatali.length) { hatali[0].focus(); return; }
  const veri = Object.fromEntries(new FormData(form));

  if (!eposta) {
    const url = waAdresi(veri);
    /* "noopener" parametresi verilirse sonuç hep null döner, engellenme anlaşılamaz */
    const pencere = window.open(url, "_blank");
    if (!pencere) { yedekBaglanti("WhatsApp açılamadı.", url); return; }
    pencere.opener = null;
    durum.textContent = "WhatsApp açıldı. Mesajı kontrol edip gönder tuşuna basın.";
    return;
  }

  dugmeler.forEach((d) => (d.disabled = true));
  epostaBtn.setAttribute("aria-busy", "true");
  epostaBtn.textContent = "Gönderiliyor…";
  try {
    const r = await fetch("/api/iletisim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(veri) });
    if (!r.ok) throw new Error(r.status);
    form.reset();
    durum.textContent = "Mesajınız ulaştı. Size dönüş yapacağız.";
  } catch {
    /* E-posta gitmezse yazılan kaybolmasın */
    yedekBaglanti("E-posta gönderilemedi.", waAdresi(veri));
  }
  dugmeler.forEach((d) => (d.disabled = false));
  epostaBtn.removeAttribute("aria-busy");
  epostaBtn.textContent = "E-posta ile gönder";
});

/* Karşılaştırma: tablo ekran okuyucuya kalır, gözle görülen kaydırıcı olur */
(function kiyasKur() {
  const sarma = $(".table-wrap");
  const [, once, sonra] = [...sarma.querySelectorAll("thead th")].map((th) => th.textContent);
  const kutu = document.createElement("div");
  kutu.className = "kiyas";
  kutu.innerHTML = `<div class="kiyas-sec">
      <button type="button" data-v="100" aria-pressed="false">${once}</button>
      <button type="button" data-v="0" aria-pressed="false">${sonra}</button>
    </div>
    <input type="range" min="0" max="100" value="100" aria-label="Aynı gün, iki farklı düzen">
    <div class="kiyas-satirlar" aria-hidden="true">${[...sarma.querySelectorAll("tbody tr")].map((tr) => {
      const [is, a, b] = [...tr.children].map((c) => c.textContent);
      return `<h3>${is}</h3><div class="yuz"><p class="sonra">${b}</p><p class="once">${a}</p></div>`;
    }).join("")}</div>`;
  sarma.before(kutu);
  sarma.classList.add("sr");

  const range = kutu.querySelector("input"), alan = kutu.querySelector(".kiyas-satirlar");
  const dugmeler = [...kutu.querySelectorAll("button")];
  function ayarla(v) {
    v = Math.round(Math.min(100, Math.max(0, v)));
    range.value = v;
    range.setAttribute("aria-valuetext", `${once}: yüzde ${v}`);
    kutu.style.setProperty("--p", v + "%");
    dugmeler.forEach((d) => d.setAttribute("aria-pressed", +d.dataset.v === v));
  }
  range.addEventListener("input", () => ayarla(+range.value));
  dugmeler.forEach((d) => d.addEventListener("click", () => ayarla(+d.dataset.v)));

  const konum = (e) => { const r = alan.getBoundingClientRect(); ayarla((e.clientX - r.left) / r.width * 100); };
  let baslangic = null, surukleniyor = false;
  alan.addEventListener("pointerdown", (e) => { baslangic = e.clientX; surukleniyor = false; });
  alan.addEventListener("pointermove", (e) => {
    if (baslangic === null) return;
    if (!surukleniyor && Math.abs(e.clientX - baslangic) < 8) return;
    surukleniyor = true;
    konum(e);
  });
  /* yarıda cümleler karışır: bırakınca en yakın tarafa otur */
  const otur = () => ayarla(+range.value < 50 ? 0 : 100);
  alan.addEventListener("pointerup", (e) => { if (baslangic !== null) { konum(e); otur(); } baslangic = null; });
  alan.addEventListener("pointercancel", () => { if (surukleniyor) otur(); baslangic = null; });
  addEventListener("pointerup", () => { if (baslangic !== null && surukleniyor) otur(); baslangic = null; });
  range.addEventListener("pointerup", otur);
  range.addEventListener("touchend", otur);
  ayarla(100);
})();

/* Hareketler: "hareketi azalt" açıksa hiçbiri başlamaz, her şey görünür kalır */
const canli = !matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window;
document.addEventListener("touchstart", () => {}, { passive: true }); /* iOS'ta :active çalışsın */

/* Randevu defteri: satırlar dolar, mesaj yazılır, Gönder'e dokunulur, onay gelir */
function defterKur() {
  const defter = $(".daysheet"), balon = defter.querySelector(".bubble"), p = balon.querySelector("p");
  const rozet = defter.querySelector("li.now em"), metin = p.textContent;
  const yazilan = document.createElement("span"), kalan = document.createElement("span");
  kalan.className = "kalan";
  kalan.textContent = metin;
  p.replaceChildren(yazilan, kalan);
  const dokun = document.createElement("span");
  dokun.className = "dokun";
  dokun.setAttribute("aria-hidden", "true");
  dokun.textContent = "Gönder";
  balon.append(dokun);
  defter.classList.add("hazir");

  function onayla() {
    dokun.classList.add("basildi");
    setTimeout(() => {
      dokun.classList.remove("basildi");
      dokun.textContent = "Gönder ✓";
      rozet.textContent = "Onayladı";
      rozet.className = "ok";
      defter.classList.remove("oynuyor");
    }, 350);
  }
  function yaz() {
    const t0 = performance.now();
    requestAnimationFrame(function adim(t) {
      const n = Math.max(0, Math.min(metin.length, Math.round((t - t0) / 1500 * metin.length)));
      yazilan.textContent = metin.slice(0, n);
      kalan.textContent = metin.slice(n);
      if (n < metin.length) requestAnimationFrame(adim); else setTimeout(onayla, 300);
    });
  }
  new IntersectionObserver(([giris], gozcu) => {
    if (!giris.isIntersecting) return;
    gozcu.disconnect();
    defter.classList.add("oynuyor");
    defter.classList.remove("hazir");
    setTimeout(yaz, 800);
  }, { threshold: .4 }).observe(defter);
}

/* Bölüm başlıkları bir kez belirir */
function belirKur() {
  const gozcu = new IntersectionObserver((girisler) => girisler.forEach((g) => {
    if (!g.isIntersecting) return;
    g.target.classList.remove("belir");
    gozcu.unobserve(g.target);
  }), { rootMargin: "0px 0px -40px" });
  document.querySelectorAll("main h2").forEach((h) => {
    if (h.getBoundingClientRect().top < innerHeight) return;
    h.classList.add("belir");
    gozcu.observe(h);
  });
}

if (canli) { defterKur(); belirKur(); }

/* WhatsApp bağlantıları: her biri kendi hazır mesajıyla açılır */
document.querySelectorAll("[data-wa]").forEach((a) => { a.href = waLink(a.dataset.wa); });

/* Sabit WhatsApp düğmesi: alttaki büyük WhatsApp düğmesi görününce gizlenir (iki düğme üst üste binmesin) */
(function () {
  const sabit = $(".wa-float"), alt = $(".wa-btn");
  if (!sabit || !alt || !("IntersectionObserver" in window)) return;
  new IntersectionObserver(([g]) => sabit.classList.toggle("gizli", g.isIntersecting)).observe(alt);
})();

/* Filmler: karta dokununca büyük oynatıcıda açılır. JS yoksa bağlantı videoyu doğrudan açar. */
(function () {
  const dlg = $("#player"), vid = $("#player-video"), baslik = $("#player-title");
  if (!dlg || typeof dlg.showModal !== "function") return;
  let donus = null;
  document.querySelectorAll("[data-film]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    donus = a;
    baslik.textContent = a.dataset.title;
    dlg.classList.toggle("dikey", a.closest("li").classList.contains("dik"));
    vid.poster = a.querySelector("img").src;
    vid.src = a.getAttribute("href");
    dlg.showModal();
    vid.play().catch(() => { /* tarayıcı otomatik oynatmayı engellerse oynat tuşu kullanıcıda */ });
  }));
  const kapat = () => dlg.close();
  $("#player-close").addEventListener("click", kapat);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) kapat(); });
  dlg.addEventListener("close", () => {
    vid.pause();
    vid.removeAttribute("src");
    vid.load();
    if (donus) donus.focus();
  });
})();

/* Logo açılışta bir kez oynar; bitince yalnızca fareyle üzerine gelince kıpırdar */
setTimeout(()=>document.querySelectorAll('.al').forEach(e=>e.classList.add('bitti')),2300);
