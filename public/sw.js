// Kadro Yolu hizmet çalışanı (elle yazıldı). __SURUM__ derlemede scripts/sw-surum.mjs ile değişir;
// yeni sürüm arka planda kurulur ve açık sekmeler kapanınca sessizce devreye girer.
const SURUM = "__SURUM__", ONEK = "kadroyolu-", KABUK = ONEK + SURUM;
const TABAN = new URL(self.registration.scope).pathname; // "/" ya da alt klasör
const SAYFALAR = ["", "tercihlerim/", "cevrimdisi/", "kadro-robotu/", "puan-hesapla/", "nitelik-kodlari/"].map((x) => TABAN + x);
// Sayfalar ve veri aynı sürüm önbelleğinde durur; veri adresi sayfadaki data-veri özetini taşır (?v=), sürümler karışmaz
const VERILER = ["lisans", "onlisans", "ortaogretim", "onceki_lisans", "onceki_onlisans", "onceki_ortaogretim", "nitelik_kodlari", "hesap"].map((x) => `${TABAN}data/${x}.json`);
const CEVRIMDISI = TABAN + "cevrimdisi/", BEKLE = 5000;

self.addEventListener("install", (e) => e.waitUntil((async () => {
  let surumV = "";
  const c = await caches.open(KABUK), varlik = new Set([TABAN + "favicon.svg"]);
  for (const s of SAYFALAR) {
    const r = await fetch(s, { cache: "no-cache" });
    if (!r.ok) throw new Error(s + " " + r.status);
    const html = await r.clone().text();
    const v = /<html[^>]* data-veri="([0-9a-f]+)"/.exec(html)?.[1];
    if (!v || (surumV && v !== surumV)) throw new Error("karışık sürüm: " + s); // yayın sırasında kurulum: sonra yeniden denenir
    surumV = v;
    await c.put(s, r);
    for (const m of html.matchAll(/\/_next\/static\/[^"'\\\s?<>]+/g)) varlik.add(TABAN + m[0].slice(1));
  }
  await Promise.all([...varlik].map(async (u) => {
    if (await caches.match(u)) return c.put(u, await caches.match(u)); // önceki sürümden aynı dosya
    const r = await fetch(u); if (r.ok) await c.put(u, r);
  }));
  await Promise.all(VERILER.map(async (u) => {
    const a = `${u}?v=${surumV}`, r = await fetch(a, { cache: "no-cache" });
    if (!r.ok) throw new Error(a + " " + r.status);
    await c.put(a, r);
  }));
})()));

self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(ONEK) && k !== KABUK) await caches.delete(k);
  await self.clients.claim();
})()));

/** Sayfalar: önce ağ; ağ yoksa ya da çok yavaşsa kayıtlı kopya, o da yoksa çevrimdışı sayfa */
async function sayfa(istek) {
  const c = await caches.open(KABUK), yol = new URL(istek.url).pathname;
  // no-cache: sunucu önbellek başlığı göndermese de tarayıcı önbelleğindeki eski sayfa yeni veriyle karışmaz (her seferinde doğrulanır)
  const ag = fetch(istek, { cache: "no-cache" }); // kayıtlı sayfa üzerine yazılmaz: önbellekteki sayfa ve veri hep aynı sürümün takımıdır
  const kayitli = await c.match(yol);
  try {
    if (!kayitli) return await ag;
    return await Promise.race([ag, new Promise((t) => setTimeout(() => t(kayitli.clone()), BEKLE))]);
  } catch { return kayitli ?? (await c.match(CEVRIMDISI)) ?? Response.error(); }
}
/** Adında ya da ?v= ile özet taşıyan dosyalar değişmez: önce kayıt */
async function varlik(istek) {
  const kayitli = await caches.match(istek.url);
  if (kayitli) return kayitli;
  const r = await fetch(istek);
  if (r.ok) (await caches.open(KABUK)).put(istek.url, r.clone());
  return r;
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  // Başka kaynaklar (reklam betiği dâhil) hiç ele alınmaz ve önbelleğe girmez
  if (e.request.method !== "GET" || u.origin !== self.location.origin || !u.pathname.startsWith(TABAN)) return;
  if (e.request.mode === "navigate") e.respondWith(sayfa(e.request));
  else if (u.pathname.startsWith(TABAN + "_next/static/") || (u.pathname.startsWith(TABAN + "data/") && u.searchParams.has("v"))) e.respondWith(varlik(e.request));
});
