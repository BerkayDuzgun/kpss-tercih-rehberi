"use client";
import { useSyncExternalStore } from "react";
import { SEVIYELER, type Seviye } from "./veri";

/** Tercih listesinde yalnızca kodu ve düzeyi saklanır; ayrıntı her açılışta güncel veriden okunur */
export interface Kayit { kod: string; s: Seviye }
const PREFIX = "kpss:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();
const sev = (x: unknown): x is Seviye => (SEVIYELER as readonly unknown[]).includes(x);
/** Elle düzenlenmiş veya eski sürümden kalan kayıtlar arayüzü çökertmesin diye biçim denetimi */
const GECERLI: Record<string, (x: unknown) => boolean> = {
  liste: (x) => Array.isArray(x),
  seviye: sev,
  puan: (x) => !!x && typeof x === "object" && !Array.isArray(x),
  kodlar: (x) => Array.isArray(x) && x.every((k) => typeof k === "string"),
  cerez: (x) => x === "kabul" || x === "gerekli" || x === "bekliyor",
};
/** Kadro kodunun ilk hanesi tabloyu gösterir: 1 ortaöğretim, 2 ön lisans, 3 lisans (ÖSYM Tablo-1/2/3) */
const KOD_DUZEY: Record<string, Seviye> = { "1": "ortaogretim", "2": "onlisans", "3": "lisans" };
/** Paylaşılan bağlantıdaki kod listesini (“302010101.202010822”) kayda çevirir; geçersiz kodlar atlanır */
export function koddanListe(ham: string | null): Kayit[] {
  const g = new Set<string>();
  return (ham ?? "").split(/[.,\s]+/).filter((k) => /^[123]\d{8}$/.test(k) && !g.has(k) && !!g.add(k)).slice(0, TERCIH_SINIRI).map((kod) => ({ kod, s: KOD_DUZEY[kod[0]!]! }));
}
/** Kayıtlı liste okunurken kaybolan kayıt: -1 hiç okunamadı, n > 0 ayıklanan kayıt sayısı. Kullanıcıya açıklanır */
let listeKaybi = 0;
/** Tekrarlanan kodları ayıklar ve listeyi sınırda keser */
const duzelt = (ad: string, x: unknown) => {
  // Tek bozuk kayıt tüm listeyi silmesin: geçersiz öğeler ayıklanır, geçerliler korunur.
  // Düz kod dizisi (["302010101", …]) biçimindeki kayıtlar düzeyi koddan çıkarılarak kurtarılır
  if (ad === "liste") {
    const ham = x as unknown[], g = new Set<string>();
    const l = ham.map((k) => (typeof k === "string" && /^[123]\d{8}$/.test(k) ? { kod: k, s: KOD_DUZEY[k[0]!]! } : k) as Kayit)
      .filter((k) => !!k && typeof k.kod === "string" && sev(k.s) && !g.has(k.kod) && !!g.add(k.kod)).slice(0, TERCIH_SINIRI);
    listeKaybi = ham.length - l.length;
    return l;
  }
  if (ad === "puan") return Object.fromEntries(Object.entries(x as object).filter(([k, v]) => sev(k) && typeof v === "number" && v >= 50 && v <= 100));
  if (ad === "kodlar") return [...new Set(x as string[])];
  return x;
};

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  if (ad === "liste") listeKaybi = 0;
  try { if (ham !== null) { const x: unknown = JSON.parse(ham); if (GECERLI[ad]?.(x) ?? true) deger = duzelt(ad, x) as T; else if (ad === "liste") listeKaybi = -1; } }
  catch { if (ad === "liste") listeKaybi = -1; /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
/** Bileşen dışından (ör. adres çubuğu kodlayıcısı) güvenli okuma */
export const depodanOku = <T,>(ad: string, bos: T) => oku(ad, bos);
export function yaz<T>(ad: string, deger: T) {
  if (ad === "liste") listeKaybi = 0;
  const ham = JSON.stringify(deger);
  try { localStorage.setItem(PREFIX + ad, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  bellek.set(ad, { ham, deger });
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
function kalici<T>(ad: string, bos: T) {
  return () => useSyncExternalStore(abone, () => oku(ad, bos), () => bos);
}

const BOS: Kayit[] = [];
const BOS_KOD: string[] = [];
const BOS_PUAN: Partial<Record<Seviye, number>> = {};
/** ÖSYM tercih kılavuzu: en fazla 30 kadro veya pozisyon */
export const TERCIH_SINIRI = 30;
export const useListe = kalici<Kayit[]>("liste", BOS);
/** Kayıtlı listeden okunamayan kayıt (bkz. listeKaybi); liste okunduktan sonra çağrılır */
export const useListeKaybi = () => useSyncExternalStore(abone, () => { oku("liste", BOS); return listeKaybi; }, () => 0);
export const useSeviye = kalici<Seviye>("seviye", "lisans");
export const usePuanlar = kalici("puan", BOS_PUAN);
export const useKodlar = kalici<string[]>("kodlar", BOS_KOD);
export const useOnay = kalici<"kabul" | "gerekli" | "bekliyor">("cerez", "bekliyor");

export function puanYaz(s: Seviye, p: number | null) {
  const v = { ...oku("puan", BOS_PUAN) };
  if (p === null) delete v[s]; else v[s] = p;
  yaz("puan", v);
}
export function kodDegistir(kod: string) {
  const l = oku("kodlar", BOS_KOD);
  yaz("kodlar", l.includes(kod) ? l.filter((x) => x !== kod) : [...l, kod]);
}
export function listeDegistir(k: Kayit): boolean {
  const l = oku("liste", BOS);
  if (l.some((x) => x.kod === k.kod)) { yaz("liste", l.filter((x) => x.kod !== k.kod)); return true; }
  if (l.length >= TERCIH_SINIRI) return false;
  yaz("liste", [...l, { kod: k.kod, s: k.s }]);
  return true;
}
export function tasi(i: number, j: number) {
  const l = [...oku("liste", BOS)];
  if (j < 0 || j >= l.length || i === j) return;
  const [x] = l.splice(i, 1);
  l.splice(j, 0, x!);
  yaz("liste", l);
}
