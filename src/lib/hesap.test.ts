// Çalıştırma: node --test --experimental-strip-types src/lib/hesap.test.ts
// Not: hesap.ts dinamik içe aktarılır; tsconfig .ts uzantılı içe aktarmaya izin vermediği halde
// tür denetimi `typeof import("./hesap")` ile korunur.
import { test } from "node:test";
import assert from "node:assert/strict";

const yol = "./hesap" + ".ts";
const h: typeof import("./hesap") = await import(yol);

/**
 * YALNIZCA TEST İÇİN UYDURULMUŞ, YAPAY KATSAYILAR.
 * ÖSYM değeri DEĞİLDİR; aritmetiği denetlemek için seçilmiş yuvarlak sayılardır.
 * Arayüzde veya hesap.json'da asla kullanılmaz.
 */
const YAPAY_TEST_KATSAYISI: import("./hesap").PuanTuruKatsayi = {
  oturum: "YAPAY TEST VERİSİ",
  testler: {
    gy: { soru: 60, ort: 20, ss: 10, agirlik: 0.5 },
    gk: { soru: 60, ort: 30, ss: 5, agirlik: 0.5 },
  },
  toplam: { ort: 50, ss: 10 },
  olcek: { carpan: 0.5, sabit: 45 },
};

test("net: 0 doğru 0 yanlış = 0", () => assert.equal(h.net(0, 0), 0));
test("net: hepsi doğru", () => assert.equal(h.net(60, 0, 60), 60));
test("net: hepsi yanlış", () => assert.equal(h.net(0, 60, 60), -15));
test("net: 4 yanlış bir doğruyu götürür", () => {
  assert.equal(h.net(0, 4), -1);
  assert.equal(h.net(10, 4), 9);
  assert.equal(h.net(10, 2), 9.5);
});
test("net: doğru + yanlış soru sayısını aşarsa null", () => {
  assert.equal(h.net(50, 11, 60), null);
  assert.equal(h.net(50, 10, 60), 47.5);
});
test("net: soru sayısı bilinmiyorsa üst sınır denetlenmez", () => assert.equal(h.net(70, 0, null), 70));
test("net: negatif veya ondalık giriş null", () => {
  assert.equal(h.net(-1, 0), null);
  assert.equal(h.net(0, -1), null);
  assert.equal(h.net(1.5, 0), null);
  assert.equal(h.net(1, 0.5), null);
  assert.equal(h.net(Number.NaN, 0), null);
  assert.equal(h.net(1, 0, 1.5), null);
});
test("bos: soru biliniyorsa kalan, bilinmiyorsa null", () => {
  assert.equal(h.bos(40, 8, 60), 12);
  assert.equal(h.bos(40, 8, null), null);
  assert.equal(h.bos(50, 20, 60), null);
});

test("puanHesapla: katsayı null ise null", () => assert.equal(h.puanHesapla({ gy: 30, gk: 30 }, null), null));
test("puanHesapla: eksik alan varsa null (değer varsayılmaz)", () => {
  const eksik = structuredClone(YAPAY_TEST_KATSAYISI);
  eksik.testler.gk.ss = null;
  assert.equal(h.puanHesapla({ gy: 30, gk: 30 }, eksik), null);
  const sifirSs = structuredClone(YAPAY_TEST_KATSAYISI);
  sifirSs.testler.gy.ss = 0;
  assert.equal(h.puanHesapla({ gy: 30, gk: 30 }, sifirSs), null);
  assert.equal(h.puanHesapla({ gy: null, gk: 30 }, YAPAY_TEST_KATSAYISI), null);
});
test("puanHesapla: yapay katsayıyla aritmetik", () => {
  // GY SP = 50 + 10·(30−20)/10 = 60; GK SP = 50 + 10·(35−30)/5 = 60
  // toplam = 0,5·60 + 0,5·60 = 60; ikinci SP = 50 + 10·(60−50)/10 = 60; puan = 0,5·60 + 45 = 75
  const r = h.puanHesapla({ gy: 30, gk: 35 }, YAPAY_TEST_KATSAYISI);
  assert.ok(r);
  assert.ok(Math.abs(r.puan - 75) < 1e-9);
  assert.equal(r.adimlar.length, 5);
});
test("puanHesapla: toplam standartlaştırması yoksa ağırlıklı toplam doğrudan ölçeklenir", () => {
  const k = { ...YAPAY_TEST_KATSAYISI, toplam: null };
  const r = h.puanHesapla({ gy: 30, gk: 35 }, k);
  assert.ok(r);
  assert.ok(Math.abs(r.puan - (0.5 * 60 + 45)) < 1e-9);
  assert.equal(r.adimlar.length, 4);
});
test("puanHesapla: daha fazla net daha yüksek puan (monotonluk)", () => {
  let onceki = -Infinity;
  for (let n = -15; n <= 60; n += 0.25) {
    const r = h.puanHesapla({ gy: n, gk: 30 }, YAPAY_TEST_KATSAYISI);
    assert.ok(r && r.puan > onceki);
    onceki = r.puan;
  }
  const a = h.puanHesapla({ gy: 30, gk: 30 }, YAPAY_TEST_KATSAYISI)!;
  const b = h.puanHesapla({ gy: 30, gk: 31 }, YAPAY_TEST_KATSAYISI)!;
  assert.ok(b.puan > a.puan);
});

test("hesapVerisiMi: biçim denetimi", () => {
  assert.equal(h.hesapVerisiMi(null), false);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", okundu: "", yanlisBoleni: null, puanTurleri: { P3: null, P93: null, P94: null } }), true);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", okundu: "", yanlisBoleni: null, puanTurleri: { P3: YAPAY_TEST_KATSAYISI, P93: null, P94: null } }), true);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", puanTurleri: { P3: { testler: {}, olcek: {} } } }), false);
});

const ornek = (gyD: number, i = 0): import("./hesap").Deneme =>
  ({ tarih: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(), seviye: "lisans", gy: { d: gyD, y: 0 }, gk: { d: 10, y: 4 } });

test("denemeEkle: sona ekler ve sınırda en eskiyi düşürür", () => {
  let l: import("./hesap").Deneme[] = [];
  for (let i = 0; i < h.DENEME_SINIRI + 5; i++) l = h.denemeEkle(l, ornek(i, i));
  assert.equal(l.length, h.DENEME_SINIRI);
  assert.equal(l[0]!.gy.d, 5);
  assert.equal(l.at(-1)!.gy.d, h.DENEME_SINIRI + 4);
  assert.equal(h.denemeEkle([], { ...ornek(1), gy: { d: -1, y: 0 } }).length, 0);
});
test("denemeSil: sıradakini çıkarır, geçersiz sırada dokunmaz", () => {
  const l = [ornek(1), ornek(2), ornek(3)];
  assert.deepEqual(h.denemeSil(l, 1).map((x) => x.gy.d), [1, 3]);
  assert.equal(h.denemeSil(l, 5).length, 3);
  assert.equal(h.denemeSil(l, -1).length, 3);
});
test("denemeleriCoz: bozuk kayıtları atlar", () => {
  assert.deepEqual(h.denemeleriCoz(null), []);
  assert.deepEqual(h.denemeleriCoz("{bozuk"), []);
  assert.equal(h.denemeleriCoz(JSON.stringify([ornek(1), { tarih: "x" }, 5])).length, 1);
});
test("toplamNet: GY + GK", () => assert.equal(h.toplamNet(ornek(20)), 20 + 9));
test("trendNoktalari: ölçek ve yön", () => {
  assert.deepEqual(h.trendNoktalari([], 100, 40), []);
  const p = h.trendNoktalari([10, null, 30], 100, 40, 5);
  assert.equal(p.length, 2);
  assert.equal(p[0]!.x, 5);
  assert.equal(p[1]!.x, 95);
  assert.equal(p[0]!.y, 35); // en küçük değer altta
  assert.equal(p[1]!.y, 5); // en büyük değer üstte
  const tek = h.trendNoktalari([7], 100, 40);
  assert.equal(tek[0]!.x, 50);
  assert.equal(tek[0]!.y, 20);
});
test("dyOku / dyYaz", () => {
  assert.deepEqual(h.dyOku("40-8"), { d: 40, y: 8 });
  assert.equal(h.dyOku("40"), null);
  assert.equal(h.dyOku("-1-2"), null);
  assert.equal(h.dyOku(null), null);
  assert.equal(h.dyYaz({ d: 3, y: 1 }), "3-1");
});
test("düzey → puan türü (kılavuz madde 1.4)", () => {
  assert.deepEqual(h.SEVIYE_PUAN, { lisans: "P3", onlisans: "P93", ortaogretim: "P94" });
  assert.equal(h.HESAP_VAR, false);
});
