"use client";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

let acikSayisi = 0; // iç içe pencerelerde sayfa kaydırması en son kapananla açılır

/** Mobilde alttan açılan, masaüstünde ortalanan sade yerel <dialog> */
export function Pencere({ baslik, kapat, children, alt }: { baslik: string; kapat: () => void; children: ReactNode; alt?: ReactNode }) {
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
    <dialog ref={ref} aria-label={baslik} onCancel={(e) => { e.preventDefault(); e.stopPropagation(); kapat(); }}
      onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); kapat(); } }}
      onClick={(e) => { if (e.target === e.currentTarget) { e.stopPropagation(); kapat(); } }}>
      <div className="flex max-h-[88dvh] flex-col">
        <div className="flex items-start justify-between gap-3 border-b border-cizgi bg-lacivert py-2 pr-1 pl-4 text-white">
          <h2 className="pt-2 text-base font-semibold">{baslik}</h2>
          <button className="dg px-0" onClick={kapat} aria-label="Kapat"><X size={22} /></button>
        </div>
        <div className="overflow-y-auto overscroll-contain p-4">{children}</div>
        {alt && <div className="flex gap-3 border-t border-cizgi p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{alt}</div>}
      </div>
    </dialog>
  );
}
