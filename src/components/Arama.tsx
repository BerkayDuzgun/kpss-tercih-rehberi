"use client";
import { FileSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { TERCIH_SINIRI, depodanOku, puanYaz, useListe, yaz } from "@/lib/store";
import { liste, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import {
  ACIK, SEVIYE, SEVIYELER, SONUC, donemAdi, kadrolar, puan, puanOku, sade, sayi, taban, ydsKodlari,
  type Donem, type Kadro, type Seviye,
} from "@/lib/veri";
import { AdSlot } from "./AdSlot";
import { KadroSatiri, SUTUNLAR } from "./KadroSatiri";
import { KodSecimi } from "./KodSecimi";
import { useSozluk } from "./Kodlar";
import { NitelikSorgu } from "./NitelikSorgu";
import { Pencere } from "./Pencere";

type Sirala = "puan" | "kadro" | "kurum" | "il";
const SIRALAR: [Sirala, string][] = [["puan", "Taban puan (yüksekten düşüğe)"], ["kadro", "Kadro sayısına göre"], ["kurum", "Kuruma göre"], ["il", "İle göre"]];

/** Ekranın tamamı adres çubuğunda: /?d=onlisans&kod=3319&il=ANKARA&yds=0 */
interface Durum {
  d: Seviye; puan: string; q: string; il: string[]; kurum: string[]; unvan: string[]; ist: string[]; kod: string[];
  donem: Donem; sira: Sirala; genel: boolean; uygun: boolean; yalniz: boolean; yds: boolean;
}
const VARSAYILAN: Durum = {
  d: "lisans", puan: "", q: "", il: [], kurum: [], unvan: [], ist: [], kod: [],
  donem: ACIK, sira: "puan", genel: true, uygun: true, yalniz: false, yds: false,
};
const seviyeMi = (x: unknown): x is Seviye => (SEVIYELER as readonly unknown[]).includes(x);
const kayitliPuan = (s: Seviye) => {
  const p = depodanOku<Partial<Record<Seviye, number>>>("puan", {})[s];
  return p == null ? "" : String(p).replace(".", ",");
};
const KODLAYICI: UrlKodlayici<Durum> = {
  yaz: (d) => ({
    d: d.d, puan: puanOku(d.puan) === null ? undefined : String(puanOku(d.puan)), q: d.q.trim() || undefined,
    il: d.il, kurum: d.kurum, unvan: d.unvan, ist: d.ist, kod: d.kod,
    donem: d.donem === SONUC ? "sonuc" : undefined, sira: d.sira === "puan" ? undefined : d.sira,
    genel: d.genel ? undefined : "0", uygun: d.uygun ? undefined : "0", yalniz: d.yalniz ? "1" : undefined, yds: d.yds ? "gizle" : undefined,
  }),
  oku: (p, v) => {
    const s = p.get("d"), d = seviyeMi(s) ? s : depodanOku<Seviye>("seviye", v.d);
    const sira = p.get("sira");
    const pu = p.get("puan");
    return {
      d, puan: pu !== null && puanOku(pu) !== null ? pu.replace(".", ",") : kayitliPuan(d), q: p.get("q") ?? "",
      il: liste(p, "il"), kurum: liste(p, "kurum"), unvan: liste(p, "unvan"), ist: liste(p, "ist"),
      kod: liste(p, "kod").filter((k) => /^\d{4}$/.test(k)),
      donem: p.get("donem") === "sonuc" ? SONUC : ACIK, sira: SIRALAR.some(([x]) => x === sira) ? (sira as Sirala) : "puan",
      genel: p.get("genel") !== "0", uygun: p.get("uygun") !== "0", yalniz: p.get("yalniz") === "1", yds: p.get("yds") === "gizle",
    };
  },
};
const SAYFA = 30;
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const tr = (a: string, b: string) => a.localeCompare(b, "tr");

interface Kural { id: string; ad: string; test: (k: Kadro) => boolean; kaldir: () => void }
interface Cip { ad: string; kaldir: () => void }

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

function FiltreFormu({ d, guncelle, veri, sorgula }: { d: Durum; guncelle: (x: Partial<Durum>) => void; veri: Kadro[]; sorgula: () => void }) {
  const s = useMemo(() => {
    const tekil = (al: (k: Kadro) => string) => [...new Set(veri.map(al))].sort(tr);
    return { il: tekil((k) => k.il), kurum: tekil((k) => k.kurum), unvan: tekil((k) => k.unvan), ist: tekil((k) => k.istihdam) };
  }, [veri]);
  const sv = SEVIYE[d.d];
  return (
    <div>
      <fieldset className="mb-5"><legend className="mb-1 text-sm font-semibold">Nitelik kodları</legend>
        {d.kod.length > 0 && <>
          <p className="mb-2 text-xs text-soluk">Seçtiğiniz kodlardan en az birini içeren kadrolar gösterilir.</p>
          <div className="mb-2 flex flex-wrap gap-1.5">{d.kod.map((k) => (
            <button key={k} className="kod gap-1" data-secili="true" onClick={() => guncelle({ kod: cevir(d.kod, k) })} aria-label={`${k} kodunu filtreden çıkar`}>{k}<X size={14} aria-hidden /></button>))}</div></>}
        <button className="dg-sade w-full" onClick={sorgula}><FileSearch size={18} aria-hidden />Nitelik kodu sorgula</button>
        {d.kod.length > 0 && <label className="mt-2 flex min-h-11 items-start gap-2 py-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--bronz)]" checked={d.genel} onChange={(e) => guncelle({ genel: e.target.checked })} />
          <span>Her {sv.ad.toLocaleLowerCase("tr")} mezununa açık kadroları ({sv.genel}) da göster
            <span className="block text-xs text-soluk">Bölüm şartı aramayan, “{sv.genel}” kodlu kadrolar</span></span></label>}
      </fieldset>
      <Coklu ad="İl" hepsi={s.il} secili={d.il} sec={(x) => guncelle({ il: cevir(d.il, x) })} />
      <Coklu ad="Kurum" hepsi={s.kurum} secili={d.kurum} sec={(x) => guncelle({ kurum: cevir(d.kurum, x) })} />
      <Coklu ad="Unvan" hepsi={s.unvan} secili={d.unvan} sec={(x) => guncelle({ unvan: cevir(d.unvan, x) })} />
      <fieldset><legend className="mb-1 text-sm font-semibold">İstihdam şekli</legend>
        <div className="flex flex-wrap gap-1.5">{s.ist.map((x) => (
          <button key={x} className="cip" aria-pressed={d.ist.includes(x)} onClick={() => guncelle({ ist: cevir(d.ist, x) })}>{x}</button>))}</div>
      </fieldset>
    </div>
  );
}

export function Arama() {
  const liste_ = useListe(), { sozluk } = useSozluk();
  const [d, setD] = useUrlDurum<Durum>(VARSAYILAN, KODLAYICI);
  const seviye = d.d, sv = SEVIYE[seviye];
  const aday = puanOku(d.puan);
  const [gelen, setGelen] = useState<{ s: Seviye; veri: Kadro[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [adet, setAdet] = useState(SAYFA);
  const [cekmece, setCekmece] = useState(false);
  const [sorgu, setSorgu] = useState(false);
  const [acik, setAcik] = useState<string | null>(null);
  const aramaRef = useRef<HTMLInputElement>(null);
  useAramaKisayolu(aramaRef);

  useEffect(() => {
    let canli = true;
    kadrolar(seviye).then((veri) => { if (canli) { setGelen({ s: seviye, veri }); setHata(false); } }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [seviye, deneme]);
  useEffect(() => {
    const ac = () => setCekmece(true);
    if (new URLSearchParams(location.search).has("filtre")) ac();
    window.addEventListener("kpss:filtre", ac);
    return () => window.removeEventListener("kpss:filtre", ac);
  }, []);

  const guncelle = (x: Partial<Durum>) => { setD((o) => ({ ...o, ...x })); setAdet(SAYFA); };
  const seviyeSec = (s: Seviye) => { yaz("seviye", s); setAcik(null); guncelle({ d: s, kurum: [], unvan: [], ist: [], puan: kayitliPuan(s) }); };
  const puanDegis = (v: string) => { guncelle({ puan: v, uygun: true }); puanYaz(seviye, puanOku(v)); };
  const kodSecimi = useMemo(() => ({ secili: d.kod, degistir: (k: string) => { setD((o) => ({ ...o, kod: cevir(o.kod, k) })); setAdet(SAYFA); } }), [d.kod, setD]);

  const tum = gelen?.s === seviye ? gelen.veri : null;
  const veri = useMemo(() => tum?.filter((k) => k.donem === d.donem) ?? null, [tum, d.donem]);
  const fd = useDeferredValue(d);
  const yds = useMemo(() => (sozluk ? ydsKodlari(sozluk, fd.donem) : null), [sozluk, fd.donem]);

  const aktif = useMemo<Kural[]>(() => {
    const k: Kural[] = [];
    const w = sade(fd.q).split(" ").filter(Boolean);
    if (w.length) k.push({ id: "q", ad: `“${fd.q.trim()}” aramasını`, test: (x) => w.every((y) => x.ara.includes(y)), kaldir: () => guncelle({ q: "" }) });
    if (fd.kod.length) {
      const genel = fd.genel ? sv.genel : null;
      k.push({ id: "kod", ad: "Nitelik kodlarını", test: (x) => x.nitelik.some((n) => fd.kod.includes(n) || n === genel), kaldir: () => guncelle({ kod: [] }) });
    }
    if (fd.yalniz) k.push({ id: "yalniz", ad: `“Yalnızca ${sv.genel}” süzgecini`, test: (x) => x.nitelik.includes(sv.genel), kaldir: () => guncelle({ yalniz: false }) });
    if (fd.yds && yds) k.push({ id: "yds", ad: "“YDS şartı olanları gizle” süzgecini", test: (x) => !x.nitelik.some((n) => yds.has(n)), kaldir: () => guncelle({ yds: false }) });
    if (fd.il.length) k.push({ id: "il", ad: "İl seçimini", test: (x) => fd.il.includes(x.il), kaldir: () => guncelle({ il: [] }) });
    if (fd.kurum.length) k.push({ id: "kurum", ad: "Kurum seçimini", test: (x) => fd.kurum.includes(x.kurum), kaldir: () => guncelle({ kurum: [] }) });
    if (fd.unvan.length) k.push({ id: "unvan", ad: "Unvan seçimini", test: (x) => fd.unvan.includes(x.unvan), kaldir: () => guncelle({ unvan: [] }) });
    if (fd.ist.length) k.push({ id: "ist", ad: "İstihdam şeklini", test: (x) => fd.ist.includes(x.istihdam), kaldir: () => guncelle({ ist: [] }) });
    const a = puanOku(fd.puan);
    if (fd.uygun && a !== null) k.push({ id: "uygun", ad: "“Puanıma uygun” süzgecini", test: (x) => { const t = taban(x); return t !== null && t <= a; }, kaldir: () => guncelle({ uygun: false }) });
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fd, yds, sv]);

  const sonuc = useMemo(() => {
    const l = (veri ?? []).filter((x) => aktif.every((k) => k.test(x)));
    if (fd.sira === "puan") l.sort((a, b) => (taban(b) ?? -1) - (taban(a) ?? -1));
    else if (fd.sira === "kadro") l.sort((a, b) => b.adet - a.adet);
    else if (fd.sira === "kurum") l.sort((a, b) => tr(a.kurum, b.kurum) || tr(a.unvan, b.unvan));
    else l.sort((a, b) => tr(a.il, b.il) || tr(a.kurum, b.kurum));
    return l;
  }, [veri, aktif, fd.sira]);

  /** Etkin filtre çipleri: her biri tek dokunuşla kaldırılır */
  const cipler = useMemo<Cip[]>(() => {
    const c: Cip[] = [];
    for (const k of d.kod) c.push({ ad: `Kod ${k}`, kaldir: () => guncelle({ kod: d.kod.filter((x) => x !== k) }) });
    if (d.yalniz) c.push({ ad: `Yalnızca ${sv.genel}`, kaldir: () => guncelle({ yalniz: false }) });
    if (d.yds) c.push({ ad: "YDS şartlı gizli", kaldir: () => guncelle({ yds: false }) });
    for (const [alan, ad] of [["il", "İl"], ["kurum", "Kurum"], ["unvan", "Unvan"], ["ist", "İstihdam"]] as const)
      for (const x of d[alan]) c.push({ ad: `${ad}: ${x}`, kaldir: () => guncelle({ [alan]: d[alan].filter((y) => y !== x) }) });
    if (d.uygun && aday !== null) c.push({ ad: `Puanıma uygun (${puan(aday)})`, kaldir: () => guncelle({ uygun: false }) });
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d, aday, sv]);
  useEffect(() => { window.dispatchEvent(new CustomEvent("kpss:filtre-sayisi", { detail: cipler.length })); }, [cipler.length]);

  const yersiz = useMemo(() => {
    if (!tum || !d.kod.length) return [];
    const var_ = new Set(tum.flatMap((k) => k.nitelik));
    return d.kod.filter((k) => !var_.has(k));
  }, [tum, d.kod]);
  const oneri = useMemo(() => (veri && !sonuc.length
    ? aktif.map((k) => ({ k, n: veri.filter((x) => aktif.every((y) => y === k || y.test(x))).length })).filter((o) => o.n > 0).sort((a, b) => b.n - a.n)
    : []), [veri, sonuc, aktif]);
  const temizle = () => { setD((o) => ({ ...VARSAYILAN, d: o.d, puan: o.puan, donem: o.donem, sira: o.sira, uygun: false })); setAdet(SAYFA); };
  const toplamKadro = sonuc.reduce((t, k) => t + k.adet, 0);
  const acikSatir = tum?.filter((k) => k.donem === ACIK);
  const formu = <FiltreFormu d={d} guncelle={guncelle} veri={veri ?? []} sorgula={() => setSorgu(true)} />;
  const listeKodlari = useMemo(() => new Set(liste_.map((x) => x.kod)), [liste_]);

  return (
    <KodSecimi value={kodSecimi}>
      <section className="border-b border-cizgi">
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-3 md:pt-8 md:pb-5">
          <p className="etiket">ÖSYM {donemAdi(ACIK)} tercih kılavuzu{acikSatir ? ` · ${sayi(acikSatir.length)} ${sv.ad.toLocaleLowerCase("tr")} kadro satırı · ${sayi(acikSatir.reduce((t, k) => t + k.adet, 0))} kadro` : ""}</p>
          <h1 className="mt-1 font-serif text-xl font-semibold text-lacivert sm:text-2xl md:text-4xl">KPSS kadro ve nitelik kodu sorgulama</h1>
          <p className="mt-1 text-xs text-soluk md:text-sm">Bağımsız bir bilgi aracıdır, ÖSYM&apos;nin resmî sitesi değildir. Tercihler yalnızca ÖSYM Aday İşlemleri Sistemi&apos;nden yapılır.</p>
          <div role="group" aria-label="Öğrenim düzeyi ve puan türü" className="mt-3 grid max-w-2xl grid-cols-3 border border-lacivert bg-kart md:mt-5">
            {SEVIYELER.map((s) => (
              <button key={s} aria-pressed={seviye === s} onClick={() => seviyeSec(s)}
                className={`min-h-12 border-l border-lacivert px-1 text-sm font-semibold first:border-l-0 sm:text-base ${seviye === s ? "bg-lacivert text-white" : "text-lacivert hover:bg-lacivert-acik"}`}>
                {SEVIYE[s].ad} <span className={`font-mono text-xs sm:text-sm ${seviye === s ? "text-white/80" : "text-soluk"}`}>{SEVIYE[s].puan}</span></button>))}
          </div>
          <div className="mt-3 flex max-w-4xl flex-wrap items-end gap-2 md:gap-3">
            <label className="block w-[8.5rem] shrink-0 text-sm font-semibold">KPSS{sv.puan} puanınız
              <input className="alan mt-1 min-h-12 border-2 border-lacivert px-2 font-mono text-lg font-semibold" inputMode="decimal" autoComplete="off" placeholder="ör. 84,65"
                value={d.puan} aria-describedby="puan-not" onChange={(e) => puanDegis(e.target.value.replace(/[^\d.,]/g, "").slice(0, 9))} /></label>
            <button className="dg-sade min-w-[min(12rem,100%)] flex-1 md:min-h-12 md:flex-none" onClick={() => setSorgu(true)}><FileSearch size={18} aria-hidden />Nitelik kodu sorgula</button>
          </div>
          <p id="puan-not" className={`mt-1 text-xs ${d.puan && aday === null ? "text-kehribar" : "text-soluk"}`}>{d.puan && aday === null ? "Puanı 50 ile 100 arasında yazın (ör. 84,65)." : `Puanınız yalnızca bu cihazda saklanır ve yalnızca ${sv.ad.toLocaleLowerCase("tr")} (${sv.puan}) kadrolarıyla karşılaştırılır.`}</p>
        </div>
      </section>

      <div className="yazdirma sticky top-0 z-20 border-b border-cizgi bg-zemin/95">
        <div className="mx-auto max-w-7xl px-4 py-2">
          <label className="relative block"><span className="sr-only">Kurum, unvan, il veya kod ara</span>
            <Search size={18} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
            <input ref={aramaRef} className="alan min-h-11 pr-12 pl-9" type="search" placeholder="Kurum, unvan, il veya kod" value={d.q}
              onChange={(e) => guncelle({ q: e.target.value })} />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 border border-cizgi-koyu px-1.5 font-mono text-xs text-soluk md:block" aria-hidden>/</kbd>
          </label>
          {cipler.length > 0 && <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Etkin filtreler" role="group">
            {cipler.map((c) => <button key={c.ad} className="cip shrink-0 bg-kart whitespace-nowrap" onClick={c.kaldir} aria-label={`${c.ad} filtresini kaldır`}>{c.ad}<X size={14} aria-hidden /></button>)}
            <button className="dg shrink-0 px-2 text-bronz underline underline-offset-4" onClick={temizle}>Tümünü temizle</button>
          </div>}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6 md:py-6">
        <aside className="yazdirma hidden md:block" aria-label="Filtreler">
          <div className="mb-3 flex items-center justify-between border-b border-cizgi pb-2"><h2 className="font-semibold text-lacivert">Filtreler</h2><button className="dg px-2 text-bronz" onClick={temizle}>Temizle</button></div>
          {formu}
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0">
          <h2 className="sr-only">Sonuçlar</h2>
          <div role="group" aria-label="Dönem" className="mb-3 flex border-b border-cizgi-koyu">
            {([[ACIK, "Açık kadrolar"], [SONUC, "Yerleştirme sonuçları"]] as const).map(([dn, ad]) => (
              <button key={dn} aria-pressed={d.donem === dn} onClick={() => { setAcik(null); guncelle({ donem: dn }); }}
                className={`-mb-px min-h-11 border-b-2 px-3 text-sm font-semibold ${d.donem === dn ? "border-bronz text-lacivert" : "border-transparent text-soluk"}`}>
                {ad} <span className="font-mono text-xs">{dn.replace("-", "/")}</span></button>))}
          </div>
          <div role="group" aria-label="Tek dokunuş süzgeçler" className="mb-3 flex flex-wrap gap-1.5">
            <button className="cip" aria-pressed={d.yalniz} onClick={() => guncelle({ yalniz: !d.yalniz })}>Yalnızca {sv.genel} <span className="text-xs opacity-80">(her {sv.ad.toLocaleLowerCase("tr")} mezunu)</span></button>
            <button className="cip" aria-pressed={d.yds} onClick={() => guncelle({ yds: !d.yds })} disabled={!sozluk}>YDS şartı olanları gizle</button>
            {aday !== null && <button className="cip" aria-pressed={d.uygun} onClick={() => guncelle({ uygun: !d.uygun })}>Puanıma uygun</button>}
          </div>
          {yersiz.length > 0 && <p role="status" className="mb-3 border-l-2 border-kehribar bg-kehribar-zemin p-3 text-sm">
            Seçili <span className="font-mono">{yersiz.join(", ")}</span> {yersiz.length > 1 ? "kodları" : "kodu"} {sv.ad.toLocaleLowerCase("tr")} kadrolarında geçmiyor; sonuçları daraltabilir.{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ kod: d.kod.filter((k) => !yersiz.includes(k)) })}>Bu {yersiz.length > 1 ? "kodları" : "kodu"} kaldır</button></p>}
          {aday !== null && d.uygun && <p className="mb-3 border-l-2 border-bronz bg-kart p-3 text-sm">
            {d.donem === ACIK
              ? <>{donemAdi(SONUC)}&apos;de aynı kurum, unvan ve ildeki yerleşenlerin en düşük puanı <b className="font-mono">{puan(aday)}</b> ve altında kalan açık kadrolar. Önceki dönemde karşılığı veya yerleşeni olmayan kadrolar bu listede görünmez.</>
              : <>{donemAdi(SONUC)}&apos;de en düşük puanı <b className="font-mono">{puan(aday)}</b> ve altında kalan kadrolar.</>}{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ uygun: false })}>Tümünü göster</button></p>}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p aria-live="polite" className="text-sm">{veri ? <><b className="font-mono text-base">{sayi(sonuc.length)}</b> satır · <span className="font-mono">{sayi(toplamKadro)}</span> kadro</> : hata ? "" : "Yükleniyor…"}</p>
            <select aria-label="Sıralama ölçütü" className="min-h-11 w-full rounded-sm border bg-kart px-2 text-sm sm:w-auto" value={d.sira} onChange={(e) => guncelle({ sira: e.target.value as Sirala })}>
              {SIRALAR.map(([x, ad]) => <option key={x} value={x}>{ad}</option>)}
            </select>
          </div>
          {hata && !veri && <div role="alert" className="border border-cizgi bg-kart p-5"><p className="mb-3">Kadro verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p>
            <button className="dg-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden deneyin</button></div>}
          <div className={`hidden border border-b-0 border-cizgi bg-lacivert px-3 py-2 text-white ${SUTUNLAR}`} aria-hidden>
            {["Kadro kodu", "Kurum / unvan", "Yer / istihdam", d.donem === ACIK ? `${SONUC.replace("-", "/")} en düşük` : "En düşük / yüksek", "Kadro", "Nitelik kodları", ""].map((x, i) => (
              <span key={i} className="font-mono text-[11px] font-semibold tracking-[.08em] uppercase">{x}</span>))}
          </div>
          <ul className="grid gap-2 md:gap-0 md:border-x md:border-cizgi">
            {!veri && !hata && Array.from({ length: 6 }, (_, i) => <li key={i} className="h-44 border border-cizgi bg-kart motion-safe:animate-pulse md:h-16" />)}
            {sonuc.slice(0, adet).map((k) => {
              const id = k.donem + k.kod;
              return <KadroSatiri key={id} k={k} aday={aday} acik={acik === id} ac={() => setAcik((x) => (x === id ? null : id))}
                listede={listeKodlari.has(k.kod)} listeDolu={liste_.length >= TERCIH_SINIRI} />;
            })}
          </ul>
          {veri && !sonuc.length && <div className="border border-cizgi bg-kart p-5">
            <h2 className="font-semibold text-lacivert">Bu filtrelerle eşleşen kadro yok</h2>
            <p className="my-2 text-sm text-soluk">Sonucu daraltan filtrelerden birini kaldırabilirsiniz:</p>
            <div className="flex flex-wrap gap-2">
              {oneri.map(({ k, n }) => <button key={k.id} className="dg-sade" onClick={k.kaldir}>{k.ad} kaldır ({sayi(n)} sonuç)</button>)}
              <button className="dg-ana" onClick={temizle}>Tüm filtreleri sıfırla</button>
            </div></div>}
          {sonuc.length > adet && <button className="dg-sade mt-3 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla göster ({sayi(sonuc.length - adet)} kaldı)</button>}
          {veri && d.donem === ACIK && <p className="mt-3 text-sm text-soluk">{donemAdi(ACIK)} puanları tercih süresi bittikten sonra açıklanır. Gösterilen puanlar {donemAdi(SONUC)} sonuçlarıdır ve garanti değildir.</p>}
          <AdSlot />
        </section>
      </div>

      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="dg-sade" onClick={temizle}>Temizle</button>
        <button className="dg-ana flex-1" onClick={() => setCekmece(false)}><SlidersHorizontal size={18} aria-hidden />{sayi(sonuc.length)} sonucu göster</button></>}>
        {formu}</Pencere>}
      {sorgu && <Pencere baslik="Nitelik kodu sorgulama" kapat={() => setSorgu(false)} alt={
        <button className="dg-ana flex-1" onClick={() => setSorgu(false)}>{d.kod.length ? `${d.kod.length} kodla ${sayi(sonuc.length)} sonucu göster` : "Kapat"}</button>}>
        <NitelikSorgu seviye={seviye} /></Pencere>}
    </KodSecimi>
  );
}
