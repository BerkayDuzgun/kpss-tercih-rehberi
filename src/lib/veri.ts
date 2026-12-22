import { SITE } from "./site";

export const SEVIYELER = ["lisans", "onlisans", "ortaogretim"] as const;
export type Seviye = (typeof SEVIYELER)[number];
export const SEVIYE: Record<Seviye, { ad: string; puan: string; tablo: string; genel: string }> = {
  lisans: { ad: "Lisans", puan: "P3", tablo: "Tablo-3", genel: "4001" },
  onlisans: { ad: "Ön Lisans", puan: "P93", tablo: "Tablo-2", genel: "3001" },
  ortaogretim: { ad: "Ortaöğretim", puan: "P94", tablo: "Tablo-1", genel: "2001" },
};

/** Tercihleri hâlâ açık olan dönem (puanı yok) ve sonucu açıklanmış son dönem */
export const ACIK = "2026-2";
export const SONUC = "2026-1";
export type Donem = typeof ACIK | typeof SONUC;
export const donemAdi = (d: string) => `KPSS-${d.replace("-", "/")}`;

export interface Ham {
  donem: Donem; kod: string; kurum: string; istihdam: string; unvan: string; il: string; ilce: string | null;
  birim: string | null; teskilat: string | null; adet: number; nitelik: string[];
  yer: number | null; min: number | null; max: number | null;
}
/** Aynı kurum, unvan ve ildeki sonuçlanmış dönem kadroları */
/**
 * Açık dönem kadrosunun geçen dönem karşılığı.
 * ilceli: aynı kurum, unvan, il, ilçe ve öğrenim kodları; yaklasik: aynı (ve aynı anlamlı) öğrenim kodlu karşılık yok, yalnızca kurum-unvan-il eşleşti.
 */
interface Referans { min: number | null; max: number | null; kadro: number; bos: number; yaklasik: boolean; ilceli: boolean }
/** Referansın kapsamını anlatan ortak metin; arkasına “kadrolar” gelir */
export const refKapsami = (r: Referans | null) =>
  !r || r.yaklasik ? "aynı kurum, unvan ve ildeki" : r.ilceli ? "aynı kurum, unvan, il, ilçe ve bölüm kodlu" : "aynı kurum, unvan, il ve bölüm kodlu";
/** Bir dönemin en küçük / en büyük yerleştirme puanı. yaklasik: aynı (ve aynı anlamlı) bölüm kodlu karşılık yok, yalnızca kurum, unvan ve ile göre eşleşti; ilceli: ilçe de aynı */
export interface DonemPuani { donem: string; min: number | null; max: number | null; kadro: number; bos: number; yaklasik: boolean; ilceli?: boolean }
export interface Kadro extends Ham { seviye: Seviye; ref: Referans | null; ara: string; /** eskiden yeniye dönem puanları */ seyir: DonemPuani[] }
/** Geçmiş dönem: sonuç (min-max) dosyası ve kadro tablosundan ilçe ile nitelik kodları */
export const GECMIS = "2025-2";
export interface GecmisHam {
  donem: string; kod: string; kurum: string; il: string; teskilat: string; unvan: string; kont: number; yer: number; bos: number;
  min: number | null; max: number | null; ilce: string | null; nitelik: string[] | null;
}
/** Aynı ad ve metin binlerce satırda yinelenir: her biri bir kez sadeleştirilir (telefonda açılışı belirgin kısaltır) */
function bellekli(f: (x: string) => string) {
  const m = new Map<string, string>();
  return (x: string) => { let y = m.get(x); if (y === undefined) m.set(x, y = f(x)); return y; };
}
/** Kurum adlarında dönemler arası yazım farkı (“A.Ş” / “A.Ş.”, boşluk) eşleşmeyi bozmasın */
const ad = bellekli((x: string) => x.toLocaleUpperCase("tr-TR").replace(/[^0-9A-ZÇĞİÖŞÜ]/g, ""));
const gecmisAnahtar = (r: { kurum: string; unvan: string; il: string }) => `${ad(r.kurum)}|${ad(r.unvan)}|${ad(r.il)}`;

/** Türkçe harf, şapka ve büyük/küçük farkını yok sayan arama anahtarı */
export const sade = (s: string) =>
  s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

/** Birlikte kullanılan veri dosyaları hep aynı sürümden gelsin: sayfanın derlendiği verinin özeti adrese eklenir */
export const veriAdresi = (dosya: string) => {
  const v = typeof document === "undefined" ? "" : document.documentElement.dataset.veri;
  return `${SITE.base}/data/${dosya}.json${v ? `?v=${v}` : ""}`;
};
let boyandi: Promise<void> | null = null;
/** İlk kare çizildikten sonra çözülür. Veri dosyaları (60-120 KB) ilk boyamayla bant genişliği yarışmasın diye
 *  istekler bunu bekler; ilk kareden sonra hemen çözülmüş olur, gecikme bir kareyi (~16 ms) geçmez. */
export function ilkBoyama(): Promise<void> {
  if (typeof requestAnimationFrame === "undefined") return Promise.resolve();
  // Arka plan sekmesinde kare çizilmez: orada beklemeden başlatılır
  if (document.visibilityState === "hidden") return Promise.resolve();
  return (boyandi ??= new Promise((tamam) => requestAnimationFrame(() => setTimeout(tamam, 0))));
}
const bellek = new Map<string, Promise<unknown>>();
function json<T>(ad: string): Promise<T> {
  let p = bellek.get(ad) as Promise<T> | undefined;
  if (!p) {
    p = ilkBoyama().then(() => fetch(veriAdresi(ad))).then((r) => {
      if (!r.ok) throw new Error(`${ad} yüklenemedi (${r.status})`);
      return r.json() as Promise<T>;
    });
    p.catch(() => bellek.delete(ad));
    bellek.set(ad, p);
  }
  return p;
}

export type Sozluk = Record<string, Record<string, string>>;
export const nitelikler = () => json<Sozluk>("nitelik_kodlari");

const anahtar = (k: Pick<Ham, "kurum" | "unvan" | "il">) => `${k.kurum}|${k.unvan}|${k.il}`;
/** Daha sıkı eşleşme: aynı kurum-unvan-il ve aynı öğrenim (bölüm) kodları */
const tamAnahtar = (k: Pick<Ham, "kurum" | "unvan" | "il" | "nitelik">) => `${anahtar(k)}|${k.nitelik.filter((n) => ogrenimKodu(n)).sort().join(",")}`;
/** Ham satırlardan kadroları kurar: 2026/1 referansı ve dönemlik seyir. Tarayıcıdaki arama ile derlemedeki açılış sayfaları aynı işlevi kullanır */
export function kadroKur(s: Seviye, rows: Ham[], soz: Sozluk, onceki: GecmisHam[]): Kadro[] {
  const ref = new Map<string, Referans>(), tam = new Map<string, Referans>(), ilceli = new Map<string, Referans>();
  const ekle = (m: Map<string, Referans>, k: string, r: Ham, yaklasik: boolean, ilce = false) => {
    const v = m.get(k) ?? { min: null, max: null, kadro: 0, bos: 0, yaklasik, ilceli: ilce };
    v.kadro++;
    if (r.min === null) v.bos++;
    else { v.min = v.min === null ? r.min : Math.min(v.min, r.min); v.max = Math.max(v.max ?? 0, r.max ?? r.min); }
    m.set(k, v);
  };
  for (const r of rows) {
    if (r.donem !== SONUC) continue;
    ekle(ilceli, `${tamAnahtar(r)}|${r.ilce ?? ""}`, r, false, true);
    ekle(tam, tamAnahtar(r), r, false);
    ekle(ref, anahtar(r), r, true);
  }
  // Kod numarası aynı kalıp anlamı değişebilir (ör. 3313): öğrenim kodlarının iki dönemdeki metni aynı değilse tam eşleşme sayılmaz
  const sadeMetin = bellekli((t) => t.replace(/\s+/g, "").replace(/\.$/, ""));
  const metin = (d: string, n: string) => sadeMetin(soz[d]?.[n] ?? ""); // boşluk ve sondaki nokta anlam taşımaz
  const ayniAnlam = (r: Ham) => r.nitelik.filter(ogrenimKodu).every((n) => metin(ACIK, n) !== "" && metin(ACIK, n) === metin(SONUC, n));
  // Önce aynı ilçe + bölüm kodlu karşılık, sonra aynı bölüm kodlu; yoksa kurum-unvan-il geneli (yaklaşık diye işaretli)
  const bul = (r: Ham) => {
    const genel = ref.get(anahtar(r)) ?? null; // genel eşleşme yoksa daha dar olanlar da yoktur
    if (!genel || !ayniAnlam(r)) return genel;
    const t = tamAnahtar(r);
    return ilceli.get(`${t}|${r.ilce ?? ""}`) ?? tam.get(t) ?? genel;
  };
  // Geçmiş dönem: 2026 eşleşmesiyle aynı sıra (ilçe + bölüm kodu, bölüm kodu, kurum-unvan-il). Kurum adları yazım farkına karşı sadeleştirilir.
  const gBolum = (n: string[] | null) => (n ?? []).filter(ogrenimKodu).sort().join(",");
  const gIlce = new Map<string, DonemPuani>(), gTam = new Map<string, DonemPuani>(), gGenel = new Map<string, DonemPuani>();
  const gEkle = (m: Map<string, DonemPuani>, k: string, g: GecmisHam, yaklasik: boolean, ilceli: boolean) => {
    const v = m.get(k) ?? { donem: g.donem, min: null, max: null, kadro: 0, bos: 0, yaklasik, ilceli };
    v.kadro++;
    if (g.min === null) v.bos++;
    else { v.min = v.min === null ? g.min : Math.min(v.min, g.min); v.max = Math.max(v.max ?? 0, g.max ?? g.min); }
    m.set(k, v);
  };
  for (const g of onceki) {
    const k = gecmisAnahtar(g);
    if (g.nitelik) { const b = gBolum(g.nitelik); gEkle(gIlce, `${k}|${b}|${ad(g.ilce ?? "")}`, g, false, true); gEkle(gTam, `${k}|${b}`, g, false, false); }
    gEkle(gGenel, k, g, true, false);
  }
  const gecmisBul = (r: Ham) => {
    const k = gecmisAnahtar(r), genel = gGenel.get(k);
    if (!genel) return undefined;
    const b = gBolum(r.nitelik);
    const ayni = r.nitelik.filter(ogrenimKodu).every((n) => metin(r.donem, n) !== "" && metin(r.donem, n) === metin(GECMIS, n));
    return (ayni ? gIlce.get(`${k}|${b}|${ad(r.ilce ?? "")}`) ?? gTam.get(`${k}|${b}`) : undefined) ?? genel;
  };
  const seyir = (r: Ham, ref: Referans | null): DonemPuani[] => {
    const l: DonemPuani[] = [];
    const g = gecmisBul(r);
    if (g) l.push(g);
    if (r.donem === SONUC) l.push({ donem: SONUC, min: r.min, max: r.max, kadro: 1, bos: r.min === null ? r.adet : 0, yaklasik: false });
    else if (ref) l.push({ donem: SONUC, min: ref.min, max: ref.max, kadro: ref.kadro, bos: ref.bos, yaklasik: ref.yaklasik, ilceli: ref.ilceli });
    return l;
  };
  return rows.map((r) => {
    const ref = r.donem === ACIK ? bul(r) : null;
    let ara: string | undefined; // arama metni pahalıdır; ilk aramada kurulur, açılışı geciktirmez
    return {
    ...r, seviye: s, ref, seyir: seyir(r, ref),
    get ara() { return ara ??= sade(`${r.kod} ${r.kurum} ${r.unvan} ${r.il} ${r.ilce ?? ""} ${r.birim ?? ""} ${r.nitelik.join(" ")} ${r.nitelik.map((n) => soz[r.donem]?.[n] ?? "").join(" ")}`); },
  };
  });
}
const kadroBellek = new Map<Seviye, Promise<Kadro[]>>();
export function kadrolar(s: Seviye): Promise<Kadro[]> {
  let p = kadroBellek.get(s);
  if (!p) {
    // Geçmiş dönem dosyası yüklenemezse seyir yalnızca 2026/1 ile kalır; arama bozulmaz
    p = Promise.all([json<Ham[]>(s), nitelikler(), json<GecmisHam[]>(`onceki_${s}`).catch(() => [] as GecmisHam[])]).then(([rows, soz, onceki]) => kadroKur(s, rows, soz, onceki));
    p.catch(() => kadroBellek.delete(s));
    kadroBellek.set(s, p);
  }
  return p;
}

/** Son iki dönemin en küçük puanları arasındaki değişim (ikisi de varsa) */
export function seyirFarki(k: Pick<Kadro, "seyir">): { onceki: DonemPuani; son: DonemPuani; fark: number } | null {
  const l = k.seyir.filter((x) => x.min !== null);
  if (l.length < 2) return null;
  const onceki = l[l.length - 2]!, son = l[l.length - 1]!;
  return { onceki, son, fark: son.min! - onceki.min! };
}

/** Karşılaştırma ve listeleme için kadronun “taban” puanı: sonuç döneminde kendi puanı, açık dönemde referansı */
export const taban = (k: Kadro) => (k.donem === SONUC ? k.min : k.ref?.min ?? null);
import { okunur } from "./bicim";
export { fark, okunur, puan, puanOku, sayi, tarih } from "./bicim";
export const yer = (k: Pick<Kadro, "il" | "ilce">) => okunur(k.ilce && k.ilce !== "MERKEZ" ? `${k.il} / ${k.ilce}` : k.il);

/** Öğrenim kodları (2xxx ortaöğretim, 3xxx ön lisans, 4xxx lisans): kadroda birden çoksa birini karşılamak yeterlidir (VEYA) */
/** Öğrenim (bölüm) kodu: 2xxx, 3xxx, 4xxx. Sık çağrıldığı için düzenli ifade yerine karakter denetimi (/^[234]\d{3}$/ ile aynı) */
const rakam = (c: number) => c >= 48 && c <= 57;
export const ogrenimKodu = (kod: string) => kod.length === 4 && kod.charCodeAt(0) >= 50 && kod.charCodeAt(0) <= 52 && rakam(kod.charCodeAt(1)) && rakam(kod.charCodeAt(2)) && rakam(kod.charCodeAt(3));
/** Kadronun kodlarını iki satıra ayırır: öğrenim (VEYA) ve diğer şartlar (hepsi birlikte aranır, VE) */
/** Yükümlülük bildirmeyen (‑mak/‑mek ile bitmeyen) kod metni bilgi notudur, şart değildir: “Bu kadro/pozisyonda vardiya sistemi uygulanmaktadır.” (7300) */
export const bilgiNotu = (metin: string | undefined) => { const t = (metin ?? "").trim(); return t !== "" && !/^bakınız/iu.test(t) && !/m[ae]k\.?$/u.test(t); };
/** Öğrenim kodları (VEYA), şartlar (VE) ve bilgi notları; sözlük yüklenmeden bilgi notu ayrılamaz, şartlarda kalır */
export function kodGrubu(nitelik: string[], soz?: Record<string, string>) {
  const diger = nitelik.filter((n) => !ogrenimKodu(n));
  return { ogrenim: nitelik.filter(ogrenimKodu), sart: diger.filter((n) => !bilgiNotu(soz?.[n])), bilgi: diger.filter((n) => bilgiNotu(soz?.[n])) };
}
/** O dönemin sözlüğünde açıklamasında “YDS” geçen kodlar; kod anlamı asla sabit yazılmaz, her dönem metinden türetilir */
export function ydsKodlari(soz: Sozluk, donem: string): Set<string> {
  return new Set(Object.entries(soz[donem] ?? {}).filter(([, t]) => /\bYDS\b/.test(t)).map(([k]) => k));
}

/** Kadronun karşılaştırma puanı (sonuç döneminde kendi en düşüğü, açık dönemde geçen dönem referansı) ile adayın puanı */
type PuanDurumu = { durum: "ustunde" | "altinda"; fark: number; esik: number };
export function puanDurumu(k: Kadro, aday: number | null): PuanDurumu | null {
  const esik = taban(k);
  if (aday === null || esik === null) return null;
  return { durum: aday >= esik ? "ustunde" : "altinda", fark: Math.abs(aday - esik), esik };
}
/** Durumun her yerde aynı metni */
/** İstihdam şeklinin cümle içi yazımı: “KİT” kısaltması büyük kalır (“kit sözleşmeli personel” değil) */
export const istihdamKucuk = (a: string) => okunur(a).toLocaleLowerCase("tr-TR").replace(/^kit /u, "KİT ");
export const DURUM_METNI = { ustunde: "Puanınız tabana eşit ya da üstünde", altinda: "Puanınız tabanın altında" } as const;
