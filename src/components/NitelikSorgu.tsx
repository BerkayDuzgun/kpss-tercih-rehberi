"use client";
import { Check, Plus, Search } from "@/components/Ikon";
import Link from "next/link";
import { YenidenDene } from "./YenidenDene";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { ACIK, SEVIYE, SONUC, kadrolar, ogrenimKodu, sade, sayi, type Seviye } from "@/lib/veri";
import { KodRozeti, kodTuru, useSozluk } from "./Kodlar";
import { useKodSecimi } from "./KodSecimi";

interface Satir { kod: string; metin: string; donem: string; acik: number; ara: string; kelime: string }
const SAYFA = 30;
/** Günlük dilde geçen ifadeleri kılavuzdaki karşılığına çevirir */
const esanlam = (q: string) => sade(q).replace(/ehliyet\w*/g, "surucu belgesi").replace(/[^\p{L}\p{N} ]/gu, " ");

/** Nitelik kodlarını numarasıyla veya metniyle arar; tek dokunuşla arama filtresine ekler */
/** Arama örnekleri öğrenim düzeyine göre: lise mezununa mühendislik örneği gösterilmez */
const ORNEK: Record<Seviye, { yer: string; liste: string[] }> = {
  lisans: { yer: "4531, bilgisayar mühendisliği, B sınıfı ehliyet", liste: ["Bilgisayar Mühendisliği", "B sınıfı ehliyet", "Hemşirelik", "Muhasebe", "Güvenlik"] },
  onlisans: { yer: "3249, bilgisayar programcılığı, B sınıfı ehliyet", liste: ["Bilgisayar Programcılığı", "Büro Yönetimi", "B sınıfı ehliyet", "Muhasebe", "Güvenlik"] },
  ortaogretim: { yer: "2001, muhasebe, B sınıfı ehliyet", liste: ["Herhangi bir alan", "Muhasebe", "Elektrik", "B sınıfı ehliyet", "Güvenlik"] },
};

export function NitelikSorgu({ seviye, ornekler = true }: { seviye: Seviye; ornekler?: boolean }) {
  const { sozluk, hata } = useSozluk(), { secili, degistir } = useKodSecimi();
  const [sayim, setSayim] = useState<{ s: Seviye; m: Map<string, number>; tum: Set<string> } | null>(null);
  const [q, setQ] = useState("");
  const [adet, setAdet] = useState(SAYFA);
  const qd = useDeferredValue(q);
  useEffect(() => {
    let canli = true;
    kadrolar(seviye).then((l) => {
      const m = new Map<string, number>(), tum = new Set<string>();
      for (const k of l) for (const n of k.nitelik) { tum.add(n); if (k.donem === ACIK) m.set(n, (m.get(n) ?? 0) + 1); }
      if (canli) setSayim({ s: seviye, m, tum });
    }, () => {});
    return () => { canli = false; };
  }, [seviye]);

  const satirlar = useMemo<Satir[]>(() => {
    if (!sozluk || sayim?.s !== seviye) return [];
    return [...sayim.tum].map((kod) => {
      const donem = sozluk[ACIK]?.[kod] ? ACIK : SONUC, metin = sozluk[donem]?.[kod] ?? "";
      const ara = sade(`${kod} ${metin}`);
      return { kod, metin, donem, acik: sayim.m.get(kod) ?? 0, ara, kelime: ` ${ara.replace(/[^\p{L}\p{N}]+/gu, " ")} ` };
    }).sort((a, b) => Number(ogrenimKodu(b.kod)) - Number(ogrenimKodu(a.kod)) || b.acik - a.acik || a.kod.localeCompare(b.kod));
  }, [sozluk, sayim, seviye]);

  const sonuc = useMemo(() => {
    const w = esanlam(qd).split(" ").filter(Boolean);
    if (!w.length) return satirlar;
    return satirlar.filter((r) => w.every((x) => r.ara.includes(x)))
      .map((r) => ({ r, p: w.filter((x) => r.kelime.includes(` ${x} `)).length + (r.kod === w[0] ? 10 : 0), i: r.ara.indexOf(w[0] ?? "") }))
      .sort((a, b) => b.p - a.p || a.i - b.i || b.r.acik - a.r.acik).map((x) => x.r); // aranan kelime açıklamanın başındaysa önce: “iktisat” → 4421 İktisat
  }, [satirlar, qd]);
  const yukleniyor = !hata && (!sozluk || sayim?.s !== seviye);

  return (
    <div>
      {ornekler && <p className="mb-3 text-sm text-soluk">Nitelik kodu, kadronun aradığı bölümü, belgeyi veya şartı gösteren dört haneli koddur. Mezun olduğunuz bölümü yazıp kodunu ekleyin; kodu bilmiyorsanız <Link href="/kadro-robotu/" prefetch={false} className="font-medium text-lacivert underline underline-offset-4">bölümünüze uygun kadroları bulun</Link>.</p>}
      <label className="block text-sm font-semibold">Kod, bölüm adı veya belge ({SEVIYE[seviye].ad})
        <span className="relative mt-1 block"><Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
          <input className="alan pl-9" type="search" enterKeyHint="search" value={q} placeholder={ORNEK[seviye].yer}
            onChange={(e) => { setQ(e.target.value); setAdet(SAYFA); }} /></span></label>
      {ornekler && !q && <div className="mt-2 flex flex-wrap gap-2">
        {ORNEK[seviye].liste.map((x) => (
          <button key={x} className="cip" onClick={() => setQ(x)}>{x}</button>))}
      </div>}
      <p aria-live="polite" className={`mt-3 text-sm text-soluk ${yukleniyor ? "js-gerek" : ""}`}>{yukleniyor ? "Kodlar yükleniyor…" : hata ? "Kodlar yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin." : <><b className="font-mono text-metin">{sayi(sonuc.length)}</b> kod</>}</p>
      {hata && <YenidenDene />}
      <ul className="mt-2 divide-y divide-cizgi border-y border-cizgi">
        {yukleniyor && Array.from({ length: 5 }, (_, i) => <li key={i} className="my-1 h-16 rounded-md bg-zemin motion-safe:animate-pulse" />)}
        {sonuc.slice(0, adet).map((r) => {
          const var_ = secili.includes(r.kod);
          return (
            <li key={r.kod} className="flex items-start gap-3 py-2">
              <KodRozeti kod={r.kod} donem={r.donem} />
              <div className="min-w-0 flex-1 text-sm">
                <p className="line-clamp-3">{r.metin || "Açıklama bulunamadı."}</p>
                <p className="mt-0.5 text-xs text-soluk">{kodTuru(r.kod, r.metin)} · {r.acik ? `${sayi(r.acik)} açık kadro kodunda` : "Bu dönem açık kadroda yok"}</p>
              </div>
              <button className={`${var_ ? "dg-sade text-bronz" : "dg-bronz"} shrink-0 px-3`} aria-pressed={var_} onClick={() => degistir(r.kod)}
                aria-label={`${var_ ? "Eklendi" : "Ekle"}: ${r.kod} ${var_ ? "filtreden çıkar" : "filtreye ekle"}`}>{var_ ? <Check size={18} /> : <Plus size={18} />}<span className="hidden sm:inline">{var_ ? "Eklendi" : "Ekle"}</span></button>
            </li>);
        })}
      </ul>
      {!yukleniyor && !sonuc.length && q && <p className="mt-3 text-sm">“{q}” için kod bulunamadı. Daha kısa bir ifade deneyin (ör. yalnızca bölüm adının ilk kelimesi) veya düzeyi değiştirin.</p>}
      {sonuc.length > adet && <button className="dg-sade mt-3 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla göster ({sayi(sonuc.length - adet)} kaldı)</button>}
    </div>
  );
}
