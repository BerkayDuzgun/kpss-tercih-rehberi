// KPSS net ve puan hesabı: saf işlevler. Çalışma zamanında hiçbir modül içe aktarılmaz;
// böylece `node --test --experimental-strip-types src/lib/hesap.test.ts` dosyayı doğrudan çalıştırır.

/**
 * public/data/hesap.json yayımlandı (scripts/build_hesap.py üretir): arayüz dosyayı yükler.
 * 100'lük puanın gösterilip gösterilemeyeceği ayrıca olcekVar() ile denetlenir.
 */
export const HESAP_VAR = true;
/**
 * Netten 100'lük KPSS puanı tahmini kapalı. ÖSYM, ASP dağılımının ortalamasını (X), standart sapmasını (S) ve en yüksek
 * değerini (B) arşivdeki belgelerinde vermiyor; kalibrasyon için gerçek sonuç belgesi örneği de yok. Arayüz, hesap.json'da ölçek bulunsa bile
 * bu bayrak true yapılmadan puan göstermez. Kalibrasyon altyapısı (scripts/build_hesap.py) hazır bekler.
 */
export const PUAN_TAHMINI = false;
/** Puan tahmini kapalıyken puan-hesapla ve kpss-nasil-isler sayfalarında gösterilen açıklama */
export const PUAN_TAHMINI_YOK = "Ağırlıklı standart puan (ASP) dağılımının ortalaması, standart sapması ve en yüksek değeri arşivimizdeki ÖSYM belgelerinde yer almıyor; bu nedenle net sayınızdan KPSS puanı tahmini yapmıyoruz.";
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
 * Kaç yanlışın bir doğruyu götürdüğü. 2026-KPSS Lisans Kılavuzu, madde 3.10 (s. 22):
 * "doğru cevap sayısından yanlış cevap sayısının dörtte biri çıkarılarak ham puanlar bulunacak".
 * Bu kılavuz yalnızca lisans düzeyini kapsar; ortaöğretim/ön lisans kılavuzu ayrıca hazırlanır (madde 1.4, s. 1).
 * hesap.json içindeki `yanlisBoleni` doluysa o kullanılır.
 */
export const YANLIS_BOLENI = 4;

/**
 * Test başına soru sayısı. Lisans: 2026-KPSS Lisans Kılavuzu, madde 3.1 (s. 16) tablosu
 * "Genel Yetenek (60) ve Genel Kültür (60)", toplam 120 soru, 130 dakika.
 * Ön lisans ve ortaöğretim bu kılavuzun kapsamında değildir (madde 1.4, s. 1): null.
 */
export const KILAVUZ_SORU: Record<HesapSeviye, Record<TestKodu, number | null>> = {
  lisans: { gy: 60, gk: 60 },
  onlisans: { gy: null, gk: null },
  ortaogretim: { gy: null, gk: null },
};

/**
 * KPSSP3 ağırlıkları: 2026-KPSS Lisans Kılavuzu, Tablo-2 "KPSS Puan Türleri" (s. 36):
 * Genel Yetenek 0,50 · Genel Kültür 0,50. P93 ve P94 bu tabloda yer almaz.
 * hesap.json içindeki P3 ağırlıkları scripts/build_hesap.py ile aynı tablodan okunur ve bununla eşit olmalıdır.
 */
export const P3_AGIRLIK: Readonly<Record<TestKodu, number>> = { gy: 0.5, gk: 0.5 };

/* ------------------------------------------------------------------ */
/* hesap.json şeması (üretici: scripts/build_hesap.py)                 */
/* ------------------------------------------------------------------ */

/** Bir testin (Genel Yetenek veya Genel Kültür) ÖSYM değerlendirmesindeki değerleri */
export interface TestKatsayi {
  /** Testteki soru sayısı (kılavuz madde 3.1 ve sayısal bilgiler Tablo 2). Bilinmiyorsa null. */
  soru: number | null;
  /** Ortalama ve standart sapmanın hesaplandığı aday sayısı (yalnızca en az 1 neti olanlar). */
  aday?: number | null;
  /** Bu testteki ham puan (net) ortalaması (ÖSYM sayısal bilgiler, Tablo 2). */
  ort: number | null;
  /** Aynı dağılımın standart sapması; 0'dan büyük olmalı. */
  ss: number | null;
  /** Bu puan türünde testin standart puanının ağırlığı (kılavuz Tablo-2; ör. 0,50 için 0.5). */
  agirlik: number | null;
}

/** Gerçek sonuç belgesi örnekleriyle yapılan ölçek kalibrasyonunun özeti */
export interface Kalibrasyon {
  /** Kullanılan örnek sayısı (data/raw/sb/kalibrasyon.json) */
  ornek: number;
  /** En büyük |resmî puan − hesaplanan puan|; örnek yoksa null */
  enBuyukArtik: number | null;
  /** En az 3 örnekle artık denetimi yapıldıysa true (2 örnek her zaman tam oturur, denetim sayılmaz) */
  denetlendi: boolean;
  dosya: string | null;
}

/** Bir puan türünün (P3, P93, P94) hesap adımları için gereken değerler */
export interface PuanTuruKatsayi {
  /** Puan türünün dayandığı oturum, ör. "2026-KPSS Lisans, Genel Yetenek - Genel Kültür oturumu". */
  oturum: string;
  testler: Record<TestKodu, TestKatsayi>;
  /**
   * 100'lük ölçek: puan = sabit + carpan · Σ w·z. Kılavuz standart puanın ölçeğini (ör. 50 + 10·z) yazmaz;
   * KPSS formülü ASP'ye, standart puan z'ye göre doğrusal olduğundan bu iki sabit ancak gerçek sonuç belgesi
   * örnekleriyle (kalibrasyon) bulunur. Örnek yoksa ikisi de null ve 100'lük puan gösterilmez.
   */
  olcek: { carpan: number | null; sabit: number | null };
  kalibrasyon?: Kalibrasyon | null;
}

export interface HesapKaynagi { ad: string; dosya: string; sha256: string; yer: string; icerik: string }

/** public/data/hesap.json dosyasının tamamı */
export interface HesapVerisi {
  /** Kaynak belgelerin kısa adı (arayüzde Kaynak satırı). */
  kaynak: string;
  /** Değerlerin okunduğu tarih (YYYY-AA-GG). */
  okundu: string;
  /** Kaç yanlışın bir doğruyu götürdüğü (sınav kılavuzundan). null ise YANLIS_BOLENI kullanılır. */
  yanlisBoleni: number | null;
  /** Standart puan hesaplanması için bir testte gereken en az net (madde 3.10). null ise EN_AZ_NET. */
  enAzNet?: number | null;
  /** Kaynaklarda standart puanın ölçeğini anlatan bir ifade bulunduysa o ifade; bulunmadıysa null. */
  spOlcegi?: string | null;
  /** Her değerin dosya, sayfa ve tablo/madde künyesi */
  kaynaklar?: HesapKaynagi[];
  /** Puan türü başına değerler; arşivde kaynağı olmayan tür null kalır. */
  puanTurleri: Record<PuanTuru, PuanTuruKatsayi | null>;
}

const sonlu = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const sayiVeyaNull = (x: unknown) => x === null || sonlu(x);
const istegeBagliSayi = (x: unknown) => x === undefined || sayiVeyaNull(x);

/** Dosyadan gelen değerin biçimini denetler; bozuk dosya arayüzü çökertmesin diye (scripts/validate_hesap.py ile aynı kurallar) */
export function hesapVerisiMi(x: unknown): x is HesapVerisi {
  if (!x || typeof x !== "object") return false;
  const v = x as Partial<HesapVerisi>;
  if (typeof v.kaynak !== "string" || !sayiVeyaNull(v.yanlisBoleni ?? null) || !istegeBagliSayi(v.enAzNet)) return false;
  if (!(v.spOlcegi === undefined || v.spOlcegi === null || typeof v.spOlcegi === "string")) return false;
  if (v.kaynaklar !== undefined && !(Array.isArray(v.kaynaklar) && v.kaynaklar.every((k) =>
    !!k && typeof k === "object" && (["ad", "dosya", "sha256", "yer", "icerik"] as const).every((a) => typeof k[a] === "string")))) return false;
  if (!v.puanTurleri || typeof v.puanTurleri !== "object") return false;
  return (["P3", "P93", "P94"] as const).every((t) => {
    const p = v.puanTurleri![t];
    if (p === null || p === undefined) return true;
    if (!p.testler || !p.olcek) return false;
    const testOk = TESTLER.every((k) => {
      const s = p.testler[k];
      return !!s && sayiVeyaNull(s.soru) && sayiVeyaNull(s.ort) && sayiVeyaNull(s.ss) && sayiVeyaNull(s.agirlik) && istegeBagliSayi(s.aday);
    });
    const kal = p.kalibrasyon;
    const kalOk = kal === undefined || kal === null
      || (Number.isInteger(kal.ornek) && sayiVeyaNull(kal.enBuyukArtik) && typeof kal.denetlendi === "boolean");
    return testOk && kalOk && sayiVeyaNull(p.olcek.carpan) && sayiVeyaNull(p.olcek.sabit);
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
/* Standart değer (z), ağırlıklı toplam ve puan                        */
/* ------------------------------------------------------------------ */

/**
 * 2026-KPSS Lisans Kılavuzu madde 3.10 (s. 22): "Bir testte, en az 1 ham puanı (net) bulunmayan adaylar
 * bu test için yapılacak hesaplamalara alınmayacaklar ve bu adaylara bu test için standart puan hesaplanmayacaktır."
 * Sayısal bilgiler Tablo 2'nin ortalama/standart sapması da yalnızca bu koşulu sağlayan adaylardan hesaplanmıştır.
 */
export const EN_AZ_NET = 1;

/**
 * Testin standart değeri z = (net − ort) / ss: netin, o testin ortalamasından kaç standart sapma uzakta olduğu.
 * Net en az EN_AZ_NET değilse, net geçersizse ya da ort/ss yoksa null (kılavuz madde 3.10).
 * ÖSYM'nin standart puanı (SP) z'nin doğrusal bir dönüşümüdür; dönüşümün sabitleri kaynaklarda yazmaz.
 */
export function zDegeri(n: number | null, t: TestKatsayi | null | undefined, enAz: number = EN_AZ_NET): number | null {
  if (!sonlu(n) || !t || n < enAz || !sonlu(t.ort) || !sonlu(t.ss) || t.ss <= 0) return null;
  return (n - t.ort) / t.ss;
}

/** Her test için z (null olabilir) */
export function zDegerleri(netler: Record<TestKodu, number | null>, k: PuanTuruKatsayi | null, enAz: number = EN_AZ_NET): Record<TestKodu, number | null> {
  return { gy: zDegeri(netler.gy, k?.testler.gy, enAz), gk: zDegeri(netler.gk, k?.testler.gk, enAz) };
}

/**
 * Ağırlıklı standart değer Σ w·z (kılavuzdaki ASP'nin z cinsinden karşılığı). Herhangi bir z null ise null:
 * "ASP'nin hesaplanabilmesi için ... standart puanların tümünün olması gerekir" (madde 3.10, s. 22).
 */
export function agirlikliZ(netler: Record<TestKodu, number | null>, k: PuanTuruKatsayi | null, enAz: number = EN_AZ_NET): number | null {
  if (!k) return null;
  const z = zDegerleri(netler, k, enAz);
  let toplam = 0;
  for (const t of TESTLER) {
    const w = k.testler[t].agirlik, zt = z[t];
    if (zt === null || !sonlu(w)) return null;
    toplam += w * zt;
  }
  return toplam;
}

/** 100'lük puan için ölçek (kalibrasyon) var mı? */
export function olcekVar(k: PuanTuruKatsayi | null | undefined): boolean {
  return !!k && sonlu(k.olcek.carpan) && sonlu(k.olcek.sabit) && k.olcek.carpan > 0;
}

/**
 * Bir testte 1 net artışın Σ w·z'yi ne kadar artırdığı: w / ss. Ölçekten bağımsızdır ve tamamen kaynaklıdır.
 * Her testin SP'si aynı doğrusal ölçekle hesaplanıyorsa (varsayım; kılavuz ölçeği yazmaz) puana etkinin oranı da aynıdır.
 */
export function birNetDegeri(k: PuanTuruKatsayi | null): Record<TestKodu, number | null> {
  const f = (t: TestKodu) => {
    const x = k?.testler[t];
    return x && sonlu(x.agirlik) && sonlu(x.ss) && x.ss > 0 ? x.agirlik / x.ss : null;
  };
  return { gy: f("gy"), gk: f("gk") };
}

/** Hangi testin 1 neti daha değerli ve kaç kat? Eşitse veya değer yoksa null. */
export function birNetKarsilastir(k: PuanTuruKatsayi | null): { buyuk: TestKodu; kucuk: TestKodu; oran: number } | null {
  const d = birNetDegeri(k);
  if (d.gy === null || d.gk === null || d.gy === d.gk) return null;
  return d.gy > d.gk ? { buyuk: "gy", kucuk: "gk", oran: d.gy / d.gk } : { buyuk: "gk", kucuk: "gy", oran: d.gk / d.gy };
}

export interface PuanSonucu {
  puan: number;
  /** "Nasıl hesaplandı?" bölümünde sırayla gösterilen adımlar */
  adimlar: string[];
}

const yaz = (n: number) => n.toLocaleString("tr-TR", { maximumFractionDigits: 5 });

/**
 * 100'lük KPSS puanı: puan = sabit + carpan · Σ w·z. Yalnızca ölçek (kalibrasyon) varsa ve her testte
 * net ≥ EN_AZ_NET ise hesaplanır; aksi halde null döner, hiçbir değer varsayılmaz.
 * Kılavuzdaki formül 70 + 30·[2(ASP − X) − S] / ([2(B − X)] − S) ASP'ye göre doğrusaldır ve her testin
 * standart puanının aynı doğrusal ölçekle z'den elde edildiği varsayımıyla puan Σ w·z'nin doğrusal bir işlevidir.
 */
export function puanHesapla(netler: Record<TestKodu, number | null>, katsayi: PuanTuruKatsayi | null, enAz: number = EN_AZ_NET): PuanSonucu | null {
  if (!katsayi || !olcekVar(katsayi)) return null;
  const z = zDegerleri(netler, katsayi, enAz);
  const toplam = agirlikliZ(netler, katsayi, enAz);
  if (toplam === null) return null;
  const adimlar = TESTLER.map((k) => {
    const t = katsayi.testler[k];
    return `${TEST_ADI[k]} z: (${yaz(netler[k]!)} − ${yaz(t.ort!)}) / ${yaz(t.ss!)} = ${yaz(z[k]!)}`;
  });
  adimlar.push(`Ağırlıklı standart değer: ${TESTLER.map((k) => `${yaz(katsayi.testler[k].agirlik!)} × ${yaz(z[k]!)}`).join(" + ")} = ${yaz(toplam)}`);
  const { carpan, sabit } = katsayi.olcek as { carpan: number; sabit: number };
  const puan = sabit + carpan * toplam;
  adimlar.push(`100'lük ölçek: ${yaz(sabit)} + ${yaz(carpan)} × ${yaz(toplam)} = ${yaz(puan)}`);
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
