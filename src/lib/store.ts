"use client";
import { useSyncExternalStore } from "react";
import type { Seviye } from "./veri";

/** Tercih listesinde yalnızca kodu ve düzeyi saklanır; ayrıntı her açılışta güncel veriden okunur */
export interface Kayit { kod: string; s: Seviye }
const PREFIX = "kpss:";
const dinleyen = new Set<() => void>();
const bellek = new Map<string, { ham: string | null; deger: unknown }>();

function oku<T>(ad: string, bos: T): T {
  let ham: string | null = null;
  try { ham = localStorage.getItem(PREFIX + ad); } catch { return (bellek.get(ad)?.deger as T) ?? bos; }
  const b = bellek.get(ad);
  if (b && b.ham === ham) return b.deger as T;
  let deger = bos;
  try { if (ham !== null) deger = JSON.parse(ham) as T; } catch { /* bozuk kayıt: varsayılan */ }
  bellek.set(ad, { ham, deger });
  return deger;
}
export function yaz<T>(ad: string, deger: T) {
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
