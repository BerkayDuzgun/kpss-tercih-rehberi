"use client";
import { Check, Copy, Plus, Share2 } from "@/components/Ikon";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { slug } from "@/lib/bicim";
import { listeDegistir, TERCIH_SINIRI, useListe } from "@/lib/store";
import { ACIK, SEVIYE, SONUC, donemAdi, kodGrubu, puan, sayi, taban, okunur, refKapsami, yer, type Kadro } from "@/lib/veri";
import { AralikCubugu, DolulukSeridi, DurumIsareti, SeyirTablosu } from "./Grafikler";
import { KodRozeti, kodTuru, useSozluk } from "./Kodlar";

/** 2 saniyelik “Kopyalandı” durumu */
function useTamam() {
  const [tamam, setTamam] = useState(false);
  useEffect(() => { if (!tamam) return; const t = setTimeout(() => setTamam(false), 2000); return () => clearTimeout(t); }, [tamam]);
  return [tamam, setTamam] as const;
}

/** Kadro kodunu panoya kopyalar; düğme sessizce “Kopyalandı” durumuna geçer */
function KopyalaDugmesi({ metin, ad }: { metin: string; ad: string }) {
  const [tamam, setTamam] = useTamam();
  return (
    <button type="button" className="dg-sade gecis px-3" aria-label={tamam ? `${ad} kopyalandı` : `${ad} kopyala`}
      onClick={async (e) => { e.stopPropagation(); try { await navigator.clipboard.writeText(metin); setTamam(true); } catch { /* izin yok */ } }}>
      {tamam ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}<span aria-live="polite">{tamam ? "Kopyalandı" : "Kopyala"}</span></button>
  );
}

/** Sayfa adresini paylaşır: paylaşım menüsü varsa onu açar, yoksa adresi kopyalar */
function PaylasDugmesi({ baslik }: { baslik: string }) {
  const [tamam, setTamam] = useTamam();
  const paylas = async () => {
    const url = location.href;
    if (typeof navigator.share === "function") {
      try { await navigator.share({ title: baslik, url }); return; }
      catch (e) { if (e instanceof DOMException && e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); setTamam(true); } catch { /* izin yok */ }
  };
  return (
    <button type="button" className="dg-sade gecis px-3" onClick={(e) => { e.stopPropagation(); void paylas(); }}>
      {tamam ? <Check size={16} aria-hidden /> : <Share2 size={16} aria-hidden />}<span aria-live="polite">{tamam ? "Kopyalandı" : "Bağlantıyı paylaş"}</span></button>
  );
}

function ListeDugmesi({ k }: { k: Kadro }) {
  const liste = useListe();
  const [uyari, setUyari] = useState(false);
  const listede = liste.some((x) => x.kod === k.kod);
  const dolu = !listede && liste.length >= TERCIH_SINIRI;
  return (
    <>
      <button type="button" className={`${listede ? "dg-sade" : "dg-ana"} gecis`} aria-pressed={listede} disabled={dolu}
        onClick={(e) => { e.stopPropagation(); setUyari(!listeDegistir({ kod: k.kod, s: k.seviye })); }}>
        {listede ? <><Check size={18} aria-hidden />Listede · çıkar</> : <><Plus size={18} aria-hidden />Tercih listesine ekle</>}
      </button>
      {(dolu || uyari) && <p role="status" className="basis-full text-sm text-altinda">Tercih listeniz dolu: en fazla {TERCIH_SINIRI} kadro seçebilirsiniz. Eklemek için listeden bir kadro çıkarın.</p>}
    </>
  );
}

function Bilgi({ ad, deger, genis }: { ad: string; deger: ReactNode; genis?: boolean }) {
  return <div className={`min-w-0 border-b border-cizgi py-2 ${genis ? "sm:col-span-2" : ""}`}><dt className="etiket">{ad}</dt><dd className="mt-0.5 font-medium">{deger ?? "—"}</dd></div>;
}

function Kutu({ ad, deger, genis }: { ad: string; deger: string; genis?: boolean }) {
  return (
    <div className={`yuzey gecis min-w-0 bg-kart-2 p-3 ${genis ? "col-span-2 lg:col-span-1" : ""}`}>
      <dt className="etiket">{ad}</dt>
      <dd className="mt-1 font-mono text-xl font-semibold text-lacivert sm:text-2xl">{deger}</dd>
    </div>
  );
}

function KodSatiri({ baslik, aciklama, kodlar, k }: { baslik: string; aciklama: string; kodlar: string[]; k: Kadro }) {
  const { sozluk, hata } = useSozluk();
  if (!kodlar.length) return null;
  return (
    <section className="mt-4 first:mt-0">
      <h3 className="flex flex-wrap items-baseline gap-x-2 text-sm font-semibold text-lacivert">{baslik}<span className="text-xs font-normal text-soluk">{aciklama}</span></h3>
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

const ayniYer = (a: Kadro, b: Kadro) => a.kurum === b.kurum && a.unvan === b.unvan && a.il === b.il;

/** Eşleşen kadro tablosu: masaüstünde tablo, dar ekranda kendi kapsayıcısında yatay kaydırılır */
function KadroTablosu({ satirlar, ac, puanli }: { satirlar: Kadro[]; ac: (k: Kadro) => void; puanli: boolean }) {
  return (
    <div className="relative mt-3 max-w-full overflow-x-auto border border-cizgi" tabIndex={0} role="region" aria-label="Eşleşen kadrolar tablosu">
      <table className="w-full min-w-[34rem] text-sm">
        <thead className="bg-kart-2 text-left">
          <tr className="border-b border-cizgi">
            <th scope="col" className="etiket px-3 py-2">Kod</th>
            <th scope="col" className="etiket px-3 py-2">İlçe</th>
            <th scope="col" className="etiket px-3 py-2 text-right">Kadro</th>
            {puanli && <>
              <th scope="col" className="etiket px-3 py-2 text-right">Yerleşen</th>
              <th scope="col" className="etiket px-3 py-2 text-right">En düşük</th>
              <th scope="col" className="etiket px-3 py-2 text-right">En yüksek</th>
            </>}
          </tr>
        </thead>
        <tbody className="divide-y divide-cizgi font-mono">
          {satirlar.map((x) => (
            <tr key={`${x.donem}-${x.kod}`}>
              <td className="px-1 py-0.5">
                <button type="button" className="inline-flex min-h-11 items-center px-2 font-semibold text-lacivert underline decoration-bronz underline-offset-4"
                  onClick={() => ac(x)} aria-label={`${x.kod} kodlu kadroyu aç`}>{x.kod}</button>
              </td>
              <td className="px-3 py-2 font-sans">{x.ilce ?? "—"}</td>
              <td className="px-3 py-2 text-right">{sayi(x.adet)}</td>
              {puanli && <>
                <td className="px-3 py-2 text-right">{sayi(x.yer)}</td>
                <td className="px-3 py-2 text-right">{puan(x.min)}</td>
                <td className="px-3 py-2 text-right">{puan(x.max)}</td>
              </>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const SEKMELER = [
  { id: "genel", ad: "Genel" },
  { id: "nitelik", ad: "Nitelikler" },
  { id: "gecen", ad: "Geçen dönem" },
  { id: "benzer", ad: "Benzerleri" },
] as const;
type Sekme = (typeof SEKMELER)[number]["id"];

/** Kadronun tam ayrıntısı: künye, istatistik kutuları, grafikler ve sekmeler (Genel · Nitelikler · Geçen dönem · Benzerleri) */
export function KadroDetay({ k, aday, tum, ac }: { k: Kadro; aday: number | null; tum: Kadro[]; ac: (k: Kadro) => void }) {
  const kimlik = useId();
  const [secim, setSecim] = useState<{ kod: string; donem: string; sekme: Sekme }>({ kod: k.kod, donem: k.donem, sekme: "genel" });
  const sekme: Sekme = secim.kod === k.kod && secim.donem === k.donem ? secim.sekme : "genel";
  const sekmeRef = useRef<(HTMLButtonElement | null)[]>([]);

  const acik = k.donem === ACIK;
  const { sozluk } = useSozluk();
  const { ogrenim, sart, bilgi } = kodGrubu(k.nitelik, sozluk?.[k.donem]);
  const puanTuru = `KPSS${SEVIYE[k.seviye].puan}`;

  const eslesen = useMemo(() => tum.filter((x) => x.donem === (acik ? SONUC : ACIK) && ayniYer(x, k)), [tum, k, acik]);
  const benzer = useMemo(() => {
    const l = tum.filter((x) => x.donem === k.donem && x.unvan === k.unvan && x.kod !== k.kod && (x.kurum !== k.kurum || x.il !== k.il));
    return l.sort((a, b) => (taban(b) ?? -1) - (taban(a) ?? -1));
  }, [tum, k]);

  const min = acik ? k.ref?.min ?? null : k.min;
  const max = acik ? k.ref?.max ?? null : k.max;
  const yerlesen = acik ? null : k.yer;
  const bos = yerlesen != null ? k.adet - yerlesen : null;
  const refYok = acik && k.ref !== null && k.ref.min === null;

  const sec = (s: Sekme) => setSecim({ kod: k.kod, donem: k.donem, sekme: s });
  const tus = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = SEKMELER.length;
    const j = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (j < 0) return;
    e.preventDefault();
    sec(SEKMELER[j]!.id);
    sekmeRef.current[j]?.focus();
  };
  const sayac = (s: Sekme) => (s === "benzer" ? sayi(benzer.length) : s === "gecen" && eslesen.length ? sayi(eslesen.length) : "");
  // Seçili sekme her zaman görünür alanda: satır taşarsa yalnızca yatayda kaydırılır (pencere dikeyde oynamaz)
  useEffect(() => {
    const t = sekmeRef.current[SEKMELER.findIndex((x) => x.id === sekme)], l = t?.parentElement;
    if (!t || !l || l.scrollWidth <= l.clientWidth) return;
    const sol = t.offsetLeft - l.offsetLeft, sag = sol + t.offsetWidth;
    if (sol < l.scrollLeft) l.scrollLeft = sol - 16;
    else if (sag > l.scrollLeft + l.clientWidth) l.scrollLeft = sag - l.clientWidth + 16;
  }, [sekme]);

  return (
    <article className="min-w-0">
      {/* Künye */}
      <header className="min-w-0">
        <p className="etiket flex flex-wrap gap-x-2">
          <span className="font-mono text-metin">{k.kod}</span><span aria-hidden>·</span><span>{donemAdi(k.donem)}{acik ? " · açık kadro" : ""}</span><span aria-hidden>·</span><span>{puanTuru}</span>
        </p>
        <h2 className="mt-2 text-2xl leading-tight font-bold text-lacivert md:text-3xl">{okunur(k.unvan)}</h2>
        <p className="mt-1 text-base font-medium">{okunur(k.kurum)}</p>
        <p className="mt-0.5 text-sm text-soluk">{yer(k)} · {okunur(k.istihdam)}</p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {acik && <ListeDugmesi k={k} />}
          <KopyalaDugmesi metin={k.kod} ad={`${k.kod} kadro kodunu`} />
          <PaylasDugmesi baslik={`${okunur(k.unvan)} · ${okunur(k.kurum)}`} />
        </div>
      </header>

      {/* İstatistik kutuları */}
      <dl className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {/* Açık dönemde yerleşen/boş kalan henüz yok, eşleşme yoksa en düşük/yüksek de yok: “–” dolu kutular yerine
            yalnızca değeri olanlar gösterilir; neden olmadıkları hemen alttaki notta yazar */}
        {(!acik || k.ref) && <Kutu ad={acik ? `${donemAdi(SONUC)} en düşük` : "En düşük"} deger={refYok ? "Yerleşen yok" : puan(min)} />}
        {(!acik || k.ref) && <Kutu ad={acik ? `${donemAdi(SONUC)} en yüksek` : "En yüksek"} deger={puan(max)} />}
        <Kutu ad={acik ? `${donemAdi(ACIK)} kadro` : "Kadro"} deger={sayi(k.adet)} />
        {!acik && <Kutu ad="Yerleşen" deger={sayi(yerlesen)} />}
        {!acik && <Kutu ad="Boş kalan" deger={sayi(bos)} genis />}
      </dl>
      {acik && <p className="mt-1 text-xs text-soluk">En düşük ve en yüksek: {donemAdi(SONUC)} {!k.ref ? "eşleşen kadro olmadığı için yok" : k.ref.yaklasik ? "aynı kurum, unvan ve ildeki kadrolar (aynı bölüm kodlu karşılık bulunamadığı için yaklaşık)" : `${refKapsami(k.ref)} kadrolar`}. Yerleşen ve boş kalan bu dönem için henüz yok.</p>}
      <div className="mt-2"><DurumIsareti k={k} aday={aday} /></div>

      <p className="mt-3 flex flex-wrap gap-x-5 text-sm">{([["kurum", k.kurum, "Kurumun tüm kadroları ve tabanları"], ["unvan", k.unvan, "Unvanın tüm kadroları ve tabanları"]] as const).map(([t, ad, y]) =>
        <Link key={t} href={`/${t}/${slug(ad)}/`} prefetch={false} className="inline-flex min-h-11 items-center font-medium text-lacivert underline decoration-bronz underline-offset-4">{y}</Link>)}</p>

      {/* Sekmeler */}
      {/* Dar ekranda dört eşit sütun: hepsi sığar, ad iki satıra inebilir; geniş ekranda tek satır */}
      <div role="tablist" aria-label="Kadro ayrıntısı" className="relative mt-6 grid grid-cols-4 border-b border-cizgi sm:flex sm:overflow-x-auto">
        {SEKMELER.map((s, i) => (
          <button key={s.id} ref={(el) => { sekmeRef.current[i] = el; }} type="button" role="tab" id={`${kimlik}-t-${s.id}`}
            aria-selected={sekme === s.id} aria-controls={`${kimlik}-p-${s.id}`} tabIndex={sekme === s.id ? 0 : -1}
            onClick={() => sec(s.id)} onKeyDown={(e) => tus(e, i)}
            className={`gecis -mb-px flex min-h-12 min-w-0 flex-col items-center justify-center border-b-[3px] px-1 py-1 text-center text-[13px] leading-tight font-semibold sm:min-h-11 sm:shrink-0 sm:flex-row sm:gap-1 sm:px-3 sm:text-sm sm:whitespace-nowrap ${sekme === s.id ? "border-lacivert text-lacivert" : "border-transparent text-soluk hover:text-metin"}`}>
            <span>{s.ad}</span>{sayac(s.id) && <span className="font-mono text-xs font-medium tabular-nums">({sayac(s.id)})</span>}
          </button>
        ))}
      </div>

      <div key={sekme} role="tabpanel" id={`${kimlik}-p-${sekme}`} aria-labelledby={`${kimlik}-t-${sekme}`} tabIndex={0} className="cip-giris gecis min-w-0 pt-4">
        {sekme === "genel" && (
          <>
            <dl className="grid grid-cols-1 gap-x-4 sm:grid-cols-2 lg:grid-cols-3">
              <Bilgi ad="Dönem" deger={donemAdi(k.donem)} />
              <Bilgi ad="Puan türü" deger={<span className="font-mono">{puanTuru}</span>} />
              <Bilgi ad="İl / ilçe" deger={yer(k)} />
              <Bilgi ad="İstihdam şekli" deger={okunur(k.istihdam)} />
              <Bilgi ad="Teşkilat" deger={okunur(k.teskilat)} />
              <Bilgi ad="Birim" deger={k.birim ? okunur(k.birim) : "—"} genis />
            </dl>
            <section className="mt-5">
              <h3 className="text-sm font-semibold text-lacivert">{donemAdi(SONUC)} puan aralığı{acik ? ` · ${refKapsami(k.ref ?? null)} kadrolar${k.ref?.yaklasik ? " (yaklaşık)" : ""}` : ""}</h3>
              {min !== null && max !== null
                ? <div className="mt-2"><AralikCubugu min={min} max={max} aday={aday} /></div>
                : <p className="mt-1 text-sm text-soluk">{acik && !k.ref ? "Geçen dönem aynı kurum, unvan ve ilde eşleşen kadro yoktu." : "Bu kadroya yerleşen olmadığı için puan oluşmadı."}</p>}
            </section>
            <SeyirTablosu k={k} />
            {!acik && k.yer !== null && (
              <section className="mt-5">
                <h3 className="text-sm font-semibold text-lacivert">Doluluk</h3>
                <div className="mt-2"><DolulukSeridi kadro={k.adet} yerlesen={k.yer} /></div>
              </section>
            )}
            <p className="mt-5 text-sm text-soluk">
              {acik
                ? `Puanlar ${donemAdi(SONUC)} sonuçlarından, ${refKapsami(k.ref ?? null)} kadrolardan gelir. Kontenjan, nitelik ve aday sayısı değiştiği için geçen dönem puanı garanti değildir.`
                : `Bu değerler ${donemAdi(SONUC)} yerleştirme sonuçlarıdır; sonraki dönemler için garanti değildir.`}
              {" "}Kesin koşullar için {donemAdi(k.donem)} tercih kılavuzunu okuyun.
            </p>
          </>
        )}

        {sekme === "nitelik" && (
          <>
            {!k.nitelik.length && <p className="text-sm text-soluk">Bu kadroda nitelik kodu yok.</p>}
            <KodSatiri k={k} kodlar={ogrenim} baslik="Öğrenim şartı" aciklama="Birini karşılamanız yeterlidir (VEYA)." />
            <KodSatiri k={k} kodlar={sart} baslik="Diğer şartlar" aciklama="Hepsi birlikte aranır (VE). Eşdeğer kabul edilen belgeler (ör. B sınıfı şartında BE, C veya D sınıfı sürücü belgesi) kılavuzun Diğer Hususlar bölümündedir." />
            <KodSatiri k={k} kodlar={bilgi} baslik="Bilgi notu" aciklama="Şart değildir; kadro hakkında bilgi verir." />
            <p className="mt-3 text-xs text-soluk">Koda dokunarak resmî açıklamayı açabilir, filtreye ekleyebilirsiniz.</p>
          </>
        )}

        {sekme === "gecen" && (
          acik
            ? eslesen.length
              ? <>
                  <h3 className="text-sm font-semibold text-lacivert">{donemAdi(SONUC)} · aynı kurum, unvan ve il ({sayi(eslesen.length)} kadro)</h3>
                  {k.ref && k.ref.min !== null && <div className="mt-3"><AralikCubugu min={k.ref.min} max={k.ref.max} aday={aday} /></div>}
                  <KadroTablosu satirlar={eslesen} ac={ac} puanli />
                </>
              : <p className="text-sm">{donemAdi(SONUC)} döneminde aynı kurum, unvan ve ilde eşleşen kadro yoktu.</p>
            : eslesen.length
              ? <>
                  <h3 className="text-sm font-semibold text-lacivert">Bu dönem açılan · {donemAdi(ACIK)} ({sayi(eslesen.length)} kadro)</h3>
                  <KadroTablosu satirlar={eslesen} ac={ac} puanli={false} />
                </>
              : <p className="text-sm">{donemAdi(ACIK)} döneminde aynı kurum, unvan ve ilde kadro açılmadı.</p>
        )}

        {sekme === "benzer" && (
          benzer.length
            ? <>
                <h3 className="text-sm font-semibold text-lacivert">Aynı unvan, başka kurum veya il · {acik ? `${donemAdi(SONUC)} tabanına` : "en düşük puana"} göre</h3>
                {benzer.length > 20 && <p className="mt-1 text-xs text-soluk">İlk 20 kadro gösteriliyor.</p>}
                <ul className="mt-2 divide-y divide-cizgi border-y border-cizgi">
                  {benzer.slice(0, 20).map((x) => (
                    <li key={`${x.donem}-${x.kod}`}>
                      <button type="button" onClick={() => ac(x)}
                        className="gecis grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 px-1 py-2 text-left hover:bg-kart-2">
                        <span className="min-w-0">
                          <span className="block font-medium">{okunur(x.kurum)}</span>
                          <span className="block text-xs text-soluk">{yer(x)} · <span className="font-mono">{x.kod}</span></span>
                        </span>
                        <span className="text-right font-mono text-sm font-semibold">{puan(taban(x))}</span>
                        <span className="col-span-2 empty:hidden"><DurumIsareti k={x} aday={aday} /></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            : <p className="text-sm">Bu dönemde aynı unvanla başka kurum veya ilde kadro yok.</p>
        )}
      </div>
    </article>
  );
}
