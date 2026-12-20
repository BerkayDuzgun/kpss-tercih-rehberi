// KPSS net ve puan hesabı: saf işlevler. Çalışma zamanında hiçbir modül içe aktarılmaz;
// böylece `node --test --experimental-strip-types src/lib/hesap.test.ts` dosyayı doğrudan çalıştırır.

/**
 * Resmî katsayı dosyası (public/data/hesap.json) yayımlandığında koordinatör bunu `true` yapar.
 * `false` iken arayüz dosyayı hiç istemez: tarayıcıda 404 veya ağ hatası oluşmaz.
 */
export const HESAP_VAR = false;
export const HESAP_URL = "/data/hesap.json";

/** Arayüzdeki düzey anahtarları (src/lib/veri.ts SEVIYELER ile aynı) */
export type HesapSeviye = "lisans" | "onlisans" | "ortaogretim";
export type PuanTuru = "P3" | "P93" | "P94";
export type TestKodu = "gy" | "gk";
export const TESTLER: readonly TestKodu[] = ["gy", "gk"];
export const TEST_ADI: Record<TestKodu, string> = { gy: "Genel Yetenek", gk: "Genel Kültür" };

/** KPSS-2026/1 Tercih Kılavuzu madde 1.4 (s. 1): ortaöğretim KPSSP94, ön lisans KPSSP93, lisans KPSSP3 */
export const SEVIYE_PUAN: Record<HesapSeviye, PuanTuru> = { lisans: "P3", onlisans: "P93", ortaogretim: "P94" };
export const SEVIYE_ADI: Record<HesapSeviye, string> = { lisans: "Lisans", onlisans: "Ön Lisans", ortaogretim: "Ortaöğretim" };
export const seviyeMi = (x: unknown): x is HesapSeviye => x === "lisans" || x === "onlisans" || x === "ortaogretim";

/**
 * Kaç yanlışın bir doğruyu götürdüğü. Görev tanımındaki kural (net = doğru − yanlış/4).
 * Elimizdeki KPSS-2026/1 Tercih Kılavuzu bu kuralı içermez; hesap.json içindeki `yanlisBoleni` doluysa o kullanılır.
 */
export const YANLIS_BOLENI = 4;

/* ------------------------------------------------------------------ */
/* hesap.json şeması                                                   */
/* ------------------------------------------------------------------ */

/** Bir testin (Genel Yetenek veya Genel Kültür) ÖSYM değerlendirmesindeki değerleri */
export interface TestKatsayi {
  /** Testteki soru sayısı (ÖSYM sınav kılavuzundan). Bilinmiyorsa null: arayüz boş soru sayısını göstermez, üst sınır denetimi yapılmaz. */
  soru: number | null;
  /** O oturuma giren adayların bu testteki net ortalaması (ÖSYM sayısal bilgiler belgesi). */
  ort: number | null;
  /** Aynı dağılımın standart sapması; 0'dan büyük olmalı. */
  ss: number | null;
  /** Bu puan türünde testin standart puanının ağırlığı (ör. 0,5 için 0.5). */
  agirlik: number | null;
}

/** Bir puan türünün (P3, P93, P94) hesap adımları için gereken değerler */
export interface PuanTuruKatsayi {
  /** Puan türünün dayandığı oturum, ör. "2026-KPSS Lisans (GY-GK)". Arayüzde kaynak notu olarak gösterilir. */
  oturum: string;
  /** Test başına değerler. Lisans, ön lisans ve ortaöğretim ayrı oturumlar olduğundan her puan türü kendi değerlerini taşır. */
  testler: Record<TestKodu, TestKatsayi>;
  /**
   * İsteğe bağlı ikinci standartlaştırma: ağırlıklı toplamın ortalaması ve standart sapması.
   * Doluysa ara değer 50 + 10·(toplam − ort)/ss olur; null ise ağırlıklı toplam doğrudan ölçeklenir.
   */
  toplam: { ort: number | null; ss: number | null } | null;
  /** 100'lük ölçeğe doğrusal dönüşüm: puan = carpan · ara değer + sabit. */
  olcek: { carpan: number | null; sabit: number | null };
}

/** public/data/hesap.json dosyasının tamamı */
export interface HesapVerisi {
  /** Kaynak belgenin adı ve bağlantısı, ör. "ÖSYM, 2026-KPSS Sayısal Bilgiler – https://…". */
  kaynak: string;
  /** Değerlerin okunduğu tarih (YYYY-AA-GG). */
  okundu: string;
  /** Kaç yanlışın bir doğruyu götürdüğü (sınav kılavuzundan). null ise YANLIS_BOLENI kullanılır. */
  yanlisBoleni: number | null;
  /** Puan türü başına değerler; henüz açıklanmamış tür null kalır. */
  puanTurleri: Record<PuanTuru, PuanTuruKatsayi | null>;
}

const sonlu = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const sayiVeyaNull = (x: unknown) => x === null || sonlu(x);

/** Dosyadan gelen değerin biçimini denetler; bozuk dosya arayüzü çökertmesin diye */
export function hesapVerisiMi(x: unknown): x is HesapVerisi {
  if (!x || typeof x !== "object") return false;
  const v = x as Partial<HesapVerisi>;
  if (typeof v.kaynak !== "string" || !sayiVeyaNull(v.yanlisBoleni ?? null) || !v.puanTurleri || typeof v.puanTurleri !== "object") return false;
  return (["P3", "P93", "P94"] as const).every((t) => {
    const p = v.puanTurleri![t];
    if (p === null || p === undefined) return true;
    if (!p.testler || !p.olcek) return false;
    const testOk = TESTLER.every((k) => {
      const s = p.testler[k];
      return !!s && sayiVeyaNull(s.soru) && sayiVeyaNull(s.ort) && sayiVeyaNull(s.ss) && sayiVeyaNull(s.agirlik);
    });
    return testOk && sayiVeyaNull(p.olcek.carpan) && sayiVeyaNull(p.olcek.sabit)
      && (p.toplam === null || p.toplam === undefined || (sayiVeyaNull(p.toplam.ort) && sayiVeyaNull(p.toplam.ss)));
  });
}

/* ------------------------------------------------------------------ */
/* Net                                                                 */
/* ------------------------------------------------------------------ */

const tamSayi = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x) && x >= 0;

/**
 * Net = doğru − yanlış / bolen. Doğru ve yanlış 0 veya pozitif tam sayı olmalı;
 * soru sayısı biliniyorsa doğru + yanlış onu aşamaz. Geçersiz girişte null döner.
 */
export function net(d: number, y: number, soru: number | null = null, bolen: number = YANLIS_BOLENI): number | null {
  if (!tamSayi(d) || !tamSayi(y)) return null;
  if (soru !== null && (!tamSayi(soru) || d + y > soru)) return null;
  if (!sonlu(bolen) || bolen <= 0) return null;
  return d - y / bolen;
}

/** Boş bırakılan soru: soru sayısı bilinmiyorsa veya giriş geçersizse null */
export function bos(d: number, y: number, soru: number | null): number | null {
  if (soru === null || !tamSayi(d) || !tamSayi(y) || d + y > soru) return null;
  return soru - d - y;
}

/* ------------------------------------------------------------------ */
/* Puan                                                                */
/* ------------------------------------------------------------------ */

export interface PuanSonucu {
  puan: number;
  /** "Nasıl hesaplandı?" bölümünde sırayla gösterilen adımlar */
  adimlar: string[];
}

const yaz = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 5 });

/**
 * Standart puana dayalı genel hesap: her testin standart puanı 50 + 10·(net − ort)/ss,
 * ağırlıklı toplam, isteğe bağlı ikinci standartlaştırma, doğrusal 100'lük ölçek.
 * Katsayı yoksa veya gereken alanlardan biri boşsa null döner; hiçbir değer varsayılmaz.
 */
export function puanHesapla(netler: Record<TestKodu, number | null>, katsayi: PuanTuruKatsayi | null): PuanSonucu | null {
  if (!katsayi) return null;
  const adimlar: string[] = [];
  let toplam = 0;
  for (const k of TESTLER) {
    const n = netler[k], t = katsayi.testler[k];
    if (!sonlu(n) || !t || !sonlu(t.ort) || !sonlu(t.ss) || t.ss <= 0 || !sonlu(t.agirlik)) return null;
    const sp = 50 + (10 * (n - t.ort)) / t.ss;
    adimlar.push(`${TEST_ADI[k]} standart puanı: 50 + 10 × (${yaz(n)} − ${yaz(t.ort)}) / ${yaz(t.ss)} = ${yaz(sp)}`);
    toplam += t.agirlik * sp;
  }
  adimlar.push(`Ağırlıklı toplam: ${TESTLER.map((k) => `${yaz(katsayi.testler[k].agirlik!)} × ${TEST_ADI[k]}`).join(" + ")} = ${yaz(toplam)}`);
  let ara = toplam;
  if (katsayi.toplam) {
    const { ort, ss } = katsayi.toplam;
    if (!sonlu(ort) || !sonlu(ss) || ss <= 0) return null;
    ara = 50 + (10 * (toplam - ort)) / ss;
    adimlar.push(`Toplamın standart puanı: 50 + 10 × (${yaz(toplam)} − ${yaz(ort)}) / ${yaz(ss)} = ${yaz(ara)}`);
  }
  const { carpan, sabit } = katsayi.olcek;
  if (!sonlu(carpan) || !sonlu(sabit)) return null;
  const puan = carpan * ara + sabit;
  adimlar.push(`100'lük ölçek: ${yaz(carpan)} × ${yaz(ara)} + ${yaz(sabit)} = ${yaz(puan)}`);
  return { puan, adimlar };
}

/* ------------------------------------------------------------------ */
/* Deneme takibi (localStorage: kpss:denemeler)                        */
/* ------------------------------------------------------------------ */

export const DENEME_ANAHTARI = "kpss:denemeler";
/** Kaydedilen en fazla deneme; aşılınca en eskisi düşer */
export const DENEME_SINIRI = 50;

export interface DY { d: number; y: number }
export interface Deneme {
  /** Kayıt anı, ISO 8601 */
  tarih: string;
  seviye: HesapSeviye;
  gy: DY;
  gk: DY;
}

const dyMi = (x: unknown): x is DY => !!x && typeof x === "object" && tamSayi((x as DY).d) && tamSayi((x as DY).y);
export const denemeMi = (x: unknown): x is Deneme => {
  if (!x || typeof x !== "object") return false;
  const v = x as Deneme;
  return typeof v.tarih === "string" && !Number.isNaN(Date.parse(v.tarih)) && seviyeMi(v.seviye) && dyMi(v.gy) && dyMi(v.gk);
};

/** Depodaki ham metni okur; bozuk kayıtları atlar */
export function denemeleriCoz(ham: string | null): Deneme[] {
  if (!ham) return [];
  try {
    const x: unknown = JSON.parse(ham);
    return Array.isArray(x) ? x.filter(denemeMi).slice(-DENEME_SINIRI) : [];
  } catch { return []; }
}

/** Yeni denemeyi sona ekler; sınır aşılırsa en eskileri düşer */
export function denemeEkle(liste: readonly Deneme[], yeni: Deneme): Deneme[] {
  if (!denemeMi(yeni)) return [...liste];
  return [...liste, yeni].slice(-DENEME_SINIRI);
}

/** i. sıradaki denemeyi çıkarır; geçersiz sırada liste aynen döner */
export function denemeSil(liste: readonly Deneme[], i: number): Deneme[] {
  if (!Number.isInteger(i) || i < 0 || i >= liste.length) return [...liste];
  return liste.filter((_, j) => j !== i);
}

/** Denemenin toplam neti (GY + GK); soru sayıları biliniyorsa onlarla denetlenir */
export function toplamNet(x: Deneme, soru: Record<TestKodu, number | null> = { gy: null, gk: null }, bolen = YANLIS_BOLENI): number | null {
  const a = net(x.gy.d, x.gy.y, soru.gy, bolen), b = net(x.gk.d, x.gk.y, soru.gk, bolen);
  return a === null || b === null ? null : a + b;
}

export interface TrendNoktasi { x: number; y: number; deger: number; i: number }

/**
 * Mini grafik noktaları: değerler sırayla [pay, gen − pay] yatayına, [pay, yuk − pay] dikeyine
 * yerleştirilir (büyük değer yukarıda). null değerler atlanır ama sıraları korunur.
 */
export function trendNoktalari(degerler: readonly (number | null)[], gen: number, yuk: number, pay = 6): TrendNoktasi[] {
  const dolu = degerler.map((deger, i) => ({ deger, i })).filter((p): p is { deger: number; i: number } => sonlu(p.deger));
  if (!dolu.length) return [];
  const enAz = Math.min(...dolu.map((p) => p.deger)), enCok = Math.max(...dolu.map((p) => p.deger));
  const n = degerler.length;
  const x = (i: number) => (n === 1 ? gen / 2 : pay + ((gen - 2 * pay) * i) / (n - 1));
  const y = (v: number) => (enCok === enAz ? yuk / 2 : yuk - pay - ((yuk - 2 * pay) * (v - enAz)) / (enCok - enAz));
  return dolu.map((p) => ({ x: x(p.i), y: y(p.deger), deger: p.deger, i: p.i }));
}

/* ------------------------------------------------------------------ */
/* Adres çubuğu: ?d=lisans&gy=40-8&gk=35-10                            */
/* ------------------------------------------------------------------ */

/** "40-8" → {d:40, y:8}; boş veya bozuksa null */
export function dyOku(s: string | null): DY | null {
  const m = /^(\d{1,3})-(\d{1,3})$/.exec((s ?? "").trim());
  return m ? { d: Number(m[1]), y: Number(m[2]) } : null;
}
export const dyYaz = (d: DY) => `${d.d}-${d.y}`;
