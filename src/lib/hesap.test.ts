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
  olcek: { carpan: 10, sabit: 60 },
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
  const olceksiz = { ...YAPAY_TEST_KATSAYISI, olcek: { carpan: null, sabit: null } };
  assert.equal(h.olcekVar(olceksiz), false);
  assert.equal(h.puanHesapla({ gy: 30, gk: 35 }, olceksiz), null);
});
test("puanHesapla: yapay katsayıyla aritmetik", () => {
  // GY z = (30−20)/10 = 1; GK z = (35−30)/5 = 1; Σw·z = 1; puan = 60 + 10·1 = 70
  const r = h.puanHesapla({ gy: 30, gk: 35 }, YAPAY_TEST_KATSAYISI);
  assert.ok(r);
  assert.ok(Math.abs(r.puan - 70) < 1e-9);
  assert.equal(r.adimlar.length, 4);
});
test("puanHesapla: bir testte net < 1 ise puan yok (madde 3.10)", () => {
  assert.equal(h.puanHesapla({ gy: 0.75, gk: 35 }, YAPAY_TEST_KATSAYISI), null);
  assert.ok(h.puanHesapla({ gy: 1, gk: 35 }, YAPAY_TEST_KATSAYISI));
});
test("puanHesapla: daha fazla net daha yüksek puan (monotonluk)", () => {
  let onceki = -Infinity;
  for (let n = 1; n <= 60; n += 0.25) {
    const r = h.puanHesapla({ gy: n, gk: 30 }, YAPAY_TEST_KATSAYISI);
    assert.ok(r && r.puan > onceki);
    onceki = r.puan;
  }
});

test("hesapVerisiMi: biçim denetimi", () => {
  assert.equal(h.hesapVerisiMi(null), false);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", okundu: "", yanlisBoleni: null, puanTurleri: { P3: null, P93: null, P94: null } }), true);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", okundu: "", yanlisBoleni: null, puanTurleri: { P3: YAPAY_TEST_KATSAYISI, P93: null, P94: null } }), true);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", puanTurleri: { P3: { testler: {}, olcek: {} } } }), false);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", yanlisBoleni: 4, kaynaklar: [{ ad: "a" }], puanTurleri: { P3: null, P93: null, P94: null } }), false);
  assert.equal(h.hesapVerisiMi({ kaynak: "x", yanlisBoleni: 4, enAzNet: "1", puanTurleri: { P3: null, P93: null, P94: null } }), false);
});

/*
 * Gerçek değerler: ÖSYM, 2026-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler, s. 2, Tablo 2
 * (Genel Yetenek: 1.583.435 aday, 60 soru, ham puan ort 19,43895, SS 8,86348;
 *  Genel Kültür: 1.571.127 aday, 60 soru, ham puan ort 20,07724, SS 12,15079)
 * ve 2026 KPSS Kılavuzu (Lisans) Tablo-2, s. 36 (KPSSP3: 0,50 + 0,50). Dosya: public/data/hesap.json.
 */
const { readFileSync } = await import("node:fs");
const hv: unknown = JSON.parse(readFileSync(new URL("../../public/data/hesap.json", import.meta.url), "utf-8"));
test("hesap.json: biçim ve PDF değerleri", () => {
  assert.ok(h.hesapVerisiMi(hv));
  const p3 = hv.puanTurleri.P3!;
  assert.deepEqual(p3.testler.gy, { soru: 60, aday: 1583435, ort: 19.43895, ss: 8.86348, agirlik: 0.5 });
  assert.deepEqual(p3.testler.gk, { soru: 60, aday: 1571127, ort: 20.07724, ss: 12.15079, agirlik: 0.5 });
  assert.equal(hv.yanlisBoleni, 4);
  assert.equal(hv.enAzNet, 1);
  assert.equal(hv.puanTurleri.P93, null);
  assert.equal(hv.puanTurleri.P94, null);
  assert.deepEqual({ gy: p3.testler.gy.agirlik, gk: p3.testler.gk.agirlik }, h.P3_AGIRLIK);
});
test("zDegeri: net = ortalama → 0; ±1 SS → ±1; net < 1 → null", () => {
  assert.ok(h.hesapVerisiMi(hv));
  const { gy, gk } = hv.puanTurleri.P3!.testler;
  assert.equal(h.zDegeri(19.43895, gy), 0);
  assert.equal(h.zDegeri(20.07724, gk), 0);
  assert.ok(Math.abs(h.zDegeri(19.43895 + 8.86348, gy)! - 1) < 1e-12);
  assert.ok(Math.abs(h.zDegeri(20.07724 - 12.15079, gk)! + 1) < 1e-12);
  assert.equal(h.zDegeri(0.75, gy), null);
  assert.equal(h.zDegeri(-3, gk), null);
  assert.ok(Math.abs(h.zDegeri(1, gy)! - (1 - 19.43895) / 8.86348) < 1e-12);
  assert.equal(h.zDegeri(null, gy), null);
  assert.equal(h.zDegeri(30, { soru: 60, ort: null, ss: 5, agirlik: 0.5 }), null);
});
test("agirlikliZ: ortalamada 0, bir z null ise null", () => {
  assert.ok(h.hesapVerisiMi(hv));
  const p3 = hv.puanTurleri.P3!;
  assert.equal(h.agirlikliZ({ gy: 19.43895, gk: 20.07724 }, p3), 0);
  assert.equal(h.agirlikliZ({ gy: 0.5, gk: 40 }, p3), null);
  assert.equal(h.agirlikliZ({ gy: 30, gk: null }, p3), null);
  const x = h.agirlikliZ({ gy: 40, gk: 30 }, p3)!;
  assert.ok(Math.abs(x - (0.5 * (40 - 19.43895) / 8.86348 + 0.5 * (30 - 20.07724) / 12.15079)) < 1e-12);
  // Ölçek yok (kalibrasyon örneği eklenmedi): 100'lük puan hesaplanmaz
  if (!h.olcekVar(p3)) assert.equal(h.puanHesapla({ gy: 40, gk: 30 }, p3), null);
});
test("birNetDegeri: w/ss; Genel Yetenek'te 1 net ≈ 1,37 kat", () => {
  assert.ok(h.hesapVerisiMi(hv));
  const p3 = hv.puanTurleri.P3!;
  const d = h.birNetDegeri(p3);
  assert.ok(Math.abs(d.gy! - 0.5 / 8.86348) < 1e-15);
  assert.ok(Math.abs(d.gk! - 0.5 / 12.15079) < 1e-15);
  const k = h.birNetKarsilastir(p3)!;
  assert.equal(k.buyuk, "gy");
  assert.equal(k.kucuk, "gk");
  assert.ok(Math.abs(k.oran - 12.15079 / 8.86348) < 1e-12);
  assert.equal(k.oran.toFixed(2), "1.37");
  // Σw·z farkı, net farkının w/ss katıdır
  const a = h.agirlikliZ({ gy: 30, gk: 30 }, p3)!, b = h.agirlikliZ({ gy: 31, gk: 30 }, p3)!;
  assert.ok(Math.abs(b - a - d.gy!) < 1e-12);
  assert.equal(h.birNetKarsilastir(null), null);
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
  assert.equal(h.HESAP_VAR, true);
  assert.equal(h.PUAN_TAHMINI, false); // resmî sonuç belgesi örneği yok: puan tahmini kapalı
});
test("2026-KPSS Lisans Kılavuzu değerleri (madde 3.1 s. 16, madde 3.10 s. 22, Tablo-2 s. 36)", () => {
  // Tablo-2: KPSSP3 = Genel Yetenek 0,50 + Genel Kültür 0,50
  assert.deepEqual(h.P3_AGIRLIK, { gy: 0.5, gk: 0.5 });
  // Madde 3.1: Genel Yetenek (60) ve Genel Kültür (60), toplam 120
  assert.deepEqual(h.KILAVUZ_SORU.lisans, { gy: 60, gk: 60 });
  // Ön lisans / ortaöğretim bu kılavuzun kapsamında değil: değer varsayılmaz
  assert.deepEqual(h.KILAVUZ_SORU.onlisans, { gy: null, gk: null });
  assert.deepEqual(h.KILAVUZ_SORU.ortaogretim, { gy: null, gk: null });
  // Madde 3.10: yanlış cevap sayısının dörtte biri doğrudan düşülür
  assert.equal(h.YANLIS_BOLENI, 4);
  assert.equal(h.bos(40, 8, h.KILAVUZ_SORU.lisans.gy), 12);
});
