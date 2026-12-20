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
export interface Referans { min: number | null; max: number | null; kadro: number; bos: number }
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
const kadroBellek = new Map<Seviye, Promise<Kadro[]>>();
export function kadrolar(s: Seviye): Promise<Kadro[]> {
  let p = kadroBellek.get(s);
  if (!p) {
    p = Promise.all([json<Ham[]>(s), nitelikler()]).then(([rows, soz]) => {
      const ref = new Map<string, Referans>();
      for (const r of rows) {
        if (r.donem !== SONUC) continue;
        const k = anahtar(r), v = ref.get(k) ?? { min: null, max: null, kadro: 0, bos: 0 };
        v.kadro++;
        if (r.min === null) v.bos++;
        else { v.min = v.min === null ? r.min : Math.min(v.min, r.min); v.max = Math.max(v.max ?? 0, r.max ?? r.min); }
        ref.set(k, v);
      }
      return rows.map((r) => ({
        ...r, seviye: s, ref: r.donem === ACIK ? ref.get(anahtar(r)) ?? null : null,
        ara: sade(`${r.kod} ${r.kurum} ${r.unvan} ${r.il} ${r.ilce ?? ""} ${r.birim ?? ""} ${r.nitelik.join(" ")} ${r.nitelik.map((n) => soz[r.donem]?.[n] ?? "").join(" ")}`),
      }));
    });
    p.catch(() => kadroBellek.delete(s));
    kadroBellek.set(s, p);
  }
  return p;
}

/** ÖSYM puanları 5 ondalıkla yayımlar; karşılaştırma ile gösterim aynı hassasiyette olsun diye 5 haneye kadar gösterilir */
/** Karşılaştırma ve listeleme için kadronun “taban” puanı: sonuç döneminde kendi puanı, açık dönemde referansı */
export const taban = (k: Kadro) => (k.donem === SONUC ? k.min : k.ref?.min ?? null);
export const sayi = (n: number | null | undefined) => (n == null ? "—" : n.toLocaleString("tr-TR"));
export const puan = (n: number | null | undefined) =>
  n == null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 5 });
/** İki puan farkı: okunurluk için 3 hane, yuvarlanınca sıfır görünecek kadar küçükse 5 hane */
export const fark = (n: number) =>
  n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: n < 0.001 ? 5 : 3 });
/** "84,65" veya "84.65" yazımını kabul eder; 50–100 dışı değerleri reddeder */
export function puanOku(s: string): number | null {
  const n = Number(s.trim().replace(",", "."));
  return Number.isFinite(n) && n >= 50 && n <= 100 ? n : null;
}
export const yer = (k: Pick<Kadro, "il" | "ilce">) => (k.ilce && k.ilce !== "MERKEZ" ? `${k.il} / ${k.ilce}` : k.il);
