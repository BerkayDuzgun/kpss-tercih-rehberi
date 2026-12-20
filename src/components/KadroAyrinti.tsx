"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { ACIK, SEVIYE, SONUC, donemAdi, kodGrubu, puan, sayi, yer, type Kadro } from "@/lib/veri";
import { KodRozeti, kodTuru, useSozluk } from "./Kodlar";
import { Uygunluk } from "./KadroSatiri";

function Bilgi({ ad, deger, mono }: { ad: string; deger: string | number | null; mono?: boolean }) {
  return <div className="border-b border-cizgi py-2"><dt className="etiket">{ad}</dt><dd className={`mt-0.5 font-medium ${mono ? "font-mono" : ""}`}>{deger ?? "—"}</dd></div>;
}

/** Kadro kodunu panoya kopyalar; düğme sessizce “Kopyalandı” durumuna geçer */
export function KopyalaDugmesi({ metin, ad }: { metin: string; ad: string }) {
  const [tamam, setTamam] = useState(false);
  useEffect(() => { if (!tamam) return; const t = setTimeout(() => setTamam(false), 2000); return () => clearTimeout(t); }, [tamam]);
  return (
    <button type="button" className="dg-sade px-3" aria-label={tamam ? `${ad} kopyalandı` : `${ad} kopyala`}
      onClick={async (e) => { e.stopPropagation(); try { await navigator.clipboard.writeText(metin); setTamam(true); } catch { /* izin yok */ } }}>
      {tamam ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}<span aria-live="polite">{tamam ? "Kopyalandı" : "Kopyala"}</span></button>
  );
}

function KodSatiri({ baslik, aciklama, kodlar, k }: { baslik: string; aciklama: string; kodlar: string[]; k: Kadro }) {
  const { sozluk, hata } = useSozluk();
  if (!kodlar.length) return null;
  return (
    <section className="mt-4">
      <h4 className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-lacivert">{baslik}<span className="text-xs font-normal text-soluk">{aciklama}</span></h4>
      {hata && <p role="alert" className="text-sm">Kod açıklamaları yüklenemedi.</p>}
      <ul className="mt-1 divide-y divide-cizgi border-y border-cizgi">
        {kodlar.map((n) => <li key={n} className="flex items-start gap-3 py-2">
          <KodRozeti kod={n} donem={k.donem} />
          <div className="min-w-0 text-sm"><p className="text-xs text-soluk">{kodTuru(n, sozluk?.[k.donem]?.[n])}</p><p>{sozluk?.[k.donem]?.[n] ?? (sozluk ? "Açıklama bulunamadı." : "…")}</p></div>
        </li>)}
      </ul>
    </section>
  );
}

/** Satır içinde açılan ayrıntı: puanlar, kadro sayıları, kod kopyalama ve VEYA/VE ayrımıyla nitelikler */
export function KadroDetay({ k, aday }: { k: Kadro; aday: number | null }) {
  const { ogrenim, sart } = kodGrubu(k.nitelik);
  const bos = k.donem === SONUC && k.yer != null ? k.adet - k.yer : null;
  return (
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="etiket">Kadro kodu</span><span className="font-mono text-base font-semibold">{k.kod}</span>
        <KopyalaDugmesi metin={k.kod} ad={`${k.kod} kadro kodunu`} />
      </div>
      <dl className="mt-2 grid grid-cols-2 gap-x-4 md:grid-cols-4">
        <Bilgi ad="Dönem" deger={`${donemAdi(k.donem)}${k.donem === ACIK ? " · tercihler açık" : ""}`} />
        <Bilgi ad="Puan türü" deger={`KPSS${SEVIYE[k.seviye].puan}`} mono />
        <Bilgi ad="İl / ilçe" deger={yer(k)} />
        <Bilgi ad="İstihdam şekli" deger={k.istihdam} />
        <Bilgi ad="Teşkilat" deger={k.teskilat} />
        {k.birim && <div className="col-span-2 md:col-span-3"><Bilgi ad="Birim" deger={k.birim} /></div>}
      </dl>
      {k.donem === SONUC
        ? <dl className="mt-3 grid grid-cols-3 border border-cizgi md:grid-cols-5">
            {([["En düşük", puan(k.min)], ["En yüksek", puan(k.max)], ["Kadro", sayi(k.adet)], ["Yerleşen", sayi(k.yer)], ["Boş kalan", sayi(bos)]] as const).map(([a, d]) => (
              <div key={a} className="border-r border-b border-cizgi p-2 last:border-r-0"><dt className="etiket">{a}</dt><dd className="font-mono text-base font-semibold">{d}</dd></div>))}
          </dl>
        : <section className="mt-3 border-l-2 border-bronz bg-zemin p-3 text-sm">
            <h4 className="font-semibold text-lacivert">Önceki dönem karşılığı · {donemAdi(SONUC)}</h4>
            {k.ref
              ? <dl className="mt-2 grid grid-cols-3 gap-2 md:grid-cols-4">
                  <div><dt className="etiket">En düşük</dt><dd className="font-mono font-semibold">{k.ref.min === null ? "Yerleşen yok" : puan(k.ref.min)}</dd></div>
                  <div><dt className="etiket">En yüksek</dt><dd className="font-mono font-semibold">{puan(k.ref.max)}</dd></div>
                  <div><dt className="etiket">Kadro satırı</dt><dd className="font-mono font-semibold">{sayi(k.ref.kadro)}</dd></div>
                  {k.ref.bos > 0 && <div><dt className="etiket">Yerleşensiz</dt><dd className="font-mono font-semibold">{sayi(k.ref.bos)}</dd></div>}
                </dl>
              : <p className="mt-1">Aynı kurum, unvan ve ilde kadro yoktu; bu yüzden puan bilgisi gösterilmiyor.</p>}
            <Uygunluk k={k} aday={aday} />
            <p className="mt-2 text-soluk">Aynı kurum, unvan ve ildeki {donemAdi(SONUC)} kadrolarının yerleştirme puanlarıdır. Kontenjan, nitelik ve aday sayısı değiştiği için bu dönem için garanti değildir.</p>
          </section>}
      <KodSatiri k={k} kodlar={ogrenim} baslik="Öğrenim şartı" aciklama="Bunlardan birini karşılamanız yeterlidir (VEYA)." />
      <KodSatiri k={k} kodlar={sart} baslik="Diğer şartlar" aciklama="Hepsi birlikte aranır (VE)." />
      <p className="mt-3 text-xs text-soluk">Kesin koşullar için {donemAdi(k.donem)} tercih kılavuzunu okuyun.</p>
    </div>
  );
}
