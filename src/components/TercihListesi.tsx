"use client";
import { ArrowDown, ArrowUp, Copy, Link2, MessageCircle, Printer, Trash2 } from "lucide-react";
import { YenidenDene } from "./YenidenDene";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { TERCIH_SINIRI, koddanListe, listeDegistir, tasi, useListe, useListeKaybi, usePuanlar, yaz, type Kayit } from "@/lib/store";
import { ACIK, SEVIYE, SONUC, donemAdi, kadrolar, kodGrubu, puan, sayi, okunur, yer, type Kadro, type Seviye } from "@/lib/veri";
import { useSozluk } from "./Kodlar";
import { DurumIsareti } from "./Grafikler";
import { TercihYazdir } from "./TercihYazdir";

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

/** Masaüstü tablo sütunları: Sıra | Kadro kodu | Kurum / unvan | İl / ilçe | Puan türü | geçen dönem tabanı | işlemler */
/* Son sütun sabit genişlikte: başlık ve satırlar aynı ızgarayı kullanır (auto, satır başına farklı genişlik veriyordu) */
const KOLON = "lg:grid-cols-[3rem_5rem_minmax(0,1fr)_10rem_4.5rem_8.5rem_12.5rem]";
/** Arama kartıyla aynı dil: puan açık dönemin değil, önceki yerleştirmenindir */
const ONCEKI = `Geçen dönem ${SONUC.replace("-", "/")} tabanı`;

function Dagilim({ baslik, satir }: { baslik: string; satir: [string, number][] }) {
  const en = satir[0]?.[1] ?? 1;
  return (
    <section className="yuzey p-4">
      <h2 className="mb-3 border-b border-cizgi pb-2 text-base font-semibold text-lacivert">{baslik}</h2>
      <ul className="grid gap-2 text-sm">{satir.slice(0, 6).map(([ad, n]) => (
        <li key={ad} className="grid grid-cols-[minmax(0,1fr)_2rem] items-center gap-2">
          <span className="min-w-0"><span className="block truncate">{okunur(ad)}</span><i className="mt-0.5 block h-1 rounded-full bg-lacivert" style={{ width: `${(n / en) * 100}%` }} /></span>
          <b className="text-right font-mono tabular-nums">{n}</b></li>))}
        {satir.length > 6 && <li className="text-soluk">+{satir.length - 6} diğer</li>}</ul>
    </section>
  );
}

/** Paylaşım bağlantısı yalnızca kadro kodlarını taşır (puan, cihaz bilgisi ya da kişisel veri yok) */
const PARAM = "l";
const paylasimAdresi = (l: Kayit[]) => `${location.origin}${location.pathname}?${PARAM}=${l.map((x) => x.kod).join(".")}`;

/** Bağlantıyla açılan liste: salt okunur gösterilir; kullanıcı isterse kendi taslağına alır */
function PaylasilanListe({ kayitlar, benim, kapat }: { kayitlar: Kayit[]; benim: number; kapat: () => void }) {
  const { harita, hata } = useCozum(kayitlar);
  const al = () => {
    if (benim && !window.confirm(`Bu liste, cihazınızdaki ${benim} tercihlik taslağın yerine geçsin mi?`)) return;
    yaz("liste", kayitlar); kapat();
  };
  return (
    <section aria-labelledby="paylasilan" className="mt-4">
      <div className="yuzey border-l-4 border-l-bronz p-4">
        <h2 id="paylasilan" className="text-lg font-semibold text-lacivert">Size gönderilen tercih listesi: {kayitlar.length} kadro</h2>
        <p className="mt-1 text-sm text-soluk">Bu liste bağlantıyı gönderen kişiye aittir, sizin taslağınız değildir. Bağlantı yalnızca kadro kodlarını taşır; siz kaydetmedikçe bu cihaza yazılmaz.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="dg-ana" onClick={al}>Kendi taslağım olarak kaydet</button>
          <button className="dg-sade" onClick={kapat}>{benim ? "Kendi taslağıma dön" : "Kapat"}</button>
        </div>
      </div>
      {hata && <div role="alert" className="yuzey mt-3 p-3 text-sm"><p>Kadro bilgileri yüklenemedi.</p><YenidenDene /></div>}
      <ol className="mt-3 grid gap-2">
        {kayitlar.map((x, i) => {
          const k = harita?.get(x.kod);
          return (
            <li key={x.kod} className="yuzey grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 p-3">
              <span className="flex size-9 items-center justify-center rounded-md bg-ana font-mono font-semibold text-ana-metin"><span className="sr-only">Sıra </span>{i + 1}</span>
              <div className="min-w-0 text-sm">
                {k ? <><p className="font-semibold text-lacivert">{okunur(k.unvan)}</p><p className="text-soluk">{okunur(k.kurum)} · {yer(k)}</p></>
                  : <p className="text-soluk">{harita ? `Güncel ${donemAdi(ACIK)} tablolarında bulunamadı.` : "Yükleniyor…"}</p>}
                <p className="mt-0.5 font-mono text-xs">{x.kod} · {SEVIYE[x.s].puan}{k?.ref ? ` · ${ONCEKI} ${k.ref.min === null ? "yerleşen yok" : `${k.ref.yaklasik ? "≈" : ""}${puan(k.ref.min)}`}` : ""}</p>
              </div>
            </li>);
        })}
      </ol>
    </section>
  );
}

export function TercihListesi({ veriTarihi = "" }: { veriTarihi?: string }) {
  const liste = useListe(), puanlar = usePuanlar(), kayip = useListeKaybi();
  const kayipNotu = kayip !== 0 && <p role="status" className="yuzey mt-4 border-l-4 border-l-kehribar p-3 text-sm">
    {kayip < 0 ? "Bu cihazdaki kayıtlı tercih listeniz okunamadı (kayıt bozulmuş). Yeni bir liste başlatabilirsiniz." : `Kayıtlı listenizdeki ${kayip} kayıt okunamadı ve listeden çıkarıldı.`}</p>;
  const { harita, hata } = useCozum(liste);
  const { sozluk } = useSozluk();
  const [durum, setDurum] = useState("");
  const [paylasim, setPaylasim] = useState<Kayit[] | null>(null);
  useEffect(() => {
    const l = koddanListe(new URLSearchParams(location.search).get(PARAM));
    if (l.length) setPaylasim(l);
  }, []);
  const paylasimKapat = () => { history.replaceState(history.state, "", location.pathname); setPaylasim(null); };
  const baglantiKopyala = async () => {
    const u = paylasimAdresi(liste);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: "KPSS tercih taslağım", url: u }); return; }
      await navigator.clipboard.writeText(u); setDurum("Paylaşım bağlantısı panoya kopyalandı. Bağlantı yalnızca kadro kodlarını içerir.");
    } catch (e) { if ((e as Error)?.name !== "AbortError") setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };
  const [kopyalandi, setKopyalandi] = useState(false);
  const zaman = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(zaman.current), []);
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
  const metin = [`KPSS tercih taslağım (${donemAdi(ACIK)}). Kadro kodu, ÖSYM tercih ekranına yazılan numaradır; puanlar geçen dönemindir ve garanti değildir.`, ...liste.map((x, i) => {
    const k = harita?.get(x.kod);
    const taban = !k ? "" : k.ref?.min != null ? `geçen dönem en düşük puan ${k.ref.yaklasik ? "yaklaşık " : ""}${puan(k.ref.min)}` : "geçen dönem puanı yok";
    return k ? `${i + 1}. ${okunur(k.unvan)}, ${okunur(k.kurum)} (${yer(k)}) · ${taban} · kadro kodu ${k.kod}` : `${i + 1}. kadro kodu ${x.kod}`;
  }), ...(liste.length && typeof location !== "undefined" ? [`Listeyi açmak için: ${paylasimAdresi(liste)}`] : []), "Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi'nden yapılır."].join("\n");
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
    try {
      await navigator.clipboard.writeText(metin);
      setDurum("Liste panoya kopyalandı."); setKopyalandi(true);
      clearTimeout(zaman.current);
      zaman.current = setTimeout(() => setKopyalandi(false), 2000);
    } catch { setDurum("Tarayıcı kopyalamaya izin vermedi."); }
  };

  if (paylasim) return <PaylasilanListe kayitlar={paylasim} benim={liste.length} kapat={paylasimKapat} />;
  if (!liste.length) return (<>
    {kayipNotu}
    <div className="yuzey mt-6 p-5">
      <h2 className="text-lg font-semibold text-lacivert">Tercih taslağınız boş</h2>
      <p className="my-3 max-w-prose text-soluk">Açık kadrolardaki “Ekle” düğmesiyle en fazla {TERCIH_SINIRI} kadro ekleyebilirsiniz. Liste yalnızca bu cihazda saklanır.</p>
      <Link className="dg-ana" href="/">Kadro ara</Link>
    </div></>);
  return (
    <>
      <div className="print:hidden">
        <p className="mt-2 text-soluk">
          <b className="font-mono text-metin tabular-nums">{liste.length} / {TERCIH_SINIRI}</b> tercih · {donemAdi(ACIK)} · Yerleştirme puan ve tercih sırasına göre yapılır; en çok istediğiniz kadroyu en üste koyun.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          <button className="dg-ana" onClick={() => window.print()}><Printer size={18} aria-hidden />Yazdır / PDF</button>
          <a className="dg-sade" href={`https://wa.me/?text=${encodeURIComponent(metin)}`} target="_blank" rel="noreferrer"><MessageCircle size={18} aria-hidden />WhatsApp</a>
          <button className="dg-sade" onClick={kopyala}><Copy size={18} aria-hidden />{kopyalandi ? "Kopyalandı" : "Kopyala"}</button>
          <button className="dg-sade" onClick={baglantiKopyala}><Link2 size={18} aria-hidden />Bağlantıyla paylaş</button>
          <button className="dg-sade" onClick={() => window.confirm("Taslaktaki tüm tercihler silinsin mi?") && yaz("liste", [])}><Trash2 size={18} aria-hidden />Listeyi sil</button>
        </div>
        <p aria-live="polite" className="mt-1 min-h-5 text-sm text-zumrut-koyu">{durum}</p>
        {kayipNotu}
        {hata && <div role="alert" className="yuzey mb-3 border-l-4 border-l-kehribar p-3 text-sm"><p>Kadro bilgileri yüklenemedi. Listeniz silinmedi; bağlantınızı kontrol edip yeniden deneyin.</p><YenidenDene /></div>}

        <div className="lg:rounded-lg lg:border lg:border-cizgi lg:bg-kart lg:shadow-[0_1px_2px_rgb(16_36_56/.05)]">
          <div className={`etiket hidden gap-x-3 border-b border-cizgi px-3 py-2 lg:grid ${KOLON}`}>
            <span>Sıra</span><span>Kadro kodu</span><span>Kurum / unvan</span><span>İl / ilçe</span><span>Puan türü</span><span>{ONCEKI}</span><span className="text-right">İşlemler</span>
          </div>
          <ol className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 lg:gap-0">
            {liste.map((x, i) => {
              const k = harita?.get(x.kod);
              return (
                <li key={x.kod} className={`yuzey grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 px-3 pt-3 pb-2 lg:items-center lg:rounded-none lg:border-x-0 lg:border-t-0 lg:py-2 lg:shadow-none lg:last:border-b-0 ${KOLON}`}>
                  <span className="flex size-10 items-center justify-center rounded-md bg-ana font-mono text-lg leading-none font-semibold text-ana-metin tabular-nums lg:size-9 lg:text-base"><span className="sr-only">Sıra </span>{i + 1}</span>
                  <span className="self-center justify-self-end font-mono text-sm font-semibold text-lacivert lg:justify-self-start">{x.kod}</span>
                  {k ? <>
                    <div className="col-span-2 mt-2 min-w-0 lg:col-span-1 lg:mt-0">
                      <p className="leading-snug font-semibold text-lacivert">{okunur(k.unvan)}</p>
                      <p className="mt-0.5 text-sm leading-snug text-soluk">{okunur(k.kurum)}</p>
                      {/* Sayfa “nitelik kodlarını karşıladığınızı kontrol edin” diyor: kodlar kartta görünmeli */}
                      {k.nitelik.length > 0 && (() => { const soz = sozluk?.[k.donem], { ogrenim, sart, bilgi } = kodGrubu(k.nitelik, soz);
                        return <div className="mt-1 text-xs leading-snug text-soluk">
                          {ogrenim.length > 0 && <p>Öğrenim (birini karşılamanız yeterli): <span className="font-mono text-metin">{ogrenim.join(", ")}</span>{soz?.[ogrenim[0]!] && <> · {ogrenim[0]}: {soz[ogrenim[0]!]}</>}</p>}
                          {sart.length > 0 && <p>Şart (hepsi aranır): <span className="font-mono text-metin">{sart.join(", ")}</span></p>}
                          {bilgi.length > 0 && <p>Bilgi (şart değil): {bilgi.map((n) => `${n}: ${soz?.[n] ?? ""}`).join(" · ")}</p>}
                        </div>; })()}
                    </div>
                    {/* Telefonda il/ilçe kendi satırında: yan yana üç sütunda durum rozeti il sütununu tek harfe eziyordu (360 px) */}
                    <div className="col-span-2 mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 border-t border-cizgi pt-2 lg:contents">
                      <div className="col-span-2 min-w-0 text-sm lg:col-span-1">
                        <span className="etiket block lg:hidden">İl / ilçe</span>
                        {yer(k)}<span className="block text-xs text-soluk tabular-nums">{sayi(k.adet)} kadro</span>
                      </div>
                      <div className="text-sm">
                        <span className="etiket block lg:hidden">Puan türü</span>
                        <span className="font-mono font-semibold">{SEVIYE[k.seviye].puan}</span>
                      </div>
                      <div className="text-right text-sm lg:text-left">
                        <span className="etiket block lg:hidden">{ONCEKI}</span>
                        <b className="font-mono font-semibold tabular-nums">{k.ref ? (k.ref.min === null ? <span className="font-sans font-normal">yerleşen yok</span> : puan(k.ref.min)) : "—"}</b>
                        <span className="mt-1 block lg:hidden"><DurumIsareti k={k} aday={puanlar[k.seviye] ?? null} /></span>
                        <span className="mt-1 hidden whitespace-nowrap lg:block"><DurumIsareti kisa k={k} aday={puanlar[k.seviye] ?? null} /></span>
                      </div>
                    </div>
                  </> : <div className="col-span-2 mt-2 min-w-0 text-sm lg:col-span-4 lg:mt-0">
                    {harita
                      ? <p><span className="font-mono">{x.kod}</span> kodu güncel {donemAdi(ACIK)} tablolarında bulunamadı ({SEVIYE[x.s].puan}); listeden çıkarabilirsiniz.</p>
                      : hata ? <p className="text-soluk">Bu tercihin kadro bilgisi yüklenemedi. Tercih listenizde duruyor.</p>
                      : <div className="h-10 rounded-md bg-cizgi motion-safe:animate-pulse" role="status" aria-label="Kadro bilgisi yükleniyor" />}
                  </div>}
                  <div className="col-span-2 mt-3 flex items-center justify-end gap-2 lg:gap-1 border-t border-dashed border-cizgi-koyu pt-2 lg:col-span-1 lg:mt-0 lg:border-0 lg:pt-0">
                    <label className="sr-only" htmlFor={`sira-${x.kod}`}>{i + 1}. tercihin yeni sırası</label>
                    <select id={`sira-${x.kod}`} className="mr-auto min-h-11 rounded-md border border-cizgi-koyu bg-kart px-2 font-mono text-base lg:mr-0" value={i} onChange={(e) => tasiDuyur(i, Number(e.target.value))}>
                      {liste.map((_, j) => <option key={j} value={j}>{j + 1}.</option>)}</select>
                    <button className="dg-sade px-0" disabled={i === 0} onClick={() => tasiDuyur(i, i - 1)} aria-label={`${i + 1}. tercihi yukarı taşı`}><ArrowUp size={18} aria-hidden /></button>
                    <button className="dg-sade px-0" disabled={i === liste.length - 1} onClick={() => tasiDuyur(i, i + 1)} aria-label={`${i + 1}. tercihi aşağı taşı`}><ArrowDown size={18} aria-hidden /></button>
                    <button className="dg-sade px-0" data-sil onClick={() => sil(x, i)} aria-label={`${i + 1}. tercihi sil`}><Trash2 size={18} aria-hidden /></button>
                  </div>
                </li>);
            })}
          </ol>
        </div>

        {bulunan.length > 0 && <div className="mt-6 grid gap-3 md:grid-cols-3">
          <Dagilim baslik="Kurum dağılımı" satir={say((k) => k.kurum)} />
          <Dagilim baslik="İl dağılımı" satir={say((k) => k.il)} />
          <section className="yuzey p-4 text-sm">
            <h2 className="mb-3 border-b border-cizgi pb-2 text-base font-semibold text-lacivert">Puan karşılaştırması</h2>
            <p><b className="font-mono text-zumrut-koyu tabular-nums">{yetiyor}</b> kadroda puanınız geçen dönem ({donemAdi(SONUC)}) tabanına, yani en düşük yerleştirme puanına eşit veya üstündeydi.</p>
            <p className="mt-1"><b className="font-mono text-kehribar tabular-nums">{yetmiyor}</b> kadroda altında kalıyordu.</p>
            {(() => { const puansiz = bulunan.filter((k) => puanlar[k.seviye] == null).length, refsiz = bulunan.length - yetiyor - yetmiyor - puansiz;
              return <p className="mt-1 text-soluk">{refsiz > 0 && <>{refsiz} kadronun geçen dönem puanı yok, karşılaştırılamadı. </>}{puansiz > 0 && <>{puansiz} kadronun puan türü için puan girmediniz. </>}Her kadro yalnızca kendi puan türüyle (P3, P93, P94) karşılaştırılır.</p>; })()}
          </section>
        </div>}
        {new Set(bulunan.map((k) => k.seviye)).size > 1 && <p className="yuzey mt-4 border-l-4 border-l-bronz p-3 text-sm">Listenizde farklı öğrenim düzeylerinden kadrolar var. Her kadro için o düzeyin öğrenim şartını taşımanız ve ilgili puan türünden (P3, P93 veya P94) geçerli puanınızın olması gerekir.</p>}
        <p className="mt-4 max-w-prose text-sm text-soluk">Bu bir taslaktır. Her kadronun nitelik kodlarını karşıladığınızı kontrol edin; aranan niteliklere sahip olmayan adayların yerleşseler bile ataması yapılmaz. Resmî tercih yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır.</p>
      </div>
      <TercihYazdir liste={liste} harita={harita} puanlar={puanlar} veriTarihi={veriTarihi} />
    </>
  );
}
