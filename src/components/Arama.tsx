"use client";
import { ArrowDown, ArrowUp, FileSearch, LayoutGrid, Rows3, Search, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { TERCIH_SINIRI, depodanOku, puanYaz, useListe, yaz } from "@/lib/store";
import { liste, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import {
  ACIK, SEVIYE, SEVIYELER, SONUC, donemAdi, kadrolar, puanDurumu, puanOku, sade, sayi, taban, ydsKodlari,
  type Donem, type Kadro, type Seviye,
} from "@/lib/veri";
import { AdSlot } from "./AdSlot";
import { AMBLEM_PATHS, AMBLEM_VIEWBOX } from "./BrandLogo";
import { KadroDetay } from "./KadroAyrinti";
import { KadroKarti, KadroTablosu, type SiraAnahtari, type Yon } from "./KadroSatiri";
import { KodSecimi } from "./KodSecimi";
import { useSozluk } from "./Kodlar";
import { NitelikSorgu } from "./NitelikSorgu";
import { Pencere } from "./Pencere";

type Gorunum = "kart" | "tablo";
const SIRALAR: [SiraAnahtari, string][] = [["puan", "Taban puan"], ["kadro", "Kadro sayısı"], ["kurum", "Kurum"], ["il", "İl"], ["unvan", "Unvan"], ["kod", "Kadro kodu"]];
const sayisal = (s: SiraAnahtari) => s === "puan" || s === "kadro";
const varsayilanYon = (s: SiraAnahtari): Yon => (sayisal(s) ? "azalan" : "artan");

/** Ekranın tamamı adres çubuğunda: /?d=onlisans&kod=3319&il=ANKARA&yds=gizle&gorunum=tablo&ayrinti=202010206 */
interface Durum {
  d: Seviye; puan: string; q: string; il: string[]; kurum: string[]; unvan: string[]; ist: string[]; kod: string[];
  donem: Donem; sira: SiraAnahtari; yon: Yon; genel: boolean; uygun: boolean; yalniz: boolean; yds: boolean;
  gorunum: Gorunum; ayrinti: string | null;
}
const VARSAYILAN: Durum = {
  d: "lisans", puan: "", q: "", il: [], kurum: [], unvan: [], ist: [], kod: [],
  donem: ACIK, sira: "puan", yon: "azalan", genel: true, uygun: true, yalniz: false, yds: false, gorunum: "kart", ayrinti: null,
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
    yon: d.yon === varsayilanYon(d.sira) ? undefined : d.yon,
    genel: d.genel ? undefined : "0", uygun: d.uygun ? undefined : "0", yalniz: d.yalniz ? "1" : undefined, yds: d.yds ? "gizle" : undefined,
    gorunum: d.gorunum === "tablo" ? "tablo" : undefined, ayrinti: d.ayrinti ?? undefined,
  }),
  oku: (p, v) => {
    const s = p.get("d"), d = seviyeMi(s) ? s : depodanOku<Seviye>("seviye", v.d);
    const sira = SIRALAR.some(([x]) => x === p.get("sira")) ? (p.get("sira") as SiraAnahtari) : "puan";
    const yon = p.get("yon") === "artan" || p.get("yon") === "azalan" ? (p.get("yon") as Yon) : varsayilanYon(sira);
    const pu = p.get("puan"), ay = p.get("ayrinti");
    return {
      d, puan: pu !== null && puanOku(pu) !== null ? pu.replace(".", ",") : kayitliPuan(d), q: p.get("q") ?? "",
      il: liste(p, "il"), kurum: liste(p, "kurum"), unvan: liste(p, "unvan"), ist: liste(p, "ist"),
      kod: liste(p, "kod").filter((k) => /^\d{4}$/.test(k)),
      donem: p.get("donem") === "sonuc" ? SONUC : ACIK, sira, yon,
      genel: p.get("genel") !== "0", uygun: p.get("uygun") !== "0", yalniz: p.get("yalniz") === "1", yds: p.get("yds") === "gizle",
      gorunum: p.get("gorunum") === "tablo" ? "tablo" : "kart", ayrinti: ay && /^\d{6,12}$/.test(ay) ? ay : null,
    };
  },
};
const SAYFA = 30;
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const tr = (a: string, b: string) => a.localeCompare(b, "tr");

/** Yazım hatasına dayanıklı sözcük eşleşmesi: aynen geçiyorsa ya da (5+ harfte) bir harf eksik/fazla/farklıysa eşleşir */
function yakin(metin: string, w: string): boolean {
  if (metin.includes(w)) return true;
  if (w.length < 5) return false;
  for (const s of metin.split(" ")) {
    if (Math.abs(s.length - w.length) > 1) continue;
    if (s.length < 5) continue;
    let i = 0, j = 0, fark = 0;
    while (i < s.length && j < w.length && fark <= 1) {
      if (s[i] === w[j]) { i++; j++; continue; }
      fark++;
      if (s.length > w.length) i++; else if (s.length < w.length) j++; else { i++; j++; }
    }
    if (fark + (s.length - i) + (w.length - j) <= 1) return true;
  }
  return false;
}

interface Kural { id: string; ad: string; test: (k: Kadro) => boolean; kaldir: () => void }
interface Cip { ad: string; kaldir: () => void }

/** Değişen sayıyı 180 ms'lik kısa bir sayaçla günceller; hareket azaltma açıksa doğrudan yazar */
function Sayac({ n }: { n: number }) {
  const [g, setG] = useState(n);
  const onceki = useRef(n);
  useEffect(() => {
    const bas = onceki.current;
    onceki.current = n;
    if (bas === n) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setG(n); return; }
    let id = 0;
    const t0 = performance.now();
    const adim = (t: number) => {
      const o = Math.min(1, (t - t0) / 180);
      setG(Math.round(bas + (n - bas) * (1 - (1 - o) ** 3)));
      if (o < 1) id = requestAnimationFrame(adim);
    };
    id = requestAnimationFrame(adim);
    return () => { cancelAnimationFrame(id); setG(n); };
  }, [n]);
  return <span data-sayac={n}>{sayi(g)}</span>;
}

/** Boş durum çizimi: amblemin iki yüzü kontur olarak */
function BosCizim() {
  return (
    <svg viewBox={AMBLEM_VIEWBOX} className="size-16 shrink-0" aria-hidden="true" focusable="false">
      {AMBLEM_PATHS.map((p) => <path key={p.d} d={p.d} fill="none" stroke={p.rol === "vurgu" ? "var(--bronz-parlak)" : "var(--cizgi-koyu)"} strokeWidth="1.2" strokeLinejoin="round" strokeDasharray={p.rol === "vurgu" ? "2 1.5" : undefined} />)}
    </svg>
  );
}

function Coklu({ ad, hepsi, sayim, secili, sec }: { ad: string; hepsi: string[]; sayim: Map<string, number>; secili: string[]; sec: (x: string) => void }) {
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold">{ad} <span className="font-mono text-xs font-normal text-soluk">({sayi(hepsi.length)} seçenek)</span>
        <select className="alan mt-1 font-normal" value="" onChange={(e) => e.target.value && sec(e.target.value)}>
          <option value="">{secili.length ? "Başka seçenek ekleyin" : "Tümü"}</option>
          {hepsi.filter((x) => !secili.includes(x)).map((x) => <option key={x} value={x}>{x} ({sayi(sayim.get(x) ?? 0)})</option>)}
        </select></label>
      {secili.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{secili.map((x) => (
        <button key={x} className="cip cip-giris" aria-pressed="true" onClick={() => sec(x)} aria-label={`${x} seçimini kaldır`}>{x}<X size={15} aria-hidden /></button>))}</div>}
    </div>
  );
}

function FiltreFormu({ d, guncelle, veri, sorgula }: { d: Durum; guncelle: (x: Partial<Durum>) => void; veri: Kadro[]; sorgula: () => void }) {
  const s = useMemo(() => {
    const say = (al: (k: Kadro) => string) => {
      const m = new Map<string, number>();
      for (const k of veri) m.set(al(k), (m.get(al(k)) ?? 0) + 1);
      return { hepsi: [...m.keys()].sort(tr), m };
    };
    return { il: say((k) => k.il), kurum: say((k) => k.kurum), unvan: say((k) => k.unvan), ist: say((k) => k.istihdam) };
  }, [veri]);
  const sv = SEVIYE[d.d];
  return (
    <div>
      <fieldset className="mb-5"><legend className="mb-1 text-sm font-semibold">Nitelik kodları</legend>
        {d.kod.length > 0 && <>
          <p className="mb-2 text-xs text-soluk">Seçtiğiniz kodlardan en az birini içeren kadrolar gösterilir.</p>
          <div className="mb-2 flex flex-wrap gap-1.5">{d.kod.map((k) => (
            <button key={k} className="kod cip-giris gap-1" data-secili="true" onClick={() => guncelle({ kod: cevir(d.kod, k) })} aria-label={`${k} kodunu filtreden çıkar`}>{k}<X size={14} aria-hidden /></button>))}</div></>}
        <button className="dg-sade w-full" onClick={sorgula}><FileSearch size={18} aria-hidden />Nitelik kodu sorgula</button>
        {d.kod.length > 0 && <label className="mt-2 flex min-h-11 items-start gap-2 py-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--bronz-parlak)]" checked={d.genel} onChange={(e) => guncelle({ genel: e.target.checked })} />
          <span>Her {sv.ad.toLocaleLowerCase("tr")} mezununa açık kadroları ({sv.genel}) da göster
            <span className="block text-xs text-soluk">Bölüm şartı aramayan, “{sv.genel}” kodlu kadrolar</span></span></label>}
      </fieldset>
      <Coklu ad="İl" hepsi={s.il.hepsi} sayim={s.il.m} secili={d.il} sec={(x) => guncelle({ il: cevir(d.il, x) })} />
      <Coklu ad="Kurum" hepsi={s.kurum.hepsi} sayim={s.kurum.m} secili={d.kurum} sec={(x) => guncelle({ kurum: cevir(d.kurum, x) })} />
      <Coklu ad="Unvan" hepsi={s.unvan.hepsi} sayim={s.unvan.m} secili={d.unvan} sec={(x) => guncelle({ unvan: cevir(d.unvan, x) })} />
      <fieldset><legend className="mb-1 text-sm font-semibold">İstihdam şekli</legend>
        <div className="flex flex-wrap gap-1.5">{s.ist.hepsi.map((x) => (
          <button key={x} className="cip gecis" aria-pressed={d.ist.includes(x)} onClick={() => guncelle({ ist: cevir(d.ist, x) })}>{x} <span className="font-mono text-xs opacity-75">{sayi(s.ist.m.get(x) ?? 0)}</span></button>))}</div>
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
  const aramaRef = useRef<HTMLInputElement>(null);
  const itildi = useRef(false); // ayrıntı bu sayfada geçmişe eklendiyse kapatırken geri gidilir
  useAramaKisayolu(aramaRef);

  useEffect(() => {
    let canli = true;
    kadrolar(seviye).then((veri) => { if (canli) { setGelen({ s: seviye, veri }); setHata(false); } }, () => canli && setHata(true));
    return () => { canli = false; };
  }, [seviye, deneme]);
  useEffect(() => {
    const ac = () => setCekmece(true);
    if (new URLSearchParams(location.search).has("filtre")) ac();
    const geri = () => { itildi.current = false; };
    window.addEventListener("kpss:filtre", ac);
    window.addEventListener("popstate", geri);
    return () => { window.removeEventListener("kpss:filtre", ac); window.removeEventListener("popstate", geri); };
  }, []);

  const guncelle = (x: Partial<Durum>) => { setD((o) => ({ ...o, ...x })); setAdet(SAYFA); };
  const seviyeSec = (s: Seviye) => { yaz("seviye", s); guncelle({ d: s, kurum: [], unvan: [], ist: [], puan: kayitliPuan(s) }); };
  const puanDegis = (v: string) => { guncelle({ puan: v, uygun: true }); puanYaz(seviye, puanOku(v)); };
  const sirala = (s: SiraAnahtari) => setD((o) => ({ ...o, sira: s, yon: o.sira === s ? (o.yon === "artan" ? "azalan" : "artan") : varsayilanYon(s) }));
  const kodSecimi = useMemo(() => ({ secili: d.kod, degistir: (k: string) => { setD((o) => ({ ...o, kod: cevir(o.kod, k) })); setAdet(SAYFA); } }), [d.kod, setD]);
  const ayrintiAc = (k: Kadro) => {
    if (!d.ayrinti) {
      // Geri tuşu ayrıntıyı kapatsın: önce ayrıntılı adresi yeni bir geçmiş kaydı olarak ekle
      const u = new URL(location.href);
      u.searchParams.set("ayrinti", k.kod);
      history.pushState(history.state, "", u);
      itildi.current = true;
    }
    setD((o) => ({ ...o, ayrinti: k.kod }));
  };
  const ayrintiKapat = () => {
    if (itildi.current) { itildi.current = false; history.back(); } else setD((o) => ({ ...o, ayrinti: null }));
  };

  const tum = gelen?.s === seviye ? gelen.veri : null;
  const veri = useMemo(() => tum?.filter((k) => k.donem === d.donem) ?? null, [tum, d.donem]);
  const fd = useDeferredValue(d);
  const yds = useMemo(() => (sozluk ? ydsKodlari(sozluk, fd.donem) : null), [sozluk, fd.donem]);

  const aktif = useMemo<Kural[]>(() => {
    const k: Kural[] = [];
    const w = sade(fd.q).split(" ").filter(Boolean);
    if (w.length) k.push({ id: "q", ad: `“${fd.q.trim()}” aramasını`, test: (x) => w.every((y) => yakin(x.ara, y)), kaldir: () => guncelle({ q: "" }) });
    if (fd.kod.length) {
      const genel = fd.genel ? sv.genel : null;
      k.push({ id: "kod", ad: "Nitelik kodlarını", test: (x) => x.nitelik.some((n) => fd.kod.includes(n) || n === genel), kaldir: () => guncelle({ kod: [] }) });
    }
    if (fd.yalniz) k.push({ id: "yalniz", ad: `“Yalnızca ${sv.genel}” süzgecini`, test: (x) => x.nitelik.includes(sv.genel), kaldir: () => guncelle({ yalniz: false }) });
    if (fd.yds && yds) k.push({ id: "yds", ad: "“YDS şartlıları gizle” süzgecini", test: (x) => !x.nitelik.some((n) => yds.has(n)), kaldir: () => guncelle({ yds: false }) });
    if (fd.il.length) k.push({ id: "il", ad: "İl seçimini", test: (x) => fd.il.includes(x.il), kaldir: () => guncelle({ il: [] }) });
    if (fd.kurum.length) k.push({ id: "kurum", ad: "Kurum seçimini", test: (x) => fd.kurum.includes(x.kurum), kaldir: () => guncelle({ kurum: [] }) });
    if (fd.unvan.length) k.push({ id: "unvan", ad: "Unvan seçimini", test: (x) => fd.unvan.includes(x.unvan), kaldir: () => guncelle({ unvan: [] }) });
    if (fd.ist.length) k.push({ id: "ist", ad: "İstihdam şeklini", test: (x) => fd.ist.includes(x.istihdam), kaldir: () => guncelle({ ist: [] }) });
    const a = puanOku(fd.puan);
    if (fd.uygun && a !== null) k.push({ id: "uygun", ad: "“Puanıma uygun” süzgecini", test: (x) => { const t = taban(x); return t !== null && t <= a; }, kaldir: () => guncelle({ uygun: false }) });
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fd, yds, sv]);

  /** Puan süzgeci dışındaki tüm filtreler: özet şeridi “kaç kadroda tabanın üstündesiniz” sorusunu bunun üzerinden yanıtlar */
  const havuz = useMemo(() => (veri ?? []).filter((x) => aktif.every((k) => k.id === "uygun" || k.test(x))), [veri, aktif]);
  const ustunde = useMemo(() => (aday === null ? 0 : havuz.filter((k) => puanDurumu(k, aday)?.durum === "ustunde").length), [havuz, aday]);
  const sonuc = useMemo(() => {
    const u = aktif.find((k) => k.id === "uygun");
    const l = u ? havuz.filter(u.test) : [...havuz];
    const yonlu = (n: number) => (fd.yon === "artan" ? n : -n);
    const kars: Record<SiraAnahtari, (a: Kadro, b: Kadro) => number> = {
      puan: (a, b) => {
        const x = taban(a), y = taban(b);
        if (x === y) return 0;
        if (x === null) return 1; // puanı olmayanlar her iki yönde sonda
        if (y === null) return -1;
        return yonlu(x - y);
      },
      kadro: (a, b) => yonlu(a.adet - b.adet),
      kurum: (a, b) => yonlu(tr(a.kurum, b.kurum) || tr(a.unvan, b.unvan)),
      il: (a, b) => yonlu(tr(a.il, b.il) || tr(a.kurum, b.kurum)),
      unvan: (a, b) => yonlu(tr(a.unvan, b.unvan) || tr(a.kurum, b.kurum)),
      kod: (a, b) => yonlu(tr(a.kod, b.kod)),
    };
    return l.sort(kars[fd.sira]);
  }, [havuz, aktif, fd.sira, fd.yon]);

  /** Etkin filtre çipleri: her biri tek dokunuşla kaldırılır */
  const cipler = useMemo<Cip[]>(() => {
    const c: Cip[] = [];
    if (d.q.trim()) c.push({ ad: `Arama: ${d.q.trim()}`, kaldir: () => guncelle({ q: "" }) });
    for (const k of d.kod) c.push({ ad: `Kod ${k}`, kaldir: () => guncelle({ kod: d.kod.filter((x) => x !== k) }) });
    if (d.yalniz) c.push({ ad: `Yalnızca ${sv.genel}`, kaldir: () => guncelle({ yalniz: false }) });
    if (d.yds) c.push({ ad: "YDS şartlılar gizli", kaldir: () => guncelle({ yds: false }) });
    for (const [alan, ad] of [["il", "İl"], ["kurum", "Kurum"], ["unvan", "Unvan"], ["ist", "İstihdam"]] as const)
      for (const x of d[alan]) c.push({ ad: `${ad}: ${x}`, kaldir: () => guncelle({ [alan]: d[alan].filter((y) => y !== x) }) });
    if (d.uygun && aday !== null) c.push({ ad: "Puanıma uygun", kaldir: () => guncelle({ uygun: false }) });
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
  const temizle = () => { setD((o) => ({ ...VARSAYILAN, d: o.d, puan: o.puan, donem: o.donem, sira: o.sira, yon: o.yon, gorunum: o.gorunum, ayrinti: o.ayrinti, uygun: false })); setAdet(SAYFA); };
  const toplamKadro = havuz.reduce((t, k) => t + k.adet, 0);
  const formu = <FiltreFormu d={d} guncelle={guncelle} veri={veri ?? []} sorgula={() => setSorgu(true)} />;
  const listeKodlari = useMemo(() => new Set(liste_.map((x) => x.kod)), [liste_]);
  const listeDolu = liste_.length >= TERCIH_SINIRI;
  const acikKadro = d.ayrinti && tum ? tum.find((k) => k.kod === d.ayrinti && k.donem === ACIK) ?? tum.find((k) => k.kod === d.ayrinti) ?? null : null;
  const yonEtiketi = d.yon === "artan" ? (sayisal(d.sira) ? "Düşükten yükseğe" : "A'dan Z'ye") : (sayisal(d.sira) ? "Yüksekten düşüğe" : "Z'den A'ya");
  const tumunuTemizle = <button className="dg shrink-0 px-2 text-bronz-marka underline underline-offset-4" onClick={temizle}>Tümünü temizle</button>;

  return (
    <KodSecimi value={kodSecimi}>
      <section className="bg-marka text-marka-metin" aria-labelledby="arac-baslik">
        <div className="mx-auto max-w-7xl px-4 pt-3 pb-3 md:pt-6 md:pb-5">
          <p className="hidden font-mono text-[11px] tracking-[.08em] text-marka-soluk uppercase sm:block">ÖSYM {donemAdi(ACIK)} tercih kılavuzu · {donemAdi(SONUC)} yerleştirme puanları</p>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6">
            <h1 id="arac-baslik" className="mt-1 font-serif text-xl font-semibold sm:text-2xl md:text-3xl">KPSS kadro ve nitelik kodu sorgulama</h1>
            <nav aria-label="Araçlar" className="flex flex-wrap gap-x-4 text-sm">
              <Link href="/kpss-nasil-isler/" className="inline-flex min-h-11 items-center text-bronz-marka underline underline-offset-4">KPSS nasıl işler?</Link>
              <Link href="/kadro-robotu/" className="inline-flex min-h-11 items-center text-bronz-marka underline underline-offset-4">Bölümüme uygun kadrolar</Link>
              <Link href="/puan-hesapla/" className="hidden min-h-11 items-center text-bronz-marka underline underline-offset-4 sm:inline-flex">Netten puan</Link>
            </nav>
          </div>
          <div className="mt-3 flex flex-wrap items-end gap-3 md:mt-5 lg:flex-nowrap">
            <div role="group" aria-label="Öğrenim düzeyi ve puan türü" className="grid w-full grid-cols-3 border border-marka-cizgi lg:w-auto lg:min-w-[26rem]">
              {SEVIYELER.map((s) => (
                <button key={s} aria-pressed={seviye === s} onClick={() => seviyeSec(s)}
                  className={`gecis min-h-12 border-l border-marka-cizgi px-1 text-sm font-semibold first:border-l-0 sm:text-base ${seviye === s ? "bg-bronz-marka text-[#102438]" : "text-marka-metin hover:bg-marka-2"}`}>
                  {SEVIYE[s].ad} <span className="font-mono text-xs opacity-80 sm:text-sm">{SEVIYE[s].puan}</span></button>))}
            </div>
            <label className="block w-[10.5rem] shrink-0 text-xs font-semibold text-marka-soluk">KPSS{sv.puan} puanınız
              <input className="mt-1 block h-14 w-full rounded-sm border-2 border-transparent bg-kart px-3 font-mono text-3xl font-semibold text-metin tabular-nums focus:border-bronz-marka"
                inputMode="decimal" autoComplete="off" placeholder="84,65" value={d.puan} aria-describedby="puan-not"
                onChange={(e) => puanDegis(e.target.value.replace(/[^\d.,]/g, "").slice(0, 9))} /></label>
            <button className="dg min-h-14 min-w-[min(11rem,100%)] flex-1 border border-marka-cizgi text-marka-metin hover:border-bronz-marka lg:flex-none" onClick={() => setSorgu(true)}>
              <FileSearch size={18} aria-hidden />Nitelik kodu sorgula</button>
          </div>
          <p id="puan-not" className={`mt-1.5 text-xs ${d.puan && aday === null ? "font-semibold text-bronz-marka" : "text-marka-soluk"}`}>
            {d.puan && aday === null ? "Puanı 50 ile 100 arasında yazın (ör. 84,65)." : <>Puanınız yalnızca bu cihazda saklanır<span className="hidden sm:inline"> ve {sv.ad.toLocaleLowerCase("tr")} (KPSS{sv.puan}) kadrolarıyla karşılaştırılır</span>. Bağımsız bir bilgi aracıdır<span className="hidden sm:inline">; ÖSYM&apos;nin resmî sitesi değildir</span>.</>}</p>
        </div>
      </section>

      <div className="yazdirma sticky top-0 z-20 border-y border-marka-cizgi bg-marka">
        <div className="mx-auto max-w-7xl px-4 py-2">
          <label className="relative block"><span className="sr-only">Kurum, unvan, il veya kod ara</span>
            <Search size={20} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
            <input ref={aramaRef} className="alan min-h-12 border-transparent pr-12 pl-10 text-base" type="search" placeholder="Kurum, unvan, il veya kod" value={d.q}
              onChange={(e) => guncelle({ q: e.target.value })} />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 border border-cizgi-koyu px-1.5 font-mono text-xs text-soluk md:block" aria-hidden>/</kbd>
          </label>
          {cipler.length > 0 && <div className="relative mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Etkin filtreler" role="group">
            {cipler.map((c) => <button key={c.ad} className="cip cip-giris shrink-0 whitespace-nowrap" onClick={c.kaldir} aria-label={`${c.ad} filtresini kaldır`}>{c.ad}<X size={14} aria-hidden /></button>)}
            {tumunuTemizle}
          </div>}
        </div>
      </div>
      <div className="yazdirma bg-marka-2 text-marka-metin">
        <p data-ozet className="mx-auto max-w-7xl px-4 py-2 text-sm md:py-2.5 md:text-base" aria-live="polite" aria-atomic="true">
          {veri ? <>
            <b className="font-mono text-lg text-bronz-marka md:text-xl"><Sayac n={havuz.length} /></b> kadro satırı · <b className="font-mono"><Sayac n={toplamKadro} /></b> kadro
            {aday !== null
              ? <> · puanınızla <b data-ustunde className="font-mono text-lg text-bronz-marka md:text-xl"><Sayac n={ustunde} /></b> satırda {d.donem === ACIK ? "geçen dönem tabanının" : `${donemAdi(SONUC)} en düşük puanının`} üstündesiniz</>
              : <span className="text-marka-soluk"> · puanınızı yazınca kaç kadroda tabanın üstünde olduğunuz görünür</span>}
          </> : hata ? "Veri yüklenemedi." : "Kadrolar yükleniyor…"}
        </p>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-3 md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:gap-6 md:py-6">
        <aside className="yazdirma hidden md:block" aria-label="Filtreler">
          <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pr-1">
            <div className="mb-3 flex items-center justify-between border-b border-cizgi pb-2"><h2 className="font-semibold text-lacivert">Filtreler</h2><button className="dg px-2 text-bronz" onClick={temizle}>Tümünü temizle</button></div>
            {formu}
          </div>
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0">
          <h2 className="sr-only">Sonuçlar</h2>
          <div className="mb-3 flex items-end justify-between gap-2 border-b border-cizgi-koyu">
            <div role="group" aria-label="Dönem" className="flex">
              {([[ACIK, "Açık kadrolar", "Açık"], [SONUC, "Yerleştirme sonuçları", "Sonuç"]] as const).map(([dn, ad, kisa]) => (
                <button key={dn} aria-pressed={d.donem === dn} onClick={() => guncelle({ donem: dn })}
                  className={`gecis -mb-px min-h-11 border-b-2 px-2.5 text-sm font-semibold sm:px-3 ${d.donem === dn ? "border-bronz-parlak text-lacivert" : "border-transparent text-soluk"}`}>
                  <span className="sm:hidden">{kisa}</span><span className="hidden sm:inline">{ad}</span> <span className="font-mono text-xs">{dn.replace("-", "/")}</span></button>))}
            </div>
            <div role="group" aria-label="Görünüm" className="mb-1 flex border border-cizgi-koyu">
              {([["kart", "Kart", LayoutGrid], ["tablo", "Tablo", Rows3]] as const).map(([g, ad, Ikon]) => (
                <button key={g} aria-pressed={d.gorunum === g} onClick={() => guncelle({ gorunum: g })} aria-label={`${ad} görünümü`}
                  className={`gecis flex min-h-11 min-w-11 items-center justify-center gap-1.5 px-2 text-sm font-semibold first:border-r first:border-cizgi-koyu ${d.gorunum === g ? "bg-ana text-ana-metin" : "text-soluk hover:text-lacivert"}`}>
                  <Ikon size={17} aria-hidden /><span className="hidden sm:inline" aria-hidden>{ad}</span></button>))}
            </div>
          </div>
          <div role="group" aria-label="Tek dokunuş süzgeçler" className="mb-3 flex flex-wrap gap-1.5">
            <button className="cip gecis" aria-pressed={d.yalniz} onClick={() => guncelle({ yalniz: !d.yalniz })}>Yalnızca {sv.genel}<span className="hidden text-xs opacity-80 sm:inline"> (her {sv.ad.toLocaleLowerCase("tr")} mezunu)</span></button>
            <button className="cip gecis" aria-pressed={d.yds} onClick={() => guncelle({ yds: !d.yds })} disabled={!sozluk}>YDS şartlıları gizle</button>
            {aday !== null && <button className="cip gecis" aria-pressed={d.uygun} onClick={() => guncelle({ uygun: !d.uygun })}>Puanıma uygun</button>}
          </div>
          {yersiz.length > 0 && <p role="status" className="mb-3 border-l-2 border-kehribar bg-kehribar-zemin p-3 text-sm">
            Seçili <span className="font-mono">{yersiz.join(", ")}</span> {yersiz.length > 1 ? "kodları" : "kodu"} {sv.ad.toLocaleLowerCase("tr")} kadrolarında geçmiyor; sonuçları daraltabilir.{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ kod: d.kod.filter((k) => !yersiz.includes(k)) })}>Bu {yersiz.length > 1 ? "kodları" : "kodu"} kaldır</button></p>}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="text-sm"><b data-sonuc className="font-mono text-base">{veri ? sayi(sonuc.length) : "…"}</b> sonuç{d.uygun && aday !== null && <span className="text-soluk"> · en düşük puanı {d.puan} ve altında</span>}</p>
            <div className="flex w-full gap-1.5 sm:w-auto">
              <select aria-label="Sıralama ölçütü" className="min-h-11 min-w-0 flex-1 rounded-sm border bg-kart px-2 text-sm sm:flex-none" value={d.sira}
                onChange={(e) => { const s = e.target.value as SiraAnahtari; guncelle({ sira: s, yon: varsayilanYon(s) }); }}>
                {SIRALAR.map(([x, ad]) => <option key={x} value={x}>{ad}</option>)}
              </select>
              <button className="dg-sade shrink-0 px-3" onClick={() => guncelle({ yon: d.yon === "artan" ? "azalan" : "artan" })} aria-label={`Sıralama yönü: ${yonEtiketi}. Değiştir`}>
                {d.yon === "artan" ? <ArrowUp size={16} aria-hidden /> : <ArrowDown size={16} aria-hidden />}<span className="text-xs">{yonEtiketi}</span></button>
            </div>
          </div>
          {hata && !veri && <div role="alert" className="border border-cizgi bg-kart p-5"><p className="mb-3">Kadro verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p>
            <button className="dg-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden deneyin</button></div>}
          {!veri && !hata && <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>{Array.from({ length: 6 }, (_, i) => <li key={i} className="h-56 border border-cizgi bg-kart motion-safe:animate-pulse" />)}</ul>}
          {veri && sonuc.length > 0 && (d.gorunum === "tablo"
            ? <KadroTablosu satirlar={sonuc.slice(0, adet)} aday={aday} donem={d.donem} sira={d.sira} yon={d.yon} sirala={sirala} listeKodlari={listeKodlari} listeDolu={listeDolu} ac={ayrintiAc} />
            : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {sonuc.slice(0, adet).map((k) => <KadroKarti key={k.donem + k.kod} k={k} aday={aday} listede={listeKodlari.has(k.kod)} listeDolu={listeDolu} ac={() => ayrintiAc(k)} />)}
              </ul>)}
          {veri && !sonuc.length && <div data-bos className="flex flex-col items-start gap-4 border border-cizgi bg-kart p-5 sm:flex-row">
            <BosCizim />
            <div className="min-w-0">
              <h2 className="font-semibold text-lacivert">Bu filtrelerle eşleşen kadro yok</h2>
              <p className="my-2 text-sm text-soluk">{oneri[0] ? `${oneri[0].k.ad} kaldırırsanız ${sayi(oneri[0].n)} kadro görünür.` : "Filtreleri sıfırlayarak tüm kadroları görebilirsiniz."}</p>
              <div className="flex flex-wrap gap-2">
                <button className="dg-ana" onClick={oneri[0] ? oneri[0].k.kaldir : temizle}>Filtreleri gevşet</button>
                {oneri.slice(1).map(({ k, n }) => <button key={k.id} className="dg-sade" onClick={k.kaldir}>{k.ad} kaldır ({sayi(n)})</button>)}
                <button className="dg-sade" onClick={temizle}>Tümünü temizle</button>
              </div>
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
      {acikKadro && tum && <Pencere genis baslik="Kadro ayrıntısı" kapat={ayrintiKapat}>
        <button className="dg -mt-2 mb-2 px-0 text-sm text-bronz underline underline-offset-4" onClick={ayrintiKapat}>← Listeye dön</button>
        <KadroDetay k={acikKadro} aday={aday} tum={tum} ac={(k) => setD((o) => ({ ...o, ayrinti: k.kod }))} /></Pencere>}
    </KodSecimi>
  );
}
