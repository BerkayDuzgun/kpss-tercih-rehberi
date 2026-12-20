"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useSeviye, yaz } from "@/lib/store";
import { SEVIYE, SEVIYELER } from "@/lib/veri";
import { KodSecimi } from "./KodSecimi";
import { NitelikSorgu } from "./NitelikSorgu";

/** Nitelik kodu sayfası: seçilen kodlar adres çubuğuyla arama ekranına taşınır (/?d=lisans&kod=4531,4533) */
export function NitelikSayfasi() {
  const seviye = useSeviye();
  const [kodlar, setKodlar] = useState<string[]>([]);
  const degistir = (k: string) => setKodlar((l) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k]));
  return (
    <KodSecimi value={{ secili: kodlar, degistir }}>
      <div role="group" aria-label="Öğrenim düzeyi" className="my-4 grid grid-cols-3 border border-lacivert bg-kart">
        {SEVIYELER.map((s) => (
          <button key={s} aria-pressed={seviye === s} onClick={() => { yaz("seviye", s); setKodlar([]); }}
            className={`min-h-11 border-l border-lacivert text-sm font-semibold first:border-l-0 ${seviye === s ? "bg-lacivert text-white" : "text-lacivert hover:bg-lacivert-acik"}`}>
            {SEVIYE[s].ad} <span className="font-mono text-xs">{SEVIYE[s].puan}</span></button>))}
      </div>
      <div className="border border-cizgi bg-kart p-4"><NitelikSorgu seviye={seviye} /></div>
      {kodlar.length > 0 && <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-4 md:bottom-4">
        <Link href={`/?d=${seviye}&kod=${kodlar.join(",")}`} className="dg-ana w-full">{kodlar.length} kodla kadroları göster<ArrowRight size={18} aria-hidden /></Link></div>}
    </KodSecimi>
  );
}
