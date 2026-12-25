"use client";
import { X } from "@/components/Ikon";
import { useEffect, useRef, type ReactNode } from "react";

let acikSayisi = 0; // iç içe pencerelerde sayfa kaydırması en son kapananla açılır

/** Mobilde alttan açılan, masaüstünde ortalanan sade yerel <dialog> */
/** genis: ayrıntı paneli (mobilde tam ekran, masaüstünde sağdan tam yükseklik) */
export function Pencere({ baslik, kapat, children, alt, genis }: { baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode; genis?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    const once = document.activeElement as HTMLElement | null; // kapanınca odak tetikleyiciye döner
    d.showModal();
    acikSayisi++;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      if (--acikSayisi === 0) document.body.style.overflow = "";
      if (once?.isConnected) once.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={ref} aria-label={baslik} className={genis ? "genis" : undefined} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); kapat(); }}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapat(); } }}
      onClick={(e) => { if (e.target === e.currentTarget) { e.stopPropagation(); kapat(); } }}>
      <div className={`flex flex-col ${genis ? "h-full" : "max-h-[88dvh]"}`}>
        <div className="flex items-start justify-between gap-3 border-b border-marka-cizgi bg-marka pt-[max(0.5rem,var(--guvenli-ust,0px))] pr-1 pb-2 pl-4 text-marka-metin">
          <h2 className="pt-2 text-base font-semibold">{baslik}</h2>
          <button className="dg px-0" onClick={kapat} aria-label="Kapat"><X size={22} /></button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto overscroll-contain ${genis ? "p-4 md:p-6" : "p-4"}`}>{children}</div>
        {alt && <div className="flex gap-3 border-t border-cizgi p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>}
      </div>
    </dialog>
  );
}
