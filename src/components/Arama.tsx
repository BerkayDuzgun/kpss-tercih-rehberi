"use client";
import { FileSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { TERCIH_SINIRI, kodDegistir, puanYaz, useKodlar, useListe, usePuanlar, useSeviye, yaz } from "@/lib/store";
import { ACIK, SEVIYE, SEVIYELER, SONUC, donemAdi, kadrolar, puan, puanOku, sade, sayi, taban, type Donem, type Kadro, type Seviye } from "@/lib/veri";
import { AdSlot } from "./AdSlot";
import { KadroAyrinti } from "./KadroAyrinti";
import { KadroSatiri, SUTUNLAR } from "./KadroSatiri";
import { NitelikSorgu } from "./NitelikSorgu";
import { Pencere } from "./Pencere";

interface Filtre { q: string; il: string[]; kurum: string[]; unvan: string[]; istihdam: string[]; genel: boolean; uygun: boolean }
const BOS: Filtre = { q: "", il: [], kurum: [], unvan: [], istihdam: [], genel: true, uygun: true };
const SAYFA = 30;
type Sirala = "puan" | "kadro" | "kurum" | "il";
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const tr = (a: string, b: string) => a.localeCompare(b, "tr");

interface Kural { id: string; ad: string; test: (k: Kadro) => boolean; kaldir: () => void }

function Coklu({ ad, hepsi, secili, sec }: { ad: string; hepsi: string[]; secili: string[]; sec: (x: string) => void }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold">{ad}
        <select className="alan mt-1 font-normal" value="" onChange={(e) => e.target.value && sec(e.target.value)}>
          <option value="">{secili.length ? "Başka seçenek ekleyin" : "Tümü"}</option>
          {hepsi.filter((x) => !secili.includes(x)).map((x) => <option key={x}>{x}</option>)}
        </select></label>
      {secili.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{secili.map((x) => (
        <button key={x} className="cip" aria-pressed="true" onClick={() => sec(x)} aria-label={`${x} seçimini kaldır`}>{x}<X size={15} aria-hidden /></button>))}</div>}
    </div>
  );
}

function FiltreFormu({ f, guncelle, veri, seviye, kodlar, sorgula }: {
  f: Filtre; guncelle: (d: Partial<Filtre>) => void; veri: Kadro[]; seviye: Seviye; kodlar: string[]; sorgula: () => void;
}) {
  const s = useMemo(() => {
    const tekil = (al: (k: Kadro) => string) => [...new Set(veri.map(al))].sort(tr);
    return { il: tekil((k) => k.il), kurum: tekil((k) => k.kurum), unvan: tekil((k) => k.unvan), istihdam: tekil((k) => k.istihdam) };
  }, [veri]);
  return (
    <div>
      <fieldset className="mb-5"><legend className="mb-1 text-sm font-semibold">Nitelik kodları</legend>
        {kodlar.length > 0 && <p className="mb-2 text-xs text-soluk">Seçtiğiniz kodlardan en az birini içeren kadrolar gösterilir.</p>}
        {kodlar.length > 0 && <div className="mb-2 flex flex-wrap gap-1.5">{kodlar.map((k) => (
          <button key={k} className="kod gap-1" data-secili="true" onClick={() => kodDegistir(k)} aria-label={`${k} kodunu filtreden çıkar`}>{k}<X size={14} aria-hidden /></button>))}</div>}
        <button className="dg-sade w-full" onClick={sorgula}><FileSearch size={18} />Nitelik kodu sorgula</button>
        {kodlar.length > 0 && <label className="mt-2 flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" className="size-5 shrink-0 accent-lacivert" checked={f.genel} onChange={(e) => guncelle({ genel: e.target.checked })} />
          <span>Her {SEVIYE[seviye].ad.toLocaleLowerCase("tr")} mezununa açık kadroları ({SEVIYE[seviye].genel}) da göster
            <span className="block text-xs text-soluk">Bölüm şartı aramayan, “{SEVIYE[seviye].genel}” kodlu kadrolar</span></span></label>}
      </fieldset>
      <Coklu ad="İl" hepsi={s.il} secili={f.il} sec={(x) => guncelle({ il: cevir(f.il, x) })} />
      <Coklu ad="Kurum" hepsi={s.kurum} secili={f.kurum} sec={(x) => guncelle({ kurum: cevir(f.kurum, x) })} />
      <Coklu ad="Unvan" hepsi={s.unvan} secili={f.unvan} sec={(x) => guncelle({ unvan: cevir(f.unvan, x) })} />
      <fieldset><legend className="mb-1 text-sm font-semibold">İstihdam şekli</legend>
        <div className="flex flex-wrap gap-1.5">{s.istihdam.map((x) => (
          <button key={x} className="cip" aria-pressed={f.istihdam.includes(x)} onClick={() => guncelle({ istihdam: cevir(f.istihdam, x) })}>{x}</button>))}</div>
      </fieldset>
    </div>
  );
}

export function Arama() {
  const seviye = useSeviye(), puanlar = usePuanlar(), kodlar = useKodlar(), liste = useListe();
  const aday = puanlar[seviye] ?? null;
  const [gelen, setGelen] = useState<{ s: Seviye; veri: Kadro[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [donem, setDonem] = useState<Donem>(ACIK);
  const [f, setF] = useState<Filtre>(BOS);
  const [yazilan, setYazilan] = useState<{ s: Seviye; v: string } | null>(null);
  const [sirala, setSirala] = useState<Sirala>("puan");
  const [adet, setAdet] = useState(SAYFA);
  const [cekmece, setCekmece] = useState(false);
  const [sorgu, setSorgu] = useState(false);
  const [acik, setAcik] = useState<Kadro | null>(null);

  useEffect(() => {
    let canli = true;
    kadrolar(seviye).then((veri) => { if (canli) { setGelen({ s: seviye, veri }); setHata(false); } }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [seviye, deneme]);
  useEffect(() => {
    const ac = () => setCekmece(true);
    if (new URLSearchParams(location.search).has("filtre")) { ac(); history.replaceState(null, "", location.pathname); }
    window.addEventListener("kpss:filtre", ac);
    return () => window.removeEventListener("kpss:filtre", ac);
  }, []);

  const tum = gelen?.s === seviye ? gelen.veri : null;
  const veri = useMemo(() => tum?.filter((k) => k.donem === donem) ?? null, [tum, donem]);
  const guncelle = (d: Partial<Filtre>) => { setF((x) => ({ ...x, ...d })); setAdet(SAYFA); };
  const seviyeSec = (s: Seviye) => { yaz("seviye", s); guncelle({ kurum: [], unvan: [], istihdam: [] }); };
  const fd = useDeferredValue(f);

  const aktif = useMemo<Kural[]>(() => {
    const k: Kural[] = [];
    const w = sade(fd.q).split(" ").filter(Boolean);
    if (w.length) k.push({ id: "q", ad: `“${fd.q.trim()}” aramasını`, test: (x) => w.every((y) => x.ara.includes(y)), kaldir: () => guncelle({ q: "" }) });
    if (kodlar.length) {
      const genel = fd.genel ? SEVIYE[seviye].genel : null;
      k.push({ id: "kod", ad: "Nitelik kodlarını", test: (x) => x.nitelik.some((n) => kodlar.includes(n) || n === genel), kaldir: () => yaz("kodlar", []) });
    }
    if (fd.il.length) k.push({ id: "il", ad: "İl seçimini", test: (x) => fd.il.includes(x.il), kaldir: () => guncelle({ il: [] }) });
    if (fd.kurum.length) k.push({ id: "kurum", ad: "Kurum seçimini", test: (x) => fd.kurum.includes(x.kurum), kaldir: () => guncelle({ kurum: [] }) });
    if (fd.unvan.length) k.push({ id: "unvan", ad: "Unvan seçimini", test: (x) => fd.unvan.includes(x.unvan), kaldir: () => guncelle({ unvan: [] }) });
    if (fd.istihdam.length) k.push({ id: "istihdam", ad: "İstihdam şeklini", test: (x) => fd.istihdam.includes(x.istihdam), kaldir: () => guncelle({ istihdam: [] }) });
    if (fd.uygun && aday !== null) k.push({ id: "uygun", ad: "“Puanıma uygun” süzgecini", test: (x) => { const t = taban(x); return t !== null && t <= aday; }, kaldir: () => guncelle({ uygun: false }) });
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fd, kodlar, aday, seviye]);

  const sonuc = useMemo(() => {
    const l = (veri ?? []).filter((x) => aktif.every((k) => k.test(x)));
    if (sirala === "puan") l.sort((a, b) => (taban(b) ?? -1) - (taban(a) ?? -1));
    else if (sirala === "kadro") l.sort((a, b) => b.adet - a.adet);
    else if (sirala === "kurum") l.sort((a, b) => tr(a.kurum, b.kurum) || tr(a.unvan, b.unvan));
    else l.sort((a, b) => tr(a.il, b.il) || tr(a.kurum, b.kurum));
    return l;
  }, [veri, aktif, sirala]);
  /** Seçili olup bu düzeyin hiçbir kadrosunda geçmeyen kodlar (ör. düzey değiştirilince lisans kodu) */
  const yersiz = useMemo(() => {
    if (!tum || !kodlar.length) return [];
    const var_ = new Set(tum.flatMap((k) => k.nitelik));
    return kodlar.filter((k) => !var_.has(k));
  }, [tum, kodlar]);
  const sayac = aktif.filter((k) => k.id !== "q").length;
  useEffect(() => { window.dispatchEvent(new CustomEvent("kpss:filtre-sayisi", { detail: sayac })); }, [sayac]);
  const oneri = useMemo(() => (veri && !sonuc.length
    ? aktif.map((k) => ({ k, n: veri.filter((x) => aktif.every((y) => y === k || y.test(x))).length })).filter((o) => o.n > 0).sort((a, b) => b.n - a.n)
    : []), [veri, sonuc, aktif]);
  const temizle = () => { setF({ ...BOS, uygun: false }); yaz("kodlar", []); setAdet(SAYFA); };
  const toplamKadro = sonuc.reduce((t, k) => t + k.adet, 0);
  const uygunAcik = aktif.some((k) => k.id === "uygun");
  const puanMetni = yazilan?.s === seviye ? yazilan.v : aday !== null ? String(aday).replace(".", ",") : "";
  const formu = <FiltreFormu f={f} guncelle={guncelle} veri={veri ?? []} seviye={seviye} kodlar={kodlar} sorgula={() => setSorgu(true)} />;

  return (
    <>
      <section className="border-b border-cizgi bg-kart">
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-3 md:pt-8 md:pb-4">
          <h1 className="text-lg font-bold text-lacivert md:text-3xl">KPSS kadro ve nitelik kodu sorgulama</h1>
          <p className="mt-1 hidden text-sm text-soluk md:block">ÖSYM tercih kılavuzu tabloları · {donemAdi(ACIK)} açık kadrolar ve {donemAdi(SONUC)} yerleştirme puanları</p>
          <p className="mt-1 text-xs text-soluk">Bağımsız bir bilgi aracıdır, ÖSYM&apos;nin resmî sitesi değildir. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır.</p>
          <div role="group" aria-label="Öğrenim düzeyi" className="mt-3 grid max-w-2xl grid-cols-3 md:mt-4 rounded-md border border-lacivert">
            {SEVIYELER.map((s) => (
              <button key={s} aria-pressed={seviye === s} onClick={() => seviyeSec(s)}
                className={`min-h-12 border-l border-lacivert px-1 text-sm font-semibold first:border-l-0 sm:text-base ${seviye === s ? "bg-lacivert text-white" : "text-lacivert hover:bg-lacivert-acik"}`}>
                {SEVIYE[s].ad} <span className={`font-mono text-xs sm:text-sm ${seviye === s ? "text-white/75" : "text-soluk"}`}>({SEVIYE[s].puan})</span></button>))}
          </div>
          <div className="mt-3 flex max-w-4xl flex-wrap gap-2 md:grid md:grid-cols-[13rem_1fr_auto] md:gap-3">
            <label className="block w-[7.5rem] shrink-0 text-sm font-semibold md:w-auto">{SEVIYE[seviye].puan} puanınız
              <input className="alan mt-1 min-h-12 border-2 border-lacivert px-2 font-mono text-lg font-semibold md:text-xl" inputMode="decimal" autoComplete="off" placeholder="ör. 84,65"
                value={puanMetni} aria-describedby="puan-not"
                onChange={(e) => { const v = e.target.value.replace(/[^\d.,]/g, "").slice(0, 9); setYazilan({ s: seviye, v }); puanYaz(seviye, puanOku(v)); guncelle({ uygun: true }); }} />
            </label>
            <label className="block min-w-[min(10rem,100%)] flex-1 text-sm font-semibold"><span className="md:hidden">Kurum, unvan, il</span><span className="hidden md:inline">Kurum, unvan, il veya kod</span>
              <span className="relative mt-1 block"><Search size={18} className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
                <input className="alan min-h-12 pl-9" type="search" placeholder="ticaret ankara" value={f.q} onChange={(e) => guncelle({ q: e.target.value })} /></span>
            </label>
            <button className="dg-sade basis-full self-end md:min-h-12" onClick={() => setSorgu(true)}><FileSearch size={18} />Nitelik kodu sorgula</button>
          </div>
          <p id="puan-not" className={`mt-1 text-xs ${puanMetni && aday === null ? "text-kehribar" : "hidden text-soluk md:block"}`}>{puanMetni && aday === null ? "Puanı 50 ile 100 arasında yazın (ör. 84,65)." : "Puanınız yalnızca bu cihazda saklanır."}</p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-4 md:grid md:grid-cols-[16rem_1fr] md:gap-6 md:py-6">
        <aside className="hidden md:block">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold text-lacivert">Filtreler</h2><button className="dg px-2 text-lacivert" onClick={temizle}>Temizle</button></div>
          {formu}
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0">
          <div role="group" aria-label="Dönem" className="mb-3 flex gap-0 border-b border-cizgi-koyu">
            {([[ACIK, "Açık kadrolar"], [SONUC, "Yerleştirme sonuçları"]] as const).map(([d, ad]) => (
              <button key={d} aria-pressed={donem === d} onClick={() => { setDonem(d); setAdet(SAYFA); }}
                className={`-mb-px min-h-11 border-b-2 px-3 text-sm font-semibold ${donem === d ? "border-lacivert text-lacivert" : "border-transparent text-soluk"}`}>
                {ad} <span className="font-mono text-xs">{d.replace("-", "/")}</span></button>))}
          </div>
          {kodlar.length > 0 && <div className="mb-3 flex flex-wrap items-center gap-1.5 md:hidden">
            <span className="text-sm text-soluk">Seçtiğiniz kodlardan en az birini içeren kadrolar:</span>
            {kodlar.map((k) => <button key={k} className="kod gap-1" data-secili="true" onClick={() => kodDegistir(k)} aria-label={`${k} kodunu filtreden çıkar`}>{k}<X size={14} aria-hidden /></button>)}</div>}
          {yersiz.length > 0 && <p role="status" className="mb-3 border-l-4 border-kehribar bg-kehribar-zemin p-3 text-sm">
            Seçili <span className="font-mono">{yersiz.join(", ")}</span> {yersiz.length > 1 ? "kodları" : "kodu"} {SEVIYE[seviye].ad.toLocaleLowerCase("tr")} kadrolarında geçmiyor; sonuçları daraltabilir.{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => yaz("kodlar", kodlar.filter((k) => !yersiz.includes(k)))}>Bu {yersiz.length > 1 ? "kodları" : "kodu"} kaldır</button></p>}
          {aday !== null && uygunAcik && <p className="mb-3 border-l-4 border-zumrut bg-zumrut-zemin p-3 text-sm">
            {donem === ACIK
              ? <>{donemAdi(SONUC)}&apos;de aynı kurum, unvan ve ildeki yerleşenlerin en düşük puanı <b>{puan(aday)}</b> ve altında kalan açık kadrolar. Önceki dönemde karşılığı veya yerleşeni olmayan kadrolar bu listede görünmez.</>
              : <>{donemAdi(SONUC)}&apos;de en düşük puanı <b>{puan(aday)}</b> ve altında kalan kadrolar.</>}{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ uygun: false })}>Tümünü göster</button></p>}
          {aday !== null && !uygunAcik && <button className="cip mb-3" onClick={() => guncelle({ uygun: true })}>Yalnızca puanıma uygun olanlar</button>}
          <div className="mb-2 flex items-center justify-between gap-3">
            <p aria-live="polite" className="text-sm">{veri ? <><b className="text-base">{sayi(sonuc.length)}</b> satır · {sayi(toplamKadro)} kadro</> : hata ? "" : "Yükleniyor…"}</p>
            <select aria-label="Sıralama ölçütü" className="min-h-11 max-w-[55%] rounded-md border border-cizgi-koyu bg-kart px-2 text-sm" value={sirala} onChange={(e) => setSirala(e.target.value as Sirala)}>
              <option value="puan">Taban puan (yüksekten düşüğe)</option><option value="kadro">Kadro sayısına göre</option><option value="kurum">Kuruma göre</option><option value="il">İle göre</option>
            </select>
          </div>
          {hata && !veri && <div role="alert" className="border border-cizgi bg-kart p-5"><p className="mb-3">Kadro verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p>
            <button className="dg-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden deneyin</button></div>}
          <div className={`hidden border border-b-0 border-cizgi bg-lacivert-acik px-3 py-2 text-xs font-semibold text-lacivert ${SUTUNLAR}`} aria-hidden>
            <span>Kadro kodu</span><span>Kurum / unvan</span><span>Yer / istihdam</span><span>{donem === ACIK ? `${SONUC.replace("-", "/")} en düşük` : "En düşük / yüksek"}</span><span>Kadro</span><span>Nitelik kodları</span><span />
          </div>
          <ul className="grid gap-2 md:gap-0 md:border-x md:border-cizgi">
            {!veri && !hata && Array.from({ length: 6 }, (_, i) => <li key={i} className="h-44 motion-safe:animate-pulse rounded-md border border-cizgi bg-kart md:h-16 md:rounded-none" />)}
            {sonuc.slice(0, adet).map((k) => (
              <KadroSatiri key={k.donem + k.kod} k={k} aday={aday} ac={() => setAcik(k)} listede={liste.some((x) => x.kod === k.kod)} listeDolu={liste.length >= TERCIH_SINIRI} />))}
          </ul>
          {veri && !sonuc.length && <div className="border border-cizgi bg-kart p-5">
            <h2 className="font-semibold text-lacivert">Bu filtrelerle eşleşen kadro yok</h2>
            <p className="my-2 text-sm text-soluk">Sonucu daraltan filtrelerden birini kaldırabilirsiniz:</p>
            <div className="flex flex-wrap gap-2">
              {oneri.map(({ k, n }) => <button key={k.id} className="dg-sade" onClick={k.kaldir}>{k.ad} kaldır ({sayi(n)} sonuç)</button>)}
              <button className="dg-ana" onClick={temizle}>Tüm filtreleri sıfırla</button>
            </div></div>}
          {sonuc.length > adet && <button className="dg-sade mt-3 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla yükle ({sayi(sonuc.length - adet)} kaldı)</button>}
          {veri && donem === ACIK && <p className="mt-3 text-sm text-soluk">{donemAdi(ACIK)} puanları tercih süresi bittikten sonra açıklanır. Gösterilen puanlar {donemAdi(SONUC)} sonuçlarıdır ve garanti değildir.</p>}
          <AdSlot />
        </section>
      </div>

      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="dg-sade" onClick={temizle}>Temizle</button>
        <button className="dg-ana flex-1" onClick={() => setCekmece(false)}><SlidersHorizontal size={18} />{sayi(sonuc.length)} Sonucu Göster</button></>}>
        {formu}</Pencere>}
      {sorgu && <Pencere baslik="Nitelik kodu sorgulama" kapat={() => setSorgu(false)} alt={
        <button className="dg-ana flex-1" onClick={() => setSorgu(false)}>{kodlar.length ? `${kodlar.length} kodla ${sayi(sonuc.length)} sonucu göster` : "Kapat"}</button>}>
        <NitelikSorgu seviye={seviye} /></Pencere>}
      {acik && <KadroAyrinti k={acik} aday={aday} kapat={() => setAcik(null)} />}
    </>
  );
}
