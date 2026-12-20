"use client";
import { Check, ChevronDown, Plus } from "lucide-react";
import { useState } from "react";
import { TERCIH_SINIRI, listeDegistir } from "@/lib/store";
import { ACIK, SONUC, donemAdi, fark, kodGrubu, puan, sayi, yer, type Kadro } from "@/lib/veri";
import { KadroDetay } from "./KadroAyrinti";
import { useKodSecimi } from "./KodSecimi";

const GOSTERILEN_KOD = 3;
/** Masaüstü sicil tablosu sütunları; başlık satırı ile aynı ızgarayı paylaşır */
export const SUTUNLAR = "md:grid md:grid-cols-[6.5rem_minmax(0,1.8fr)_minmax(0,1fr)_8rem_3.5rem_minmax(0,1.4fr)_7rem] md:items-center md:gap-3";

/** Adayın puanı ile kadronun (veya referansının) en düşük puanını karşılaştırır */
export function Uygunluk({ k, aday }: { k: Kadro; aday: number | null }) {
  const min = k.donem === SONUC ? k.min : k.ref?.min ?? null;
  if (aday === null || min === null) return null;
  const yeter = aday >= min;
  return <span className={`mt-1 inline-block border-l-2 pl-1.5 text-xs font-semibold ${yeter ? "border-zumrut-koyu text-zumrut-koyu" : "border-kehribar text-kehribar"}`}>
    {yeter ? "En düşük puana eşit veya üstünde" : `${fark(min - aday)} puan altında`}</span>;
}

function PuanHucresi({ k, aday }: { k: Kadro; aday: number | null }) {
  if (k.donem === ACIK) return (
    <div>
      <p className="etiket md:hidden">{SONUC.replace("-", "/")} en düşük</p>
      {k.ref ? <p className="font-mono text-base font-semibold">{k.ref.min === null ? "Yerleşen yok" : puan(k.ref.min)}</p>
        : <p className="text-sm text-soluk">{SONUC.replace("-", "/")} döneminde eşleşen kadro yok</p>}
      <Uygunluk k={k} aday={aday} />
    </div>);
  return (
    <div>
      <p className="etiket md:hidden">En düşük / en yüksek</p>
      {k.yer ? <p className="font-mono"><b className="text-base">{puan(k.min)}</b><span className="block text-xs text-soluk">{puan(k.max)}</span></p>
        : <p className="text-sm text-soluk">Yerleşen yok</p>}
      <Uygunluk k={k} aday={aday} />
    </div>);
}

/** Satırdaki kod özeti: öğrenim kodları “veya”, diğer şartlar “ve” ile ayrı satırlarda */
function KodOzeti({ k }: { k: Kadro }) {
  const { secili } = useKodSecimi();
  const { ogrenim, sart } = kodGrubu(k.nitelik);
  const satir = (ad: string, l: string[], bag: string) => l.length > 0 && (
    <p className="text-sm leading-6"><span className="etiket mr-1.5">{ad}</span>
      {l.slice(0, GOSTERILEN_KOD).map((n, i) => <span key={n}>{i > 0 && <span className="text-xs text-soluk"> {bag} </span>}
        <span className={`font-mono font-semibold ${secili.includes(n) ? "bg-bronz-zemin text-bronz" : ""}`}>{n}</span></span>)}
      {l.length > GOSTERILEN_KOD && <span className="text-xs text-soluk"> +{l.length - GOSTERILEN_KOD} kod</span>}</p>);
  return <div className="min-w-0">{satir("Öğrenim", ogrenim, "veya")}{satir("Şart", sart, "ve")}</div>;
}

export function KadroSatiri({ k, aday, listede, listeDolu, acik, ac }: {
  k: Kadro; aday: number | null; listede: boolean; listeDolu: boolean; acik: boolean; ac: () => void;
}) {
  const [uyari, setUyari] = useState(false);
  const ekle = () => setUyari(!listeDegistir({ kod: k.kod, s: k.seviye }));
  const detayId = `detay-${k.donem}-${k.kod}`;
  return (
    <li className={`min-w-0 border border-cizgi bg-kart md:border-x-0 md:border-t-0 ${acik ? "md:bg-[#fbfaf7]" : ""}`}>
      <div className={`cursor-pointer p-3 md:px-3 md:py-2 ${SUTUNLAR} ${acik ? "" : "md:hover:bg-[#fbfaf7]"}`} onClick={ac}>
        <div className="flex items-center justify-between gap-2 md:block">
          <p className="font-mono text-sm font-semibold">{k.kod}</p>
          <p className="etiket md:hidden">{k.istihdam.replace(" PERSONEL", "")}</p>
        </div>
        <div className="mt-1 min-w-0 md:mt-0">
          <p className="etiket truncate md:whitespace-normal">{k.kurum}</p>
          <button className="-mx-1 flex min-h-11 w-full items-center gap-1 px-1 text-left leading-snug font-semibold text-lacivert"
            aria-expanded={acik} aria-controls={detayId} onClick={(e) => { e.stopPropagation(); ac(); }}>
            <span className="min-w-0 flex-1">{k.unvan}</span><ChevronDown size={16} aria-hidden className={`shrink-0 text-soluk transition-transform ${acik ? "rotate-180" : ""}`} /></button>
          <p className="text-sm text-soluk md:hidden">{yer(k)}</p>
        </div>
        <p className="hidden text-sm md:block">{yer(k)}<span className="block text-xs text-soluk">{k.istihdam.replace(" PERSONEL", "")}</span></p>
        <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-3 border-y border-cizgi py-2 md:contents">
          <PuanHucresi k={k} aday={aday} />
          <div className="text-right md:text-left">
            <p className="etiket md:hidden">Kadro</p>
            <p className="font-mono text-base font-semibold">{sayi(k.adet)}</p>
            {k.donem === SONUC && <p className="text-xs text-soluk">{sayi(k.yer)} yerleşti</p>}
          </div>
        </div>
        <div className="mt-2 md:mt-0"><KodOzeti k={k} /></div>
        <div className="mt-2 flex gap-2 md:mt-0 md:flex-col">
          {k.donem === ACIK && <button className={`${listede ? "dg-sade text-bronz" : "dg-ana"} flex-1 px-2`} disabled={!listede && listeDolu}
            onClick={(e) => { e.stopPropagation(); ekle(); }} aria-pressed={listede}
            aria-label={`${listede ? "Listede" : "Ekle"}: ${k.kod} ${listede ? "tercih listesinden çıkar" : "tercih listesine ekle"}`}>
            {listede ? <><Check size={17} aria-hidden />Listede</> : <><Plus size={17} aria-hidden />Ekle</>}</button>}
          <button className="dg-sade flex-1 px-2 md:hidden" aria-expanded={acik} aria-controls={detayId} onClick={(e) => { e.stopPropagation(); ac(); }}>{acik ? "Kapat" : "Ayrıntı"}</button>
        </div>
        {uyari && listeDolu && <p role="alert" className="mt-2 text-sm text-kehribar md:col-span-full">Taslağınız dolu: en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz. Eklemek için önce bir kadroyu çıkarın.</p>}
      </div>
      {acik && <div id={detayId} className="border-t border-cizgi px-3 pt-3 pb-4 md:px-6" aria-label={`${k.kod} ayrıntısı · ${donemAdi(k.donem)}`} role="region">
        <KadroDetay k={k} aday={aday} /></div>}
    </li>
  );
}
