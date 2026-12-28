const q = (s) => document.querySelector(s), qa = (s) => document.querySelectorAll(s);
const dil = document.documentElement.lang;
const demo = document.documentElement.hasAttribute("data-demo");
const az = matchMedia("(prefers-reduced-motion: reduce)").matches;
const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

// Menü
const menuAc = q(".menu-ac"), menu = q("#menu");
menuAc.addEventListener("click", () => menuAc.setAttribute("aria-expanded", String(menu.classList.toggle("acik"))));
addEventListener("keydown", (e) => { if (e.key === "Escape") { menu.classList.remove("acik"); menuAc.setAttribute("aria-expanded", "false"); } });

// Slider: oklar ve kendiliğinden geçiş (dokunulunca ya da üzerine gelinince durur)
const pist = q(".pist");
if (pist) {
  const git = (yon) => {
    const w = pist.clientWidth, n = pist.children.length;
    const i = (Math.round(pist.scrollLeft / w) + yon + n) % n;
    pist.scrollTo({ left: i * w, behavior: az ? "auto" : "smooth" });
  };
  let dur = false;
  q(".ok.geri").addEventListener("click", () => { dur = true; git(-1); });
  q(".ok.ileri").addEventListener("click", () => { dur = true; git(1); });
  for (const o of ["pointerdown", "focusin"]) pist.addEventListener(o, () => (dur = true));
  pist.addEventListener("mouseenter", () => (dur = true));
  pist.addEventListener("mouseleave", () => (dur = false));
  if (!az) setInterval(() => { if (!dur && !document.hidden) git(1); }, 5000);
}

// Kayan alan adları: kesintisiz dönmesi için bir kopya
const kayan = q(".kayan>div");
if (kayan) [...kayan.children].forEach((a) => {
  const k = a.cloneNode(true); k.classList.add("kopya"); k.tabIndex = -1; k.setAttribute("aria-hidden", "true"); kayan.append(k);
});

// Yaş rehberi
const listeler = qa("[data-liste]");
function yasSonucu() {
  const f = [...listeler].find((x) => !x.hidden);
  const n = f.querySelectorAll(":checked").length, t = f.querySelectorAll("input").length;
  q("#yasSonuc").textContent = dil === "tr"
    ? (n === 0 ? "Henüz bir şey işaretlemediniz." : n === t ? "Hepsini işaretlediniz. Aklınıza takılan bir şey varsa yine de sorun." : `${t} maddeden ${n} tanesini işaretlediniz. Kalanları birlikte konuşabiliriz.`)
    : (n === 0 ? "Nothing ticked yet." : n === t ? "You ticked them all. Ask us anyway if something worries you." : `You ticked ${n} of ${t}. We can talk about the rest together.`);
}
qa("[data-yas]").forEach((b) => b.addEventListener("click", () => {
  qa("[data-yas]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  listeler.forEach((f) => (f.hidden = f.dataset.liste !== b.dataset.yas));
  yasSonucu();
}));
listeler.forEach((f) => f.addEventListener("change", yasSonucu));

// Formlar: sunucuya bir şey gitmez; WhatsApp ya da e-posta hazır mesajla açılır
const istenen = new URLSearchParams(location.search).get("konu");
qa("form[data-wa]").forEach((f) => {
  if (istenen && [...f.konu.options].some((o) => o.text === istenen)) f.konu.value = istenen;
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const tr = f.dataset.dil === "tr";
    const satir = [tr ? `Merhaba, ben ${f.ad.value.trim()}. Ön kayıt / bilgi almak istiyorum.` : `Hello, I am ${f.ad.value.trim()}. I would like to register / get information.`,
      f.yas.value && (tr ? "Çocuğumun yaşı: " : "My child's age: ") + f.yas.value,
      f.konu.value && (tr ? "Alan: " : "Area: ") + f.konu.value,
      f.elements["not"].value.trim()].filter(Boolean).join("\n");
    const adres = "https://wa.me/905545063998?text=" + encodeURIComponent(satir);
    window.open(adres, "_blank", "noopener");
    const d = f.querySelector(".durum");
    d.textContent = tr ? "WhatsApp açılmadıysa " : "If WhatsApp did not open, ";
    d.append(Object.assign(document.createElement("a"), { href: adres, target: "_blank", rel: "noopener", textContent: tr ? "buraya dokunun." : "tap here." }));
  });
});
qa("form[data-mail]").forEach((f) => f.addEventListener("submit", (e) => {
  e.preventDefault();
  const g = [...new FormData(f)].map(([k, v]) => `${k}: ${v}`).join("\n");
  location.href = `mailto:${f.dataset.mail}?subject=${encodeURIComponent("İş başvurusu: " + f.ad.value)}&body=${encodeURIComponent(g)}`;
}));

// Video ancak dokununca yüklenir
qa("[data-video]").forEach((b) => b.addEventListener("click", () => {
  const i = document.createElement("iframe");
  i.src = `https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1`;
  i.title = b.getAttribute("aria-label"); i.allow = "autoplay; encrypted-media"; i.allowFullscreen = true;
  b.replaceWith(i);
}));

// Galeri büyütme
const buyutec = q(".buyutec");
qa("[data-buyut]").forEach((b) => b.addEventListener("click", () => { buyutec.querySelector("img").src = b.dataset.buyut; buyutec.showModal(); }));
buyutec?.addEventListener("click", (e) => { if (e.target === buyutec) buyutec.close(); });

// Üçüncü taraflar: sohbet ve yorumlar sayfa yüklenince; ölçüm yalnız onayla
function ekle(src) { const s = document.createElement("script"); s.src = src; s.async = true; document.body.append(s); }
addEventListener("load", () => setTimeout(() => {
  if (!demo) ekle("https://code.jivosite.com/widget/wtF5j2ad6G");
  if (q("[class^=elfsight-app]")) ekle("https://elfsightcdn.com/platform.js");
}, 1200));
function olcum() {
  if (demo) return;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag("js", new Date()); gtag("config", "AW-16948905267");
  ekle("https://www.googletagmanager.com/gtag/js?id=AW-16948905267");
}
const cerez = q("#cerez"), secim = oku("cerez");
if (secim === "evet") olcum();
if (!secim) cerez.hidden = false;
qa("[data-cerez]").forEach((b) => b.addEventListener("click", () => {
  yaz("cerez", b.dataset.cerez); cerez.hidden = true;
  if (b.dataset.cerez === "evet" && !window.gtag) olcum();
}));
q("#cerezAc").addEventListener("click", () => (cerez.hidden = false));
