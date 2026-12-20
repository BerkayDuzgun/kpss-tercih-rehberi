"use client";
import { Check, Plus } from "lucide-react";
import { useState } from "react";
import { TERCIH_SINIRI, listeDegistir, useListe } from "@/lib/store";
import { ACIK, SEVIYE, SONUC, donemAdi, puan, sayi, yer, type Kadro } from "@/lib/veri";
import { KodRozeti, kodTuru, useSozluk } from "./Kodlar";
import { Pencere } from "./Pencere";
import { Uygunluk } from "./KadroSatiri";

function Bilgi({ ad, deger }: { ad: string; deger: string | number | null }) {
  return <div className="border-b border-cizgi py-2"><dt className="text-xs text-soluk">{ad}</dt><dd className="font-medium">{deger ?? "—"}</dd></div>;
}

export function KadroAyrinti({ k, aday, kapat }: { k: Kadro; aday: number | null; kapat: () => void }) {
  const liste = useListe(), { sozluk, hata } = useSozluk();
  const [dolu, setDolu] = useState(false);
  const listede = liste.some((x) => x.kod === k.kod);
  return (
    <Pencere baslik={`${k.kod} · ${k.unvan}`} kapat={kapat} alt={k.donem === ACIK ? <>
      <button className="dg-sade" onClick={kapat}>Kapat</button>
      <button className={`${listede ? "dg-sade" : "dg-ana"} flex-1`} disabled={!listede && liste.length >= TERCIH_SINIRI}
        onClick={() => setDolu(!listeDegistir({ kod: k.kod, s: k.seviye }))}>
        {listede ? <><Check size={18} />Listede · çıkar</> : <><Plus size={18} />Tercih listesine ekle</>}</button></> : undefined}>
      <p className="text-sm font-medium tracking-wide text-soluk uppercase">{k.kurum}</p>
      {dolu && liste.length >= TERCIH_SINIRI && <p role="alert" className="mt-2 text-sm text-kehribar">Taslağınız dolu: en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz. Eklemek için önce bir kadroyu çıkarın.</p>}
      <dl className="mt-3 grid grid-cols-2 gap-x-4">
        <Bilgi ad="Dönem" deger={`${donemAdi(k.donem)}${k.donem === ACIK ? " (tercihler açık)" : ""}`} />
        <Bilgi ad="Puan türü" deger={`KPSS${SEVIYE[k.seviye].puan}`} />
        <Bilgi ad="İl / ilçe" deger={yer(k)} />
        <Bilgi ad="Kadro sayısı" deger={sayi(k.adet)} />
        <Bilgi ad="İstihdam şekli" deger={k.istihdam} />
        <Bilgi ad="Teşkilat" deger={k.teskilat} />
        {k.birim && <div className="col-span-2"><Bilgi ad="Birim" deger={k.birim} /></div>}
        {k.donem === SONUC && <>
          <Bilgi ad="Yerleşen" deger={sayi(k.yer)} />
          <Bilgi ad="En düşük / en yüksek puan" deger={k.yer ? `${puan(k.min)} / ${puan(k.max)}` : "Yerleşen yok"} />
        </>}
      </dl>
      {k.donem === ACIK && <section className="mt-4 rounded-md border border-cizgi bg-zemin p-3 text-sm">
        <h3 className="font-semibold text-lacivert">Önceki dönem karşılığı</h3>
        {k.ref ? <p className="mt-1">{donemAdi(SONUC)}&apos;de aynı kurum, unvan ve ilde <b>{k.ref.kadro}</b> kadro vardı.{" "}
          {k.ref.min === null ? "Hiçbirine yerleşen olmadı." : <>Yerleşilen en düşük puan <b>{puan(k.ref.min)}</b>, en yüksek <b>{puan(k.ref.max)}</b>.</>}
          {k.ref.bos > 0 && k.ref.min !== null && ` ${k.ref.bos} kadroya yerleşen olmadı.`}</p>
          : <p className="mt-1">{donemAdi(SONUC)}&apos;de aynı kurum, unvan ve ilde kadro yoktu; bu yüzden puan bilgisi gösterilmiyor.</p>}
        <Uygunluk k={k} aday={aday} />
        <p className="mt-2 text-soluk">Kontenjan, nitelik ve aday sayısı değiştiği için geçmiş puan bu dönem için garanti değildir.</p>
      </section>}
      <h3 className="mt-5 mb-2 font-semibold text-lacivert">Aranan nitelikler ({k.nitelik.length})</h3>
      {hata && <p role="alert" className="text-sm">Kod açıklamaları yüklenemedi.</p>}
      <ul className="grid gap-2">
        {k.nitelik.map((n) => <li key={n} className="flex gap-3 border-b border-cizgi pb-2">
          <KodRozeti kod={n} donem={k.donem} />
          <div className="min-w-0 text-sm"><p className="text-xs text-soluk">{kodTuru(n, sozluk?.[k.donem]?.[n])}</p><p>{sozluk?.[k.donem]?.[n] ?? (sozluk ? "Açıklama bulunamadı." : "…")}</p></div>
        </li>)}
      </ul>
      <p className="mt-3 text-sm text-soluk">Aynı türden birden çok öğrenim kodu varsa bunlardan birini karşılamak yeterlidir. Kesin koşullar için {donemAdi(k.donem)} tercih kılavuzunu okuyun.</p>
    </Pencere>
  );
}
