import { strict as assert } from "node:assert";
import { readFileSync } from "node:fs";
import { test } from "node:test";
// Node .ts uzantısını ister, tsc istemez: türlü dinamik içe aktarma ikisini de karşılar
const T: typeof import("./takvim") = await import(new URL("./takvim.ts", import.meta.url).href);
const veri = JSON.parse(readFileSync(new URL("../../data/takvim-2027.json", import.meta.url), "utf-8")) as import("./takvim").TakvimVerisi;

/** ÖSYM takvim sayfasını bağımsız olarak yeniden okur: her "takvimSinavKolon" kutusu bir adım */
function hamOku(html: string, sinavad: string, yil: string) {
  const coz = (s: string) => s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&amp;/g, "&").replace(/&quot;/g, '"');
  const tarih = (s: string) => { const m = /^(\d\d)\.(\d\d)\.(\d{4})(?: (\d\d:\d\d))?$/.exec(s.trim()); assert.ok(m, `tarih biçimi: ${s}`); return `${m[3]}-${m[2]}-${m[1]}${m[4] ? "T" + m[4] : ""}`; };
  const out: { tur: string; donem: string; tarihler: string[] }[] = [];
  for (const m of html.matchAll(/<div class="takvimSinavKolon ([a-z]+)"([\s\S]*?)<\/div>/g)) {
    const a = Object.fromEntries([...m[2]!.matchAll(/data-([a-z]+)="([^"]*)"/g)].map((x) => [x[1], coz(x[2]!)]));
    if (a.sinavad !== sinavad || a.yil !== yil) continue;
    const p = [...m[2]!.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((x) => x[1]!);
    out.push({ tur: m[1]!, donem: coz(p[1]!.trim()), tarihler: p[3]!.split(/<br\s*\/?>/).map(tarih) });
  }
  return out;
}

test("takvim verisi ham ÖSYM takvim sayfasıyla birebir aynı", () => {
  const html = readFileSync(new URL(`../../${veri.kaynak.dosya}`, import.meta.url), "utf-8");
  const ham = hamOku(html, veri.sinav, veri.yil);
  assert.ok(ham.length >= 4, `ham kayıt sayısı ${ham.length}`);
  const TUR: Record<string, keyof import("./takvim").Oturum> = { basvurutarihi: "basvuru", gecbasvurutarihi: "gecBasvuru", sinavtarihi: "sinav", sonuctarihi: "sonuc" };
  for (const h of ham) {
    const alan = TUR[h.tur];
    assert.ok(alan, `bilinmeyen adım türü ${h.tur} (${h.donem})`);
    const o = veri.oturumlar.find((x) => x.ad === h.donem);
    assert.ok(o, `veri dosyasında yok: ${h.donem}`);
    const v = o[alan];
    assert.deepEqual(Array.isArray(v) ? v : [v], h.tarihler, `${h.donem} ${h.tur}`);
  }
  // Ters yön: dosyadaki her oturumun dört adımı da ham sayfada var
  for (const o of veri.oturumlar) for (const tur of Object.keys(TUR)) assert.ok(ham.some((h) => h.donem === o.ad && h.tur === tur), `${o.ad} ${tur} ham sayfada yok`);
  assert.equal(ham.length, veri.oturumlar.length * 4);
});

test("adımlar: ortak tarihler birleşir, sıra tarihe göre", () => {
  const a = T.adimlar(veri.oturumlar);
  for (let i = 1; i < a.length; i++) assert.ok(a[i - 1]!.bas <= a[i]!.bas);
  assert.equal(a.filter((x) => x.tur === "sinav").length, new Set(veri.oturumlar.map((o) => o.sinav)).size);
});

test("sıradaki adım ve durum", () => {
  const a: import("./takvim").Adim[] = [
    { tur: "basvuru", bas: "2027-07-08", bit: "2027-07-19", oturumlar: ["x"] },
    { tur: "gecBasvuru", bas: "2027-07-28T10:00", bit: "2027-07-29T23:59", oturumlar: ["x"] },
    { tur: "sinav", bas: "2027-09-12", bit: "2027-09-12", oturumlar: ["x"] },
  ];
  assert.deepEqual(T.siradaki(a, "2027-01-01T00:00"), { adim: a[0], durum: "bekliyor" });
  assert.deepEqual(T.siradaki(a, "2027-07-19T23:00"), { adim: a[0], durum: "suruyor" });
  assert.deepEqual(T.siradaki(a, "2027-07-28T09:59"), { adim: a[1], durum: "bekliyor" });
  assert.deepEqual(T.siradaki(a, "2027-07-28T10:00"), { adim: a[1], durum: "suruyor" });
  assert.deepEqual(T.siradaki(a, "2027-09-12T18:00"), { adim: a[2], durum: "suruyor" });
  assert.equal(T.siradaki(a, "2027-09-13T00:00"), null);
  assert.equal(T.gunFarki("2026-12-31T23:00", "2027-01-02"), 2);
});

test("Türkiye saati ve tarih yazımı", () => {
  assert.equal(T.turkiyeSimdi(new Date("2027-07-28T07:00:00Z")), "2027-07-28T10:00");
  assert.equal(T.turkiyeSimdi(new Date("2026-12-31T21:30:00Z")), "2027-01-01T00:30");
  assert.equal(T.gunYaz("2027-09-12"), "12 Eylül 2027 Pazar");
  assert.equal(T.aralikYaz({ tur: "gecBasvuru", bas: "2027-02-17T10:00", bit: "2027-02-17T23:59", oturumlar: [] }), "17 Şubat 2027 Çarşamba, saat 10.00 – 23.59");
});
