"use client";
import { ArrowDown, ArrowUp, Check, ChevronRight, Plus } from "@/components/Ikon";
import { useState } from "react";
import { TERCIH_SINIRI, listeDegistir } from "@/lib/store";
import { ACIK, SONUC, kodGrubu, puan, puanDurumu, sayi, okunur, yer, type Kadro } from "@/lib/veri";
import { AralikCubugu, DurumIsareti, SeyirSatiri } from "./Grafikler";
import { useKodSecimi } from "./KodSecimi";
import { KodRozeti } from "./Kodlar";

export type SiraAnahtari = "puan" | "kadro" | "kurum" | "il" | "unvan" | "kod";
export type Yon = "artan" | "azalan";
const GOSTERILEN_KOD = 3;
const kisaIst = (s: string) => s.replace(" PERSONEL", "");

/** Kadronun karşılaştırma aralığı: sonuç döneminde kendisi, açık dönemde 2026/1 aynı kurum-unvan-il */
const aralik = (k: Kadro) => (k.donem === SONUC ? { min: k.min, max: k.max } : { min: k.ref?.min ?? null, max: k.ref?.max ?? null });

/** Satırdaki kod özeti: öğrenim kodları “veya”, diğer şartlar “ve” ile ayrı satırlarda */
function KodOzeti({ k, soz }: { k: Kadro; soz?: Record<string, string> }) {
  const { secili } = useKodSecimi();
  const { ogrenim, sart, bilgi } = kodGrubu(k.nitelik, soz);
  // Seçtiğiniz kodlar öne alınır: “+7 kod” içinde kalıp eşleşmenin nedeni görünmez olmasın
  const once = (l: string[]) => [...l.filter((n) => secili.includes(n)), ...l.filter((n) => !secili.includes(n))];
  // Şart kodu tek başına anlaşılmıyordu (“Şart: 7322”): dokununca sözlükteki resmî açıklama açılır
  const satir = (ad: string, l: string[], bag: string, rozet?: boolean) => l.length > 0 && (
    <p className="text-sm leading-6"><span className="mr-1.5 text-xs font-medium text-soluk">{ad}:</span>
      {once(l).slice(0, GOSTERILEN_KOD).map((n, i) => <span key={n}>{i > 0 && <span className="text-xs text-soluk"> {bag} </span>}
        {rozet ? <KodRozeti kod={n} donem={k.donem} /> : <span className={`font-mono font-semibold ${secili.includes(n) ? "bg-bronz-zemin text-bronz" : ""}`}>{n}</span>}</span>)}
      {l.length > GOSTERILEN_KOD && <span className="text-xs text-soluk"> +{l.length - GOSTERILEN_KOD} kod</span>}</p>);
  // İlk öğrenim kodunun anlamı kartta görünür: “2086” kodunun meslek lisesi alanı istediği ayrıntı açılmadan anlaşılsın
  const ilk = once(ogrenim)[0], anlam = ilk ? soz?.[ilk] : undefined;
  return <div className="min-w-0">{satir("Öğrenim", ogrenim, "veya")}
    {anlam && <p className="line-clamp-2 text-xs leading-snug text-soluk"><span className="font-mono">{ilk}</span>: {anlam}</p>}
    {satir("Şart", sart, "ve", true)}{sart.length > 0 && <p className="text-xs text-soluk">Şartın açıklaması için koda dokunun.</p>}{satir("Bilgi", bilgi, "ve")}</div>;
}

/** Tercih listesine ekleme düğmesi; liste doluysa uyarır */
function EkleDugmesi({ k, listede, listeDolu, genis }: { k: Kadro; listede: boolean; listeDolu: boolean; genis?: boolean }) {
  const [uyari, setUyari] = useState(false);
  if (k.donem !== ACIK) return null;
  return (
    <>
      <button className={`${listede ? "dg-sade text-bronz" : "dg-ana"} gecis ${genis ? "flex-1" : ""} px-3 ${!listede && listeDolu ? "opacity-45" : ""}`} aria-disabled={!listede && listeDolu}
        onClick={(e) => { e.stopPropagation(); if (!listede && listeDolu) { setUyari(true); return; } setUyari(!listeDegistir({ kod: k.kod, s: k.seviye })); }} aria-pressed={listede}
        aria-label={`${listede ? "Listede" : "Ekle"}: ${k.kod} ${listede ? "tercih listesinden çıkar" : "tercih listesine ekle"}`}>
        {listede ? <><Check size={17} aria-hidden />Listede</> : <><Plus size={17} aria-hidden />Ekle</>}</button>
      {uyari && listeDolu && !listede && <p role="alert" className="basis-full text-sm text-kehribar">Taslağınız dolu: en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz.</p>}
    </>
  );
}

/** Kart görünümü: unvan ve kurum okunur, sağda büyük taban puanı, altında puanınıza göre durum rozeti ve aralık şeridi. Kartın tamamı ayrıntıyı açar */
export function KadroKarti({ k, aday, listede, listeDolu, ac, soz }: { k: Kadro; aday: number | null; listede: boolean; listeDolu: boolean; ac: () => void; soz?: Record<string, string> }) {
  const a = aralik(k), dr = puanDurumu(k, aday)?.durum;
  const serit = dr === "ustunde" ? "border-l-ustunde" : dr === "altinda" ? "border-l-altinda" : "border-l-cizgi-koyu";
  return (
    <li data-kart className={`yuzey gecis flex min-w-0 cursor-pointer flex-col border-l-4 hover:border-cizgi-koyu ${serit}`} onClick={ac}>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h3><button className="-mx-1 flex min-h-11 items-center px-1 text-left text-[17px] leading-snug font-semibold text-lacivert hover:underline sm:text-lg"
              onClick={(e) => { e.stopPropagation(); ac(); }} aria-haspopup="dialog">{okunur(k.unvan)}</button></h3>
            <p className="line-clamp-2 text-sm leading-snug text-metin">{okunur(k.kurum)}</p>
            <p className="mt-1 text-sm text-soluk">{yer(k)} · <span className="sr-only">İstihdam şekli: </span>{okunur(kisaIst(k.istihdam))}</p>
          </div>
          <div className="shrink-0 text-right">
            {/* Açık dönem kartında puan önceki dönemindir: ilk kez gelen aday “2026/1 taban”ı bu dönemin tabanı sanıyordu */}
            <p className="etiket leading-tight">{k.donem === ACIK ? <>Geçen dönem<br />{SONUC.replace("-", "/")} tabanı</> : "En düşük"}</p>
            {k.donem === ACIK && !k.ref
              ? <p className="mt-0.5 max-w-24 text-xs text-soluk">Geçen dönem puanı yok</p>
              : a.min === null ? <p className="mt-0.5 text-xs text-soluk">Yerleşen yok</p>
              : <p className="font-mono text-xl leading-tight font-semibold text-lacivert sm:text-2xl">{k.ref?.yaklasik && <abbr title="Aynı bölüm kodlu karşılık yok; aynı kurum, unvan ve ildeki en düşük puan" className="mr-0.5 no-underline">≈<span className="sr-only">yaklaşık </span></abbr>}{puan(a.min)}</p>}
            {k.ref?.yaklasik && a.min !== null && <p className="ml-auto max-w-24 text-xs leading-tight text-soluk">yaklaşık: benzer kadronun puanı</p>}
            <p className="mt-1 text-sm"><b className="font-mono font-semibold">{sayi(k.adet)}</b> <span className="text-soluk">kadro</span></p>
          </div>
        </div>
        {(dr || a.min !== null) && <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
          <DurumIsareti k={k} aday={aday} />
          <div className="min-w-[8rem] flex-1"><AralikCubugu min={a.min} max={a.max} aday={aday} kucuk /></div>
        </div>}
        {k.seyir.length > 1 && <div className="mt-2"><SeyirSatiri k={k} /></div>}
        <div className="mt-3"><KodOzeti k={k} soz={soz} /></div>
        <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-cizgi pt-3">
          {/* Telefonda kod kendi satırında, iki düğme sağda yan yana: "Ekle" tek başına alt satıra düşüp kartı uzatıyordu */}
          <span className="basis-full text-xs text-soluk sm:mr-auto sm:basis-auto">Kadro kodu <span className="font-mono text-sm font-semibold text-metin">{k.kod}</span></span>
          <button className="dg-sade ml-auto px-3 sm:ml-0" onClick={(e) => { e.stopPropagation(); ac(); }} aria-haspopup="dialog">Ayrıntı<ChevronRight size={16} aria-hidden /></button>
          <EkleDugmesi k={k} listede={listede} listeDolu={listeDolu} />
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
    <th scope="col" aria-sort={sira === s ? (yon === "artan" ? "ascending" : "descending") : "none"} className={`p-0 bg-marka xl:sticky xl:top-[var(--cubuk,0px)] xl:z-10 ${sag ? "text-right" : "text-left"}`}>
      <button className={`flex min-h-11 w-full min-w-11 items-center gap-1 px-2 whitespace-nowrap text-xs font-semibold ${sag ? "justify-end" : ""} ${sira === s ? "text-bronz-marka" : "text-marka-metin"}`}
        onClick={() => sirala(s)}>{ad}{sira === s && (yon === "artan" ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden />)}</button>
    </th>);
  return (
    <div className="yuzey relative overflow-x-auto xl:overflow-visible" role="region" aria-label="Kadro tablosu" tabIndex={0}>
      {/* Geniş ekranda tablo sütuna sığar: taşma kapsayıcısı kalkar ki başlık satırı sayfa kayarken yapışkan kalsın */}
      <table className="w-full min-w-[44rem] border-collapse text-sm xl:min-w-0">
        <thead className="bg-marka">
          <tr>
            <Baslik s="kod" ad="Kadro kodu" /><Baslik s="kurum" ad="Kurum / unvan" /><Baslik s="il" ad="İl / ilçe" /><Baslik s="kadro" ad="Kadro" sag />
            <Baslik s="puan" ad={acik ? `${SONUC.replace("-", "/")} en düşük` : "En düşük"} sag />
            {!acik && <th scope="col" className="bg-marka xl:sticky xl:top-[var(--cubuk,0px)] xl:z-10 px-2 text-right text-xs font-semibold text-marka-metin">Yerleşen</th>}
            <th scope="col" className="bg-marka xl:sticky xl:top-[var(--cubuk,0px)] xl:z-10 px-2 text-left text-xs font-semibold text-marka-metin">Durum</th>
            {acik && <th scope="col" className="bg-marka xl:sticky xl:top-[var(--cubuk,0px)] xl:z-10 px-2"><span className="sr-only">Liste</span></th>}
          </tr>
        </thead>
        <tbody>
          {satirlar.map((k) => {
            const a = aralik(k);
            return (
              <tr key={k.donem + k.kod} className="gecis cursor-pointer border-t border-cizgi hover:bg-kart-2" onClick={() => ac(k)}>
                <td className="px-2 py-1.5 font-mono font-semibold whitespace-nowrap">{k.kod}</td>
                <td className="max-w-[24rem] px-2 py-1.5"><span className="block text-xs leading-snug text-soluk">{okunur(k.kurum)}</span>
                  <button className="min-h-11 text-left font-semibold text-lacivert hover:underline" onClick={(e) => { e.stopPropagation(); ac(k); }} aria-haspopup="dialog">{okunur(k.unvan)}</button></td>
                <td className="px-2 py-1.5">{yer(k)}<span className="block text-xs text-soluk">{okunur(kisaIst(k.istihdam))}</span></td>
                <td className="px-2 py-1.5 text-right font-mono font-semibold">{sayi(k.adet)}</td>
                <td className="px-2 py-1.5 text-right font-mono font-semibold whitespace-nowrap">{acik && !k.ref ? <span className="font-sans text-xs font-normal text-soluk">eşleşme yok</span> : a.min === null ? <span className="font-sans text-xs font-normal text-soluk">yerleşen yok</span> : puan(a.min)}</td>
                {!acik && <td className="px-2 py-1.5 text-right font-mono">{sayi(k.yer)}</td>}
                <td className="px-2 py-1.5 whitespace-nowrap"><DurumIsareti k={k} aday={aday} kisa /></td>
                {acik && <td className="px-2 py-1.5 text-right"><EkleDugmesi k={k} listede={listeKodlari.has(k.kod)} listeDolu={listeDolu} /></td>}
              </tr>);
          })}
        </tbody>
      </table>
    </div>
  );
}
