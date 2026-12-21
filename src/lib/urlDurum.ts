"use client";
// ORTAK DOSYA: yalnızca _ortak/dosyalar altında düzenlenir, `node _ortak/senkron.mjs` ile dağıtılır.
// Filtre durumunu adres çubuğuyla eşitler: paylaşılan veya yenilenen bağlantı aynı ekranı açar.
import { useEffect, useRef, useState, type RefObject } from "react";

/** Durumu sorgu parametrelerine yazan ve oradan okuyan iki saf işlev */
export interface UrlKodlayici<T> {
  /** Varsayılandan farklı olan alanları parametre olarak döndürür; boş değerleri yazmayın */
  yaz: (d: T) => Record<string, string | string[] | undefined>;
  /** Parametrelerden durumu kurar; bilinmeyen veya bozuk değerleri yok sayıp varsayılanı kullanın */
  oku: (p: URLSearchParams, varsayilan: T) => T;
}

/**
 * Çoklu değerler tek parametrede virgülle tutulur: ?il=Konya,Ankara
 * Değerlerden biri virgül içeriyorsa (ör. "Çevre, Şehircilik ve İklim Değişikliği Bakanlığı") parametre
 * tekrarlanır: ?kurum=A&kurum=B (tek değerde sonuna boş bir ?kurum= eklenir). Tekrarlı biçim bölünmez.
 */
export const liste = (p: URLSearchParams, ad: string) => {
  const t = p.getAll(ad);
  const ham = t.length > 1 ? t : (t[0] ?? "").split(",");
  return ham.map((s) => s.trim()).filter(Boolean);
};
export const sayiOku = (p: URLSearchParams, ad: string) => {
  const s = p.get(ad);
  if (s === null || s.trim() === "") return null;
  const n = Number(s.replace(",", "."));
  return Number.isFinite(n) ? n : null;
};

function sorgu(d: Record<string, string | string[] | undefined>) {
  const parca: string[] = [];
  const kodla = (k: string, v: string) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`;
  for (const [k, v] of Object.entries(d)) {
    if (Array.isArray(v) && v.some((x) => x.includes(","))) {
      const dolu = v.filter(Boolean);
      for (const x of dolu.length === 1 ? [...dolu, ""] : dolu) parca.push(kodla(k, x));
      continue;
    }
    const s = Array.isArray(v) ? v.join(",") : v;
    if (s) parca.push(kodla(k, s).replaceAll("%2C", ","));
  }
  const q = parca.join("&");
  return q ? `?${q}` : "";
}

/** Henüz adrese yazılmamış (250 ms bekleyen) değişiklikler */
const bekleyen = new Set<() => void>();
/** Bekleyen tüm durumları hemen adrese yazar; pushState'ten (ör. ayrıntı açmadan) önce çağırın */
export function bekleyenleriYaz() {
  for (const f of [...bekleyen]) f();
}
if (typeof window !== "undefined") {
  // Tıklama/dokunma ayrıntı açabilir: önce son filtre adrese geçsin ki geri tuşu onu kaybetmesin
  window.addEventListener("pointerdown", bekleyenleriYaz, true);
  window.addEventListener("keydown", (e) => e.key === "Enter" && bekleyenleriYaz(), true);
  window.addEventListener("pagehide", bekleyenleriYaz);
}

/**
 * useState gibi çalışır; ilk çizimde varsayılanı döndürür (statik derleme ile uyumlu),
 * ardından adresteki parametreleri okur. Değişiklikler 250 ms sonra (tıklama/Enter/sayfadan çıkışta hemen) geçmişi kirletmeden
 * (replaceState) adrese yazılır. Geri/ileri tuşlarında durum adresten yeniden okunur.
 */
export function useUrlDurum<T>(varsayilan: T, k: UrlKodlayici<T>) {
  const [d, setD] = useState<T>(varsayilan);
  const [hazir, setHazir] = useState(false);
  const ref = useRef({ varsayilan, k });
  useEffect(() => {
    const { varsayilan: v, k: kod } = ref.current;
    const yukle = () => setD(kod.oku(new URLSearchParams(location.search), v));
    yukle();
    setHazir(true);
    window.addEventListener("popstate", yukle);
    return () => window.removeEventListener("popstate", yukle);
  }, []);
  useEffect(() => {
    if (!hazir) return;
    const yaz = () => {
      clearTimeout(t);
      bekleyen.delete(yaz);
      const yeni = location.pathname + sorgu(ref.current.k.yaz(d)) + location.hash;
      if (yeni !== location.pathname + location.search + location.hash) history.replaceState(history.state, "", yeni);
    };
    const t = setTimeout(yaz, 250);
    bekleyen.add(yaz);
    return () => {
      clearTimeout(t);
      bekleyen.delete(yaz);
    };
  }, [d, hazir]);
  return [d, setD, hazir] as const;
}

/** Masaüstünde "/" tuşu verilen alanı odaklar (yazı yazılırken veya açık pencere varken devreye girmez) */
export function useAramaKisayolu(ref: RefObject<HTMLInputElement | null>) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || document.querySelector("dialog[open]")) return;
      const h = e.target as HTMLElement | null;
      if (h && (h.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(h.tagName))) return;
      e.preventDefault();
      ref.current?.focus();
      ref.current?.select();
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, [ref]);
}
