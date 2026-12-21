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

interface Ham {
  donem: Donem; kod: string; kurum: string; istihdam: string; unvan: string; il: string; ilce: string | null;
  birim: string | null; teskilat: string | null; adet: number; nitelik: string[];
  yer: number | null; min: number | null; max: number | null;
}
/** Aynı kurum, unvan ve ildeki sonuçlanmış dönem kadroları */
/**
 * Açık dönem kadrosunun geçen dönem karşılığı.
 * ilceli: aynı kurum, unvan, il, ilçe ve öğrenim kodları; yaklasik: aynı (ve aynı anlamlı) öğrenim kodlu karşılık yok, yalnızca kurum-unvan-il eşleşti.
 */
export interface Referans { min: number | null; max: number | null; kadro: number; bos: number; yaklasik: boolean; ilceli: boolean }
/** Referansın kapsamını anlatan ortak metin; arkasına “kadrolar” gelir */
export const refKapsami = (r: Referans | null) =>
  !r || r.yaklasik ? "aynı kurum, unvan ve ildeki" : r.ilceli ? "aynı kurum, unvan, il, ilçe ve bölüm kodlu" : "aynı kurum, unvan, il ve bölüm kodlu";
export interface Kadro extends Ham { seviye: Seviye; ref: Referans | null; ara: string }

/** Türkçe harf, şapka ve büyük/küçük farkını yok sayan arama anahtarı */
export const sade = (s: string) =>
  s.replace(/[İIı]/g, "i").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");

const bellek = new Map<string, Promise<unknown>>();
function json<T>(ad: string): Promise<T> {
  let p = bellek.get(ad) as Promise<T> | undefined;
  if (!p) {
    p = fetch(`${SITE.base}/data/${ad}.json`).then((r) => {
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
const kadroBellek = new Map<Seviye, Promise<Kadro[]>>();
export function kadrolar(s: Seviye): Promise<Kadro[]> {
  let p = kadroBellek.get(s);
  if (!p) {
    p = Promise.all([json<Ham[]>(s), nitelikler()]).then(([rows, soz]) => {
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
      const metin = (d: string, n: string) => (soz[d]?.[n] ?? "").replace(/\s+/g, "").replace(/\.$/, ""); // boşluk ve sondaki nokta anlam taşımaz
      const ayniAnlam = (r: Ham) => r.nitelik.filter(ogrenimKodu).every((n) => metin(ACIK, n) !== "" && metin(ACIK, n) === metin(SONUC, n));
      // Önce aynı ilçe + bölüm kodlu karşılık, sonra aynı bölüm kodlu; yoksa kurum-unvan-il geneli (yaklaşık diye işaretli)
      const bul = (r: Ham) => (ayniAnlam(r) ? ilceli.get(`${tamAnahtar(r)}|${r.ilce ?? ""}`) ?? tam.get(tamAnahtar(r)) : undefined) ?? ref.get(anahtar(r)) ?? null;
      return rows.map((r) => ({
        ...r, seviye: s, ref: r.donem === ACIK ? bul(r) : null,
        ara: sade(`${r.kod} ${r.kurum} ${r.unvan} ${r.il} ${r.ilce ?? ""} ${r.birim ?? ""} ${r.nitelik.join(" ")} ${r.nitelik.map((n) => soz[r.donem]?.[n] ?? "").join(" ")}`),
      }));
    });
    p.catch(() => kadroBellek.delete(s));
    kadroBellek.set(s, p);
  }
  return p;
}

/** Karşılaştırma ve listeleme için kadronun “taban” puanı: sonuç döneminde kendi puanı, açık dönemde referansı */
export const taban = (k: Kadro) => (k.donem === SONUC ? k.min : k.ref?.min ?? null);
import { okunur } from "./bicim";
export { fark, okunur, puan, puanOku, sayi, tarih } from "./bicim";
export const yer = (k: Pick<Kadro, "il" | "ilce">) => okunur(k.ilce && k.ilce !== "MERKEZ" ? `${k.il} / ${k.ilce}` : k.il);

/** Öğrenim kodları (2xxx ortaöğretim, 3xxx ön lisans, 4xxx lisans): kadroda birden çoksa birini karşılamak yeterlidir (VEYA) */
export const ogrenimKodu = (kod: string) => /^[234]\d{3}$/.test(kod);
/** Kadronun kodlarını iki satıra ayırır: öğrenim (VEYA) ve diğer şartlar (hepsi birlikte aranır, VE) */
export const kodGrubu = (nitelik: string[]) => ({ ogrenim: nitelik.filter(ogrenimKodu), sart: nitelik.filter((n) => !ogrenimKodu(n)) });
/** O dönemin sözlüğünde açıklamasında “YDS” geçen kodlar; kod anlamı asla sabit yazılmaz, her dönem metinden türetilir */
export function ydsKodlari(soz: Sozluk, donem: string): Set<string> {
  return new Set(Object.entries(soz[donem] ?? {}).filter(([, t]) => /\bYDS\b/.test(t)).map(([k]) => k));
}

/** Kadronun karşılaştırma puanı (sonuç döneminde kendi en düşüğü, açık dönemde geçen dönem referansı) ile adayın puanı */
export type PuanDurumu = { durum: "ustunde" | "altinda"; fark: number; esik: number };
export function puanDurumu(k: Kadro, aday: number | null): PuanDurumu | null {
  const esik = taban(k);
  if (aday === null || esik === null) return null;
  return { durum: aday >= esik ? "ustunde" : "altinda", fark: Math.abs(aday - esik), esik };
}
/** Durumun her yerde aynı metni */
export const DURUM_METNI = { ustunde: "Tabanın üstünde", altinda: "Tabanın altında" } as const;
