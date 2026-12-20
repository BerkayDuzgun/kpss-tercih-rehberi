"use client";
import { ArrowDown, ArrowUp, Copy, MessageCircle, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TERCIH_SINIRI, listeDegistir, tasi, useListe, usePuanlar, yaz, type Kayit } from "@/lib/store";
import { ACIK, SEVIYE, SONUC, donemAdi, kadrolar, puan, sayi, yer, type Kadro, type Seviye } from "@/lib/veri";
import { Uygunluk } from "./KadroSatiri";

/** Saklanan kodları güncel açık dönem verisinden çözer */
function useCozum(liste: Kayit[]) {
  const [harita, setHarita] = useState<Map<string, Kadro> | null>(null);
  const [hata, setHata] = useState(false);
  const turler = [...new Set(liste.map((k) => k.s))].sort().join();
  useEffect(() => {
    if (!turler) return;
    let canli = true;
    Promise.all(turler.split(",").map((s) => kadrolar(s as Seviye))).then(
      (d) => { if (canli) { setHarita(new Map(d.flat().filter((k) => k.donem === ACIK).map((k) => [k.kod, k]))); setHata(false); } },
      () => canli && setHata(true));
    return () => { canli = false; };
  }, [turler]);
  return { harita, hata };
}

function Dagilim({ baslik, satir }: { baslik: string; satir: [string, number][] }) {
  const en = satir[0]?.[1] ?? 1;
  return (
    <section className="border border-cizgi bg-kart p-3">
      <h2 className="mb-2 text-sm font-semibold text-lacivert">{baslik}</h2>
      <ul className="grid gap-1.5 text-sm">{satir.slice(0, 6).map(([ad, n]) => (
        <li key={ad} className="grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-2">
          <span className="min-w-0"><span className="block truncate">{ad}</span><i className="block h-1.5 bg-lacivert" style={{ width: `${(n / en) * 100}%` }} /></span>
          <b className="text-right">{n}</b></li>))}
        {satir.length > 6 && <li className="text-soluk">+{satir.length - 6} diğer</li>}</ul>
    </section>
  );
}

export function TercihListesi() {
  const liste = useListe(), puanlar = usePuanlar();
  const { harita, hata } = useCozum(liste);
  const [durum, setDurum] = useState("");
  const bulunan = liste.map((k) => harita?.get(k.kod)).filter((k): k is Kadro => !!k);
  const say = (al: (k: Kadro) => string) => {
    const m = new Map<string, number>();
    for (const k of bulunan) m.set(al(k), (m.get(al(k)) ?? 0) + 1);
    return [...m].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "tr"));
  };
  let yetiyor = 0, yetmiyor = 0;
  for (const k of bulunan) {
    const a = puanlar[k.seviye], m = k.ref?.min;
    if (a != null && m != null) { if (a >= m) yetiyor++; else yetmiyor++; }
  }
  const metin = [`KPSS tercih taslağım (${donemAdi(ACIK)})`, ...liste.map((x, i) => {
    const k = harita?.get(x.kod);
    return k ? `${i + 1}. ${k.kod} – ${k.unvan}, ${k.kurum} (${yer(k)})` : `${i + 1}. ${x.kod}`;
  }), "Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi'nden yapılır."].join("\n");
  const tasiDuyur = (i: number, j: number) => {
    if (j < 0 || j >= liste.length || i === j) return;
    tasi(i, j); setDurum(`${i + 1}. tercih ${j + 1}. sıraya taşındı.`);
  };
  /** Silince odak sonraki satırın sil düğmesine, yoksa sayfa başlığına geçer */
  const sil = (x: Kayit, i: number) => {
    listeDegistir(x); setDurum(`${i + 1}. tercih silindi.`);
    requestAnimationFrame(() => {
      const d = document.querySelectorAll<HTMLButtonElement>("[data-sil]");
      const h = document.querySelector<HTMLElement>("h1");
      if (d[Math.min(i, d.length - 1)]) d[Math.min(i, d.length - 1)]!.focus();
      else if (h) { h.tabIndex = -1; h.focus(); }
    });
  };
  const kopyala = async () => {
    try { await navigator.clipboard.writeText(metin); setDurum("Liste panoya kopyalandı."); }
    catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };

  if (!liste.length) return (
    <div className="mt-5 border border-cizgi bg-kart p-5"><h2 className="font-semibold text-lacivert">Tercih taslağınız boş</h2>
      <p className="my-3 text-soluk">Açık kadrolardaki “Ekle” düğmesiyle en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz. Liste yalnızca bu cihazda saklanır.</p>
      <Link className="dg-ana" href="/">Kadro ara</Link></div>);
  return (
    <>
      <p className="mt-1 text-soluk"><b className="text-metin">{liste.length} / {TERCIH_SINIRI}</b> tercih · Yerleştirme puan ve tercih sırasına göre yapılır; en çok istediğiniz kadroyu en üste koyun.</p>
      <div className="yazdirma mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <button className="dg-ana" onClick={() => window.print()}><Printer size={18} />Yazdır / PDF</button>
        <a className="dg-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} />WhatsApp</a>
        <button className="dg-sade" onClick={kopyala}><Copy size={18} />Kopyala</button>
        <button className="dg-sade" onClick={() => window.confirm("Taslaktaki tüm tercihler silinsin mi?") && yaz("liste", [])}><Trash2 size={18} />Listeyi sil</button>
      </div>
      <p aria-live="polite" className="yazdirma mt-1 min-h-5 text-sm text-zumrut-koyu">{durum}</p>
      {hata && <p role="alert" className="mb-3">Kadro bilgileri yüklenemedi; sayfayı yenileyin. Listeniz silinmedi.</p>}
      <ol className="border-t border-cizgi">
        {liste.map((x, i) => {
          const k = harita?.get(x.kod);
          return (
            <li key={x.kod} className="grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3 border-x border-b border-cizgi bg-kart p-3 md:grid-cols-[2.5rem_minmax(0,1fr)_10rem_auto] md:items-center">
              <b className="grid size-10 place-items-center bg-lacivert font-mono text-white">{i + 1}</b>
              <div className="min-w-0">{k ? <>
                <p className="text-xs tracking-wide text-soluk uppercase">{k.kurum}</p>
                <p className="leading-snug font-semibold text-lacivert">{k.unvan}</p>
                <p className="text-sm text-soluk"><span className="font-mono">{k.kod}</span> · {yer(k)} · {sayi(k.adet)} kadro · {SEVIYE[k.seviye].puan}</p></>
                : harita || hata ? <p><span className="font-mono">{x.kod}</span> kodu güncel {donemAdi(ACIK)} tablolarında bulunamadı; listeden çıkarabilirsiniz.</p>
                  : <div className="h-14 motion-safe:animate-pulse bg-cizgi" />}</div>
              {k && <div className="col-start-2 mt-1 text-sm md:col-start-auto md:mt-0">
                <span className="text-xs text-soluk">{SONUC.replace("-", "/")} en düşük </span><b>{k.ref ? (k.ref.min === null ? "yerleşen yok" : puan(k.ref.min)) : "—"}</b>
                <br /><Uygunluk k={k} aday={puanlar[k.seviye] ?? null} /></div>}
              <div className="yazdirma col-span-2 mt-2 flex items-center justify-end gap-1 md:col-span-1 md:mt-0">
                <label className="sr-only" htmlFor={`sira-${x.kod}`}>{i + 1}. tercihin yeni sırası</label>
                <select id={`sira-${x.kod}`} className="min-h-11 rounded-md border bg-kart px-1 font-mono text-sm" value={i} onChange={(e) => tasiDuyur(i, Number(e.target.value))}>
                  {liste.map((_, j) => <option key={j} value={j}>{j + 1}.</option>)}</select>
                <button className="dg-sade px-0" disabled={i === 0} onClick={() => tasiDuyur(i, i - 1)} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={18} /></button>
                <button className="dg-sade px-0" disabled={i === liste.length - 1} onClick={() => tasiDuyur(i, i + 1)} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={18} /></button>
                <button className="dg-sade px-0" data-sil onClick={() => sil(x, i)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={18} /></button>
              </div>
            </li>);
        })}
      </ol>
      {bulunan.length > 0 && <div className="mt-4 grid gap-3 md:grid-cols-3">
        <Dagilim baslik="Kurum dağılımı" satir={say((k) => k.kurum)} />
        <Dagilim baslik="İl dağılımı" satir={say((k) => k.il)} />
        <section className="border border-cizgi bg-kart p-3 text-sm">
          <h2 className="mb-2 font-semibold text-lacivert">Puan karşılaştırması</h2>
          <p><b className="text-zumrut-koyu">{yetiyor}</b> kadroda puanınız {donemAdi(SONUC)} en düşük yerleştirme puanına eşit veya üstündeydi.</p>
          <p className="mt-1"><b className="text-kehribar">{yetmiyor}</b> kadroda altında kalıyordu.</p>
          <p className="mt-1 text-soluk">{bulunan.length - yetiyor - yetmiyor} kadro için karşılaştırma yok (puan girilmedi ya da önceki dönemde karşılığı yok).</p>
        </section>
      </div>}
      {new Set(bulunan.map((k) => k.seviye)).size > 1 && <p className="mt-3 border-l-4 border-kehribar bg-kehribar-zemin p-3 text-sm">Listenizde farklı öğrenim düzeylerinden kadrolar var. Her kadro için o düzeyin öğrenim şartını taşımanız ve ilgili puan türünden (P3, P93 veya P94) geçerli puanınızın olması gerekir.</p>}
      <p className="mt-4 text-sm text-soluk">Bu bir taslaktır. Her kadronun nitelik kodlarını karşıladığınızı kontrol edin; aranan niteliklere sahip olmayan adayların yerleşseler bile ataması yapılmaz. Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır.</p>
    </>
  );
}
