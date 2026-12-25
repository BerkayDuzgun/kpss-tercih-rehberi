"use client";
import { Search } from "@/components/Ikon";
import { useEffect, useState } from "react";

/** Türkçe harfsiz yazıma dayanıklı küçük harf biçimi (ör. “calisma” → “çalışma” eşleşir) */
const yalin = (t: string) => t.toLocaleLowerCase("tr-TR").replace(/[çğıöşüâî]/g, (h) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i" })[h] ?? h);

/** Dizin süzgeci: liste sunucuda düz HTML olarak çizilir, burada yalnızca gizlenir/gösterilir (RSC verisi büyümez) */
export function DizinSuzgec({ ad }: { ad: string }) {
  const [q, setQ] = useState("");
  const [n, setN] = useState<number | null>(null);
  useEffect(() => {
    const w = yalin(q).trim();
    let say = 0;
    document.querySelectorAll<HTMLElement>("[data-dizin] section").forEach((s) => {
      let gor = 0;
      s.querySelectorAll<HTMLElement>("li").forEach((li) => { const v = !w || yalin(li.textContent ?? "").includes(w); li.hidden = !v; if (v) gor++; });
      s.hidden = gor === 0; say += gor;
    });
    document.querySelectorAll<HTMLElement>("[data-harf-dizini]").forEach((x) => { x.hidden = !!w; });
    setN(w ? say : null);
  }, [q]);
  return (
    <div className="mt-4">
      <label className="relative block"><span className="sr-only">{ad} adında ara</span>
        <Search size={18} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
        <input className="alan min-h-12 pl-9" type="search" enterKeyHint="search" autoComplete="off" placeholder={`${ad} adında ara`} value={q} onChange={(e) => setQ(e.target.value)} /></label>
      <p aria-live="polite" className="mt-1 min-h-5 text-sm text-soluk">{n === null ? "" : n ? `${n} sonuç` : "Eşleşen yok; daha kısa bir ifade deneyin."}</p>
    </div>
  );
}
