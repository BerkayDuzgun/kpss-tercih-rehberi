"use client";
import { Check, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { TERCIH_SINIRI, listeDegistir } from "@/lib/store";
import { ACIK, SONUC, donemAdi, fark, puan, sayi, yer, type Kadro } from "@/lib/veri";
import { KodRozeti } from "./Kodlar";

const GOSTERILEN_KOD = 4;
/** Masaüstü tablo sütunları; başlık satırı ile aynı ızgarayı paylaşır */
export const SUTUNLAR = "md:grid md:grid-cols-[6rem_minmax(0,1.8fr)_minmax(0,1fr)_8.5rem_4rem_minmax(0,1.5fr)_6.5rem] md:items-center md:gap-3";

/** Adayın puanı ile kadronun (veya referansının) en düşük puanını karşılaştırır */
export function Uygunluk({ k, aday }: { k: Kadro; aday: number | null }) {
  const min = k.donem === SONUC ? k.min : k.ref?.min ?? null;
  if (aday === null || min === null) return null;
  const yeter = aday >= min;
  return <span className={`mt-1 inline-block rounded-sm px-1.5 text-xs font-semibold ${yeter ? "bg-zumrut-zemin text-zumrut-koyu" : "bg-kehribar-zemin text-kehribar"}`}>
    {yeter ? "En düşük puana eşit veya üstünde" : `${fark(min - aday)} puan altında`}</span>;
}

export function PuanHucresi({ k, aday }: { k: Kadro; aday: number | null }) {
  if (k.donem === ACIK) {
    return (
      <div className="col-span-2 md:col-span-1">
        <p className="text-xs text-soluk md:hidden">{k.ref ? `${donemAdi(SONUC)} en düşük` : `${donemAdi(SONUC)} karşılığı`}</p>
        {k.ref
          ? <p><b className="text-base text-zumrut-koyu">{k.ref.min === null ? "Yerleşen yok" : puan(k.ref.min)}</b></p>
          : <p className="text-sm text-soluk">{SONUC.replace("-", "/")} döneminde eşleşen kadro yok</p>}
        <Uygunluk k={k} aday={aday} />
      </div>);
  }
  return (
    <div className="col-span-2 grid grid-cols-2 gap-2 md:col-span-1 md:block">
      <div><p className="text-xs text-soluk md:hidden">En düşük</p><b className="text-base text-zumrut-koyu">{k.yer ? puan(k.min) : "Yerleşen yok"}</b></div>
      <div><p className="text-xs text-soluk md:hidden">En yüksek</p><span className="text-sm md:text-xs md:text-soluk">{k.yer ? <><span className="hidden md:inline">en yüksek </span>{puan(k.max)}</> : ""}</span></div>
      <div className="col-span-2"><Uygunluk k={k} aday={aday} /></div>
    </div>);
}

export function KadroSatiri({ k, aday, listede, listeDolu, ac }: {
  k: Kadro; aday: number | null; listede: boolean; listeDolu: boolean; ac: () => void;
}) {
  const [uyari, setUyari] = useState(false);
  const ekle = () => { if (!listeDegistir({ kod: k.kod, s: k.seviye })) setUyari(true); else setUyari(false); };
  const fazla = k.nitelik.length - GOSTERILEN_KOD;
  return (
    <li className={`border border-cizgi bg-kart p-3 md:rounded-none md:border-x-0 md:border-t-0 md:px-3 md:py-2 ${SUTUNLAR} rounded-md`}>
      <p className="hidden font-mono text-sm md:block">{k.kod}</p>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-soluk uppercase">{k.kurum}</p>
        <button className="-mx-1 flex min-h-11 items-center gap-1 px-1 text-left leading-snug font-semibold text-lacivert hover:underline" onClick={ac}>
          {k.unvan}<ChevronRight size={16} className="shrink-0 md:hidden" aria-hidden /></button>
        <p className="text-sm text-soluk md:hidden">{yer(k)} · <span className="font-mono">{k.kod}</span></p>
      </div>
      <p className="hidden text-sm md:block">{yer(k)}<br /><span className="text-xs text-soluk">{k.istihdam.replace(" PERSONEL", "")}</span></p>
      <div className="mt-3 grid grid-cols-3 gap-2 border-y border-cizgi bg-zemin/60 px-2 py-2 md:contents">
        <PuanHucresi k={k} aday={aday} />
        <div className="border-l border-cizgi pl-2 md:border-0 md:pl-0">
          <p className="text-xs text-soluk md:hidden">Kadro</p>
          <b className="text-base">{sayi(k.adet)}</b>{k.donem === SONUC && <span className="block text-xs text-soluk">{sayi(k.yer)} yerleşti</span>}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 md:mt-0">
        {k.nitelik.slice(0, GOSTERILEN_KOD).map((n) => <KodRozeti key={n} kod={n} donem={k.donem} />)}
        {fazla > 0 && <button className="kod min-w-11 bg-kart" onClick={ac} aria-label={`${fazla} kod daha, ayrıntıyı aç`}>+{fazla}</button>}
      </div>
      <div className="mt-3 flex gap-2 md:mt-0 md:flex-col md:items-stretch md:gap-1">
        {k.donem === ACIK && <button className={`${listede ? "dg-sade text-zumrut-koyu" : "dg-ana"} flex-1 px-2`} disabled={!listede && listeDolu}
          onClick={ekle} aria-pressed={listede} aria-label={`${listede ? "Listede" : "Ekle"}: ${k.kod} ${listede ? "tercih listesinden çıkar" : "tercih listesine ekle"}`}>
          {listede ? <><Check size={17} />Listede</> : <><Plus size={17} />Ekle</>}</button>}
        <button className="dg-sade flex-1 px-2 md:hidden" onClick={ac}>Ayrıntı</button>
      </div>
      {uyari && listeDolu && <p role="alert" className="mt-2 text-sm text-kehribar md:col-span-full">Taslağınız dolu: en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz. Eklemek için önce bir kadroyu çıkarın.</p>}
    </li>
  );
}
