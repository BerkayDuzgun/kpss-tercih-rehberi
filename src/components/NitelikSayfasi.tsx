"use client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useKodlar, useSeviye, yaz } from "@/lib/store";
import { SEVIYE, SEVIYELER } from "@/lib/veri";
import { NitelikSorgu } from "./NitelikSorgu";

export function NitelikSayfasi() {
  const seviye = useSeviye(), kodlar = useKodlar();
  return (
    <>
      <div role="group" aria-label="Öğrenim düzeyi" className="my-4 grid grid-cols-3 rounded-md border border-lacivert bg-kart">
        {SEVIYELER.map((s) => (
          <button key={s} aria-pressed={seviye === s} onClick={() => yaz("seviye", s)}
            className={`min-h-11 border-l border-lacivert text-sm font-semibold first:border-l-0 ${seviye === s ? "bg-lacivert text-white" : "text-lacivert"}`}>
            {SEVIYE[s].ad} ({SEVIYE[s].puan})</button>))}
      </div>
      <div className="border border-cizgi bg-kart p-4"><NitelikSorgu seviye={seviye} /></div>
      {kodlar.length > 0 && <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-4 md:bottom-4">
        <Link href="/" className="dg-ana w-full shadow-lg">{kodlar.length} kodla kadroları göster<ArrowRight size={18} /></Link></div>}
    </>
  );
}
