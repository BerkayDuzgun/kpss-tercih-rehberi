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
      <div role="group" aria-label="Öğrenim düzeyi" className="my-4 grid grid-cols-3 gap-1 rounded-lg bg-kart p-1 ring-1 ring-cizgi">
        {SEVIYELER.map((s) => (
          <button key={s} aria-pressed={seviye === s} onClick={() => { yaz("seviye", s); setKodlar([]); }}
            className={`gecis flex min-h-12 flex-col items-center justify-center rounded-md px-1 text-sm leading-tight font-semibold ${seviye === s ? "bg-ana text-ana-metin" : "text-soluk hover:bg-kart-2 hover:text-lacivert"}`}>
            {SEVIYE[s].ad} <span className="font-mono text-xs font-medium opacity-80">KPSS{SEVIYE[s].puan}</span></button>))}
      </div>
      <div className="yuzey p-4"><NitelikSorgu seviye={seviye} /></div>
      {kodlar.length > 0 && <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-4 md:bottom-4">
        <Link href={`/?d=${seviye}&kod=${kodlar.join(",")}`} className="dg-ana w-full">{kodlar.length} kodla kadroları göster<ArrowRight size={18} aria-hidden /></Link></div>}
    </KodSecimi>
  );
}
