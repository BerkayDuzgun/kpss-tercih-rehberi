"use client";
import { useEffect, useState } from "react";
import { type Adim, aralikYaz, gunFarki, gunYaz, siradaki, turkiyeSimdi } from "@/lib/takvim";

export type EtiketliAdim = Adim & { etiket: string };

/** Bugünün tarihine göre sıradaki takvim adımı. Statik HTML'de açıklama görünür, tarayıcıda hesaplanan metinle yer değiştirir. */
export function SiradakiAdim({ liste }: { liste: EtiketliAdim[] }) {
  const [metin, setMetin] = useState<string | null>(null);
  useEffect(() => {
    const simdi = turkiyeSimdi();
    const s = siradaki(liste, simdi);
    if (!s) { setMetin("Bu takvimdeki bütün adımlar geçti. Sonraki dönemin tarihleri için ÖSYM sınav takvimini izleyin."); return; }
    const a = s.adim as EtiketliAdim;
    if (s.durum === "suruyor") {
      setMetin(a.bas === a.bit ? `Bugün: ${a.etiket}.` : `${a.etiket} sürüyor. Son gün: ${gunYaz(a.bit)}.`);
      return;
    }
    const n = gunFarki(simdi, a.bas);
    setMetin(`${a.etiket}: ${aralikYaz(a)} (${n === 0 ? "bugün" : n === 1 ? "yarın" : `${n} gün sonra`}).`);
  }, [liste]);
  return (
    <div className="my-4 min-h-[8.5rem] sm:min-h-[5.5rem] border-l-4 border-bronz bg-kart p-3">
      <p className="etiket mb-1!">Sıradaki adım</p>
      <p className="mb-0! font-medium">{metin ?? "Sıradaki adım, bugünün tarihine göre tarayıcınızda hesaplanır. Bütün tarihler aşağıdaki tablodadır."}</p>
    </div>
  );
}
