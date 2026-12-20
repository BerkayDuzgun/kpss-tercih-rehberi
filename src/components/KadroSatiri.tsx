"use client";
import { ArrowDown, ArrowUp, Check, ChevronRight, Plus } from "lucide-react";
import { useState } from "react";
import { TERCIH_SINIRI, listeDegistir } from "@/lib/store";
import { ACIK, SONUC, kodGrubu, puan, sayi, yer, type Kadro } from "@/lib/veri";
import { AralikCubugu, DurumIsareti } from "./Grafikler";
import { useKodSecimi } from "./KodSecimi";

export type SiraAnahtari = "puan" | "kadro" | "kurum" | "il" | "unvan" | "kod";
export type Yon = "artan" | "azalan";
const GOSTERILEN_KOD = 3;
const kisaIst = (s: string) => s.replace(" PERSONEL", "");

/** Kadronun karşılaştırma aralığı: sonuç döneminde kendisi, açık dönemde 2026/1 aynı kurum-unvan-il */
const aralik = (k: Kadro) => (k.donem === SONUC ? { min: k.min, max: k.max } : { min: k.ref?.min ?? null, max: k.ref?.max ?? null });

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

/** Tercih listesine ekleme düğmesi; liste doluysa uyarır */
export function EkleDugmesi({ k, listede, listeDolu, genis }: { k: Kadro; listede: boolean; listeDolu: boolean; genis?: boolean }) {
  const [uyari, setUyari] = useState(false);
  if (k.donem !== ACIK) return null;
  return (
    <>
      <button className={`${listede ? "dg-sade text-bronz" : "dg-ana"} gecis ${genis ? "flex-1" : ""} px-3`} disabled={!listede && listeDolu}
        onClick={(e) => { e.stopPropagation(); setUyari(!listeDegistir({ kod: k.kod, s: k.seviye })); }} aria-pressed={listede}
        aria-label={`${listede ? "Listede" : "Ekle"}: ${k.kod} ${listede ? "tercih listesinden çıkar" : "tercih listesine ekle"}`}>
        {listede ? <><Check size={17} aria-hidden />Listede</> : <><Plus size={17} aria-hidden />Ekle</>}</button>
      {uyari && listeDolu && <p role="alert" className="basis-full text-sm text-kehribar">Taslağınız dolu: en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz.</p>}
    </>
  );
}

/** Kart görünümü: atama fişi. Kartın tamamı ayrıntıyı açar */
export function KadroKarti({ k, aday, listede, listeDolu, ac }: { k: Kadro; aday: number | null; listede: boolean; listeDolu: boolean; ac: () => void }) {
  const a = aralik(k);
  return (
    <li className="gecis flex min-w-0 cursor-pointer flex-col border border-cizgi bg-kart hover:border-cizgi-koyu" onClick={ac}>
      <div className="flex items-center justify-between gap-2 border-b border-cizgi px-3 py-1.5">
        <span className="font-mono text-sm font-semibold">{k.kod}</span>
        <span className="etiket">{kisaIst(k.istihdam)}</span>
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="etiket truncate">{k.kurum}</p>
        <button className="-mx-1 mt-0.5 flex min-h-11 items-center gap-1 px-1 text-left text-base leading-snug font-semibold text-lacivert"
          onClick={(e) => { e.stopPropagation(); ac(); }} aria-haspopup="dialog">
          <span className="min-w-0 flex-1">{k.unvan}</span><ChevronRight size={16} aria-hidden className="shrink-0 text-soluk" /></button>
        <p className="text-sm text-soluk">{yer(k)}</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 border-t border-cizgi pt-2">
          <div className="min-w-0">
            <p className="etiket">{k.donem === ACIK ? `${SONUC.replace("-", "/")} en düşük` : "En düşük / en yüksek"}</p>
            {k.donem === ACIK && !k.ref
              ? <p className="text-sm text-soluk">{SONUC.replace("-", "/")} döneminde eşleşen kadro yok</p>
              : a.min === null ? <p className="text-sm text-soluk">Yerleşen yok</p>
              : <p className="font-mono text-lg font-semibold">{puan(a.min)}{k.donem === SONUC && <span className="ml-1 text-xs font-normal text-soluk">/ {puan(a.max)}</span>}</p>}
          </div>
          <div className="text-right"><p className="etiket">Kadro</p><p className="font-mono text-lg font-semibold">{sayi(k.adet)}</p></div>
        </div>
        <AralikCubugu min={a.min} max={a.max} aday={aday} kucuk />
        <div className="mt-1 min-h-6"><DurumIsareti k={k} aday={aday} /></div>
        <div className="mt-2"><KodOzeti k={k} /></div>
        <div className="mt-auto flex flex-wrap gap-2 pt-3">
          <EkleDugmesi k={k} listede={listede} listeDolu={listeDolu} genis />
          <button className="dg-sade flex-1 px-3" onClick={(e) => { e.stopPropagation(); ac(); }} aria-haspopup="dialog">Ayrıntı</button>
        </div>
      </div>
    </li>
  );
}

/** Tablo görünümü (YÖK Atlas alışkanlığı): başlığa tıklayınca sıralar, sayılar sağa hizalı, satır ayrıntıyı açar */
export function KadroTablosu({ satirlar, aday, donem, sira, yon, sirala, listeKodlari, listeDolu, ac }: {
  satirlar: Kadro[]; aday: number | null; donem: string; sira: SiraAnahtari; yon: Yon; sirala: (s: SiraAnahtari) => void;
  listeKodlari: Set<string>; listeDolu: boolean; ac: (k: Kadro) => void;
}) {
  const acik = donem === ACIK;
  const Baslik = ({ s, ad, sag }: { s: SiraAnahtari; ad: string; sag?: boolean }) => (
    <th scope="col" aria-sort={sira === s ? (yon === "artan" ? "ascending" : "descending") : "none"} className={`p-0 ${sag ? "text-right" : "text-left"}`}>
      <button className={`flex min-h-11 w-full min-w-11 items-center gap-1 px-2 font-mono whitespace-nowrap text-[11px] font-semibold tracking-[.08em] uppercase ${sag ? "justify-end" : ""} ${sira === s ? "text-bronz-marka" : "text-marka-metin"}`}
        onClick={() => sirala(s)}>{ad}{sira === s && (yon === "artan" ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden />)}</button>
    </th>);
  return (
    <div className="relative overflow-x-auto border border-cizgi bg-kart" role="region" aria-label="Kadro tablosu" tabIndex={0}>
      <table className="w-full min-w-[44rem] border-collapse text-sm">
        <thead className="bg-marka">
          <tr>
            <Baslik s="kod" ad="Kadro kodu" /><Baslik s="kurum" ad="Kurum / unvan" /><Baslik s="il" ad="İl / ilçe" /><Baslik s="kadro" ad="Kadro" sag />
            <Baslik s="puan" ad={acik ? `${SONUC.replace("-", "/")} en düşük` : "En düşük"} sag />
            {!acik && <th scope="col" className="px-2 text-right font-mono text-[11px] font-semibold tracking-[.08em] text-marka-metin uppercase">Yerleşen</th>}
            <th scope="col" className="px-2 text-left font-mono text-[11px] font-semibold tracking-[.08em] text-marka-metin uppercase">Durum</th>
            {acik && <th scope="col" className="px-2"><span className="sr-only">Liste</span></th>}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((k) => {
            const a = aralik(k);
            return (
              <tr key={k.donem + k.kod} className="gecis cursor-pointer border-t border-cizgi hover:bg-kart-2" onClick={() => ac(k)}>
                <td className="px-2 py-1.5 font-mono font-semibold whitespace-nowrap">{k.kod}</td>
                <td className="max-w-[22rem] px-2 py-1.5"><span className="etiket block truncate">{k.kurum}</span>
                  <button className="min-h-11 text-left font-semibold text-lacivert hover:underline" onClick={(e) => { e.stopPropagation(); ac(k); }} aria-haspopup="dialog">{k.unvan}</button></td>
                <td className="px-2 py-1.5">{yer(k)}<span className="block text-xs text-soluk">{kisaIst(k.istihdam)}</span></td>
                <td className="px-2 py-1.5 text-right font-mono font-semibold">{sayi(k.adet)}</td>
                <td className="px-2 py-1.5 text-right font-mono font-semibold whitespace-nowrap">{acik && !k.ref ? <span className="font-sans text-xs font-normal text-soluk">eşleşme yok</span> : a.min === null ? <span className="font-sans text-xs font-normal text-soluk">yerleşen yok</span> : puan(a.min)}</td>
                {!acik && <td className="px-2 py-1.5 text-right font-mono">{sayi(k.yer)}</td>}
                <td className="px-2 py-1.5"><DurumIsareti k={k} aday={aday} /></td>
                {acik && <td className="px-2 py-1.5 text-right"><EkleDugmesi k={k} listede={listeKodlari.has(k.kod)} listeDolu={listeDolu} /></td>}
              </tr>);
          })}
        </tbody>
      </table>
    </div>
  );
}
