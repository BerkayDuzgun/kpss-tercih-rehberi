"use client";
import { ArrowDown, ArrowUp, BookOpen, Bot, Calculator, FileSearch, LayoutGrid, Rows3, Search, SlidersHorizontal, X } from "@/components/Ikon";
import Link from "next/link";
import { Fragment, lazy, type ReactNode, startTransition, Suspense, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { TERCIH_SINIRI, depodanOku, puanYaz, useListe, yaz } from "@/lib/store";
import { bekleyenleriYaz, liste, useAramaKisayolu, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import {
  ACIK, SEVIYE, SEVIYELER, SONUC, donemAdi, kadrolar, ogrenimKodu, okunur, puanDurumu, puanOku, sade, sayi, taban, ydsKodlari,
  type Donem, type Kadro, type Seviye,
} from "@/lib/veri";
import { AdSlot } from "./AdSlot";
import { listeReklamSonrasi, yerAcik } from "@/lib/reklam";
import { AMBLEM_PATHS, AMBLEM_VIEWBOX } from "./BrandLogo";
import { KadroKarti, KadroTablosu, type SiraAnahtari, type Yon } from "./KadroSatiri";
import { KodSecimi } from "./KodSecimi";
import { useSozluk } from "./Kodlar";
import { Pencere } from "./Pencere";
import { JsGerekir } from "@/components/JsGerekir";

// Pencereler yalnızca açılınca yüklenir: ilk boyamadan önceki modül çalıştırma ve hidrasyon süresi kısalır
const kadroAyrintiYukle = () => import("./KadroAyrinti"), nitelikSorguYukle = () => import("./NitelikSorgu");
const KadroDetay = lazy(() => kadroAyrintiYukle().then((m) => ({ default: m.KadroDetay })));
const NitelikSorgu = lazy(() => nitelikSorguYukle().then((m) => ({ default: m.NitelikSorgu })));
const PencereYukleniyor = () => <p className="js-gerek py-6 text-center text-sm text-soluk" role="status">Yükleniyor…</p>;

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
/** Virgüllü adlar artık ortak urlDurum'da tekrarlı parametreyle tutulur. Eski paylaşılmış bağlantılarda virgül
 *  U+201A (‚) ile yazılmıştı; onları okurken geri çevir */
const virgulOku = (l: string[]) => l.map((x) => x.replaceAll("\u201A", ","));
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
    // Paylaşılan bağlantıyla gelen düzey ve puan diğer sayfalarda (robot, tercihlerim) da geçerli olsun
    if (seviyeMi(s)) yaz("seviye", s);
    if (pu !== null && puanOku(pu) !== null) puanYaz(d, puanOku(pu));
    return {
      d, puan: pu !== null && puanOku(pu) !== null ? pu.replace(".", ",") : kayitliPuan(d), q: p.get("q") ?? "",
      il: virgulOku(liste(p, "il")), kurum: virgulOku(liste(p, "kurum")), unvan: virgulOku(liste(p, "unvan")), ist: virgulOku(liste(p, "ist")),
      kod: liste(p, "kod").filter((k) => /^\d{4}$/.test(k)),
      donem: p.get("donem") === "sonuc" ? SONUC : ACIK, sira, yon,
      genel: p.get("genel") !== "0", uygun: p.get("uygun") !== "0", yalniz: p.get("yalniz") === "1", yds: p.get("yds") === "gizle",
      gorunum: p.get("gorunum") === "tablo" ? "tablo" : "kart", ayrinti: ay && /^\d{6,12}$/.test(ay) ? ay : null,
    };
  },
};
const SAYFA = 30;
/** İlk çizimde ekranı dolduran kart sayısı; kalan kartlar hemen ardından eklenir, açılış akıcı kalır */
const ILK = 10;
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const tr = new Intl.Collator("tr").compare; // localeCompare her çağrıda ayar kurar; binlerce karşılaştırmada çok yavaş
/** Kenar filtreleri yalnızca geniş ekranda çizilir: telefonda gizli yüzlerce seçenek açılışı yavaşlatmasın */
const GENIS = "(min-width: 48rem)";
const genisAbone = (f: () => void) => { const m = matchMedia(GENIS); m.addEventListener("change", f); return () => m.removeEventListener("change", f); };
const useGenis = () => useSyncExternalStore(genisAbone, () => matchMedia(GENIS).matches, () => false);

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
interface Cip { id?: string; ad: string; kaldir: () => void }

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

/** Özet panelindeki dağılım şeridi: tabanın üstünde / altında / puanı olmayan satırların oranı */
function Dagilim({ t }: { t: { ust: number; alt: number; yok: number } }) {
  const top = t.ust + t.alt + t.yok;
  if (!top) return null;
  const p = (n: number) => `${(n / top) * 100}%`;
  return (
    <div className="mt-3 sm:mt-4">
      <div role="img" aria-label={`Filtrelerinize uyan ${sayi(top)} satırın ${sayi(t.ust)} tanesinde tabanın üstünde, ${sayi(t.alt)} tanesinde altındasınız; ${sayi(t.yok)} satırda karşılaştırılacak puan yok`}
        className="flex h-3 overflow-hidden rounded-full bg-marka-cizgi">
        <span className="gecis h-full bg-[var(--marka-ustunde)]" style={{ width: p(t.ust) }} />
        <span className="gecis h-full bg-[var(--marka-altinda)]" style={{ width: p(t.alt) }} />
      </div>
      <ul aria-hidden className="mt-2 hidden flex-wrap sm:flex gap-x-4 gap-y-1 text-xs text-marka-soluk">
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[var(--marka-ustunde)]" />Üstünde <b className="font-mono text-marka-metin">{sayi(t.ust)}</b></li>
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-[var(--marka-altinda)]" />Altında <b className="font-mono text-marka-metin">{sayi(t.alt)}</b></li>
        <li className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-marka-cizgi ring-1 ring-marka-soluk/40" />Puan yok <b className="font-mono text-marka-metin">{sayi(t.yok)}</b></li>
      </ul>
    </div>
  );
}

/**
 * Seçenek sayıları diğer etkin süzgeçlere (il, kurum, arama…) göre güncellenir. Başlıktaki sayı da
 * sonuç veren seçenekleri gösterir; bu süzgeçlerle sonuç vermeyenler gizlenmez, listenin sonunda ayrı grupta durur
 */
function Coklu({ ad, hepsi, sayim, secili, sec }: { ad: string; hepsi: string[]; sayim: Map<string, number>; secili: string[]; sec: (x: string) => void }) {
  const kalan = hepsi.filter((x) => !secili.includes(x));
  const var_ = kalan.filter((x) => (sayim.get(x) ?? 0) > 0), yok = kalan.filter((x) => !sayim.get(x));
  const uygun = hepsi.filter((x) => (sayim.get(x) ?? 0) > 0).length;
  return (
    <div className="mb-5">
      <label className="block text-sm font-semibold">{ad} <span className="text-xs font-normal text-soluk" data-secenek-sayisi>· {uygun < hepsi.length ? <>{sayi(uygun)} / {sayi(hepsi.length)} seçenek sonuç veriyor</> : <>{sayi(hepsi.length)} seçenek</>}</span>
        <select className="alan mt-1 font-normal" value="" onChange={(e) => e.target.value && sec(e.target.value)}>
          <option value="">{secili.length ? "Başka seçenek ekleyin" : "Tümü"}</option>
          {var_.map((x) => <option key={x} value={x}>{okunur(x)} ({sayi(sayim.get(x) ?? 0)})</option>)}
          {yok.length > 0 && <optgroup label="Seçili süzgeçlerle sonuç vermeyenler">
            {yok.map((x) => <option key={x} value={x} className="text-soluk">{okunur(x)} (0)</option>)}</optgroup>}
        </select></label>
      {secili.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{secili.map((x) => (
        <button key={x} className="cip cip-giris" aria-pressed="true" onClick={() => sec(x)} aria-label={`${okunur(x)} seçimini kaldır`}>{okunur(x)}<X size={15} aria-hidden /></button>))}</div>}
    </div>
  );
}

function FiltreFormu({ d, guncelle, veri, kurallar, sorgula }: { d: Durum; guncelle: (x: Partial<Durum>) => void; veri: Kadro[]; kurallar: Kural[]; sorgula: () => void }) {
  /** Her seçeneğin yanındaki sayı, o grubun kendi seçimi dışındaki etkin süzgeçlerle kaç sonuç çıkacağını gösterir */
  const s = useMemo(() => {
    const say = (id: string, al: (k: Kadro) => string) => {
      const m = new Map<string, number>(), hepsi = new Set<string>();
      for (const k of veri) { const v = al(k); hepsi.add(v); if (kurallar.every((r) => r.id === id || r.test(k))) m.set(v, (m.get(v) ?? 0) + 1); }
      return { hepsi: [...hepsi].sort(tr), m };
    };
    return { il: say("il", (k) => k.il), kurum: say("kurum", (k) => k.kurum), unvan: say("unvan", (k) => k.unvan), ist: say("ist", (k) => k.istihdam) };
  }, [veri, kurallar]);
  const sv = SEVIYE[d.d];
  return (
    <div>
      <fieldset className="mb-5"><legend className="mb-1 text-sm font-semibold">Nitelik kodları</legend>
        {d.kod.length > 0 && <>
          <p className="mb-2 text-xs text-soluk">Seçtiğiniz kodlardan en az birini içeren kadrolar gösterilir.</p>
          <div className="mb-2 flex flex-wrap gap-1.5">{d.kod.map((k) => (
            <button key={k} className="kod cip-giris gap-1" data-secili="true" onClick={() => guncelle({ kod: cevir(d.kod, k) })} aria-label={`${k} kodunu filtreden çıkar`}>{k}<X size={14} aria-hidden /></button>))}</div></>}
        <button className="dg-sade w-full" onClick={sorgula}><FileSearch size={18} aria-hidden />Nitelik kodu sorgula</button>
        {d.kod.some(ogrenimKodu) && <label className="mt-2 flex min-h-11 items-start gap-2 py-2 text-sm">
          <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--bronz-parlak)]" checked={d.genel} onChange={(e) => guncelle({ genel: e.target.checked })} />
          <span>Her {sv.ad.toLocaleLowerCase("tr")} mezununa açık kadroları ({sv.genel}) da göster
            <span className="block text-xs text-soluk">Bölüm şartı aramayan, “{sv.genel}” kodlu kadrolar</span></span></label>}
      </fieldset>
      <Coklu ad="İl" hepsi={s.il.hepsi} sayim={s.il.m} secili={d.il} sec={(x) => guncelle({ il: cevir(d.il, x) })} />
      <Coklu ad="Kurum" hepsi={s.kurum.hepsi} sayim={s.kurum.m} secili={d.kurum} sec={(x) => guncelle({ kurum: cevir(d.kurum, x) })} />
      <Coklu ad="Unvan" hepsi={s.unvan.hepsi} sayim={s.unvan.m} secili={d.unvan} sec={(x) => guncelle({ unvan: cevir(d.unvan, x) })} />
      <fieldset><legend className="text-sm font-semibold">İstihdam şekli</legend>
        <p className="mb-1.5 text-xs text-soluk">Kadronun statüsüdür (memur, sözleşmeli personel, KİT sözleşmeli personel). “Memur” ayrıca bir unvan da olabilir; unvanı (ör. teknisyen, memur) yukarıdaki listeden seçin.</p>
        <div className="flex flex-wrap gap-1.5">{s.ist.hepsi.map((x) => (
          <button key={x} className="cip gecis" aria-pressed={d.ist.includes(x)} onClick={() => guncelle({ ist: cevir(d.ist, x) })}>{okunur(x)} <span className="font-mono text-xs">{sayi(s.ist.m.get(x) ?? 0)}</span></button>))}</div>
      </fieldset>
    </div>
  );
}

export function Arama({ kunye }: { kunye?: ReactNode }) {
  const liste_ = useListe(), { sozluk } = useSozluk();
  // Yapışkan arama çubuğunun yüksekliği (çiplerle değişir): filtre paneli ve tablo başlığı bunun altına yapışır
  const cubukRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const e = cubukRef.current, kok = document.documentElement;
    if (!e) return;
    const ro = new ResizeObserver(() => kok.style.setProperty("--cubuk", `${e.offsetHeight}px`));
    ro.observe(e);
    return () => { ro.disconnect(); kok.style.removeProperty("--cubuk"); };
  }, []);
  const [d, setD] = useUrlDurum<Durum>(VARSAYILAN, KODLAYICI);
  const seviye = d.d, sv = SEVIYE[seviye];
  const aday = puanOku(d.puan);
  const [gelen, setGelen] = useState<{ s: Seviye; veri: Kadro[] } | null>(null);
  const [hata, setHata] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const [adet, setAdet] = useState(ILK);
  const [cekmece, setCekmece] = useState(false);
  const [sorgu, setSorgu] = useState(false);
  const genis = useGenis();
  const aramaRef = useRef<HTMLInputElement>(null);
  const itildi = useRef(false); // ayrıntı bu sayfada geçmişe eklendiyse kapatırken geri gidilir
  useAramaKisayolu(aramaRef);

  useEffect(() => {
    let canli = true;
    kadrolar(seviye).then((veri) => { if (canli) startTransition(() => { setGelen({ s: seviye, veri }); setHata(false); }); }, () => canli && setHata(true));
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

  const yuklendi = gelen !== null;
  // İlk 10 kart çizilir; kalan 20 kart yalnızca liste sonuna yaklaşılınca eklenir.
  // Eskiden 200 ms sonra kendiliğinden ekleniyordu: görünmeyen 20 kartın çizimi açılışta ana iş parçacığını meşgul ediyordu (TBT)
  const devamRef = useRef<HTMLDivElement>(null);
  // Pencerelerin kodu ilk dokunuşta önden yüklenir: açılışı yavaşlatmaz, açıldıklarında beklenmez
  useEffect(() => {
    const yukle = () => { void kadroAyrintiYukle(); void nitelikSorguYukle(); };
    const s = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", yukle, s); window.addEventListener("keydown", yukle, s);
    return () => { window.removeEventListener("pointerdown", yukle); window.removeEventListener("keydown", yukle); };
  }, []);
  useEffect(() => {
    const el = devamRef.current;
    if (!yuklendi || !el || adet >= SAYFA) return;
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) startTransition(() => setAdet((n) => Math.max(n, SAYFA))); }, { rootMargin: "800px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [yuklendi, adet]);

  /** Pencereden “… sonucu göster” ile dönen kullanıcı sonuç sayısını ve ilk kartı görsün (telefonda üst kısımda kalıyordu) */
  const sonucaGit = () => requestAnimationFrame(() => document.querySelector("[data-sonuc]")?.closest("div")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
  const guncelle = (x: Partial<Durum>) => { setD((o) => ({ ...o, ...x })); setAdet(SAYFA); };
  const seviyeSec = (s: Seviye) => { yaz("seviye", s); guncelle({ d: s, kurum: [], unvan: [], ist: [], puan: kayitliPuan(s) }); };
  const puanDegis = (v: string) => { guncelle({ puan: v, uygun: true }); puanYaz(seviye, puanOku(v)); };
  const sirala = (s: SiraAnahtari) => setD((o) => ({ ...o, sira: s, yon: o.sira === s ? (o.yon === "artan" ? "azalan" : "artan") : varsayilanYon(s) }));
  const kodSecimi = useMemo(() => ({ secili: d.kod, degistir: (k: string) => { setD((o) => ({ ...o, kod: cevir(o.kod, k) })); setAdet(SAYFA); } }), [d.kod, setD]);
  const ayrintiAc = (k: Kadro) => {
    if (!d.ayrinti || !acikKadro) {
      // Geri tuşu ayrıntıyı kapatsın: bekleyen (250 ms) filtre yazımını hemen adrese geçir, ayrıntılı adresi yeni kayıt olarak ekle.
      // Tekrarlı parametreler (virgüllü kurum adları) searchParams.set ile korunur
      bekleyenleriYaz();
      const u = new URL(location.href);
      u.searchParams.set("ayrinti", k.kod);
      history.pushState(history.state, "", u.pathname + u.search.replaceAll("%2C", ","));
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
  /** “Ankara memur” yazan aday çoğu zaman statüyü (istihdam şekli) kasteder; arama ise unvana bakar */
  const memurAranan = sade(d.q).split(" ").includes("memur") && !d.ist.includes("MEMUR");
  const yds = useMemo(() => (sozluk ? ydsKodlari(sozluk, fd.donem) : null), [sozluk, fd.donem]);

  const aktif = useMemo<Kural[]>(() => {
    const k: Kural[] = [];
    const w = sade(fd.q).split(" ").filter(Boolean);
    if (w.length) k.push({ id: "q", ad: `“${fd.q.trim()}” aramasını`, test: (x) => w.every((y) => yakin(x.ara, y)), kaldir: () => guncelle({ q: "" }) });
    if (fd.kod.length) {
      const genel = fd.genel && fd.kod.some(ogrenimKodu) ? sv.genel : null; // şart/belge kodu arayana şartsız kadrolar karışmasın
      k.push({ id: "kod", ad: "Nitelik kodlarını", test: (x) => x.nitelik.some((n) => fd.kod.includes(n) || n === genel), kaldir: () => guncelle({ kod: [] }) });
    }
    if (fd.yalniz) k.push({ id: "yalniz", ad: `“Yalnızca ${sv.genel}” süzgecini`, test: (x) => x.nitelik.includes(sv.genel), kaldir: () => guncelle({ yalniz: false }) });
    if (fd.yds && yds) k.push({ id: "yds", ad: "“YDS şartlıları gizle” süzgecini", test: (x) => !x.nitelik.some((n) => yds.has(n)), kaldir: () => guncelle({ yds: false }) });
    if (fd.il.length) k.push({ id: "il", ad: "İl seçimini", test: (x) => fd.il.includes(x.il), kaldir: () => guncelle({ il: [] }) });
    if (fd.kurum.length) k.push({ id: "kurum", ad: "Kurum seçimini", test: (x) => fd.kurum.includes(x.kurum), kaldir: () => guncelle({ kurum: [] }) });
    if (fd.unvan.length) k.push({ id: "unvan", ad: "Unvan seçimini", test: (x) => fd.unvan.includes(x.unvan), kaldir: () => guncelle({ unvan: [] }) });
    if (fd.ist.length) k.push({ id: "ist", ad: "İstihdam şeklini", test: (x) => fd.ist.includes(x.istihdam), kaldir: () => guncelle({ ist: [] }) });
    const a = puanOku(fd.puan);
    if (fd.uygun && a !== null) k.push({ id: "uygun", ad: "“Puanıma uygun” süzgecini", test: (x) => { const t = taban(x); return t === null || t <= a; } /* karşılaştırılacak puanı olmayanlar gizlenmez */, kaldir: () => guncelle({ uygun: false }) });
    return k;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fd, yds, sv]);

  /** Puan süzgeci dışındaki tüm filtreler: özet şeridi “kaç kadroda tabanın üstündesiniz” sorusunu bunun üzerinden yanıtlar */
  const havuz = useMemo(() => (veri ?? []).filter((x) => aktif.every((k) => k.id === "uygun" || k.test(x))), [veri, aktif]);
  const dagilim = useMemo(() => {
    const t = { ust: 0, alt: 0, yok: 0 };
    if (aday !== null) for (const k of havuz) { const x = puanDurumu(k, aday)?.durum; if (x === "ustunde") t.ust++; else if (x === "altinda") t.alt++; else t.yok++; }
    return t;
  }, [havuz, aday]);
  const ustunde = dagilim.ust;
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
      for (const x of d[alan]) c.push({ ad: `${ad}: ${okunur(x)}`, kaldir: () => guncelle({ [alan]: d[alan].filter((y) => y !== x) }) });
    if (d.uygun && aday !== null) c.push({ id: "uygun", ad: "Puanıma uygun", kaldir: () => guncelle({ uygun: false }) });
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
  const formu = <FiltreFormu d={d} guncelle={guncelle} veri={veri ?? []} kurallar={aktif} sorgula={() => setSorgu(true)} />;
  const listeKodlari = useMemo(() => new Set(liste_.map((x) => x.kod)), [liste_]);
  const listeDolu = liste_.length >= TERCIH_SINIRI;
  const acikKadro = d.ayrinti && tum ? tum.find((k) => k.kod === d.ayrinti && k.donem === ACIK) ?? tum.find((k) => k.kod === d.ayrinti) ?? null : null;
  const yonEtiketi = d.yon === "artan" ? (sayisal(d.sira) ? "Düşükten yükseğe" : "A'dan Z'ye") : (sayisal(d.sira) ? "Yüksekten düşüğe" : "Z'den A'ya");
  const tumunuTemizle = <button className="dg shrink-0 px-2 text-bronz underline underline-offset-4" onClick={temizle}>Tümünü temizle</button>;

  return (
    <KodSecimi value={kodSecimi}>
      <section className="bg-marka text-marka-metin" aria-labelledby="arac-baslik">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 pt-3 pb-3 sm:pt-4 sm:pb-5 md:pt-8 md:pb-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-10">
          <div className="min-w-0">
            <h1 id="arac-baslik" className="text-2xl leading-tight font-bold sm:text-3xl md:text-[2.5rem]">KPSS kadro ve nitelik kodu sorgulama</h1>
            {kunye}
            <p className="mt-2 hidden max-w-2xl text-base text-marka-soluk md:block">Puanınızı yazın; {donemAdi(ACIK)} kadrolarının kaçında geçen dönem tabanının üstünde olduğunuzu hemen görün.</p>
            <div className="mt-2 grid gap-3 sm:mt-3 sm:grid-cols-[minmax(0,1fr)_11rem] md:mt-6">
              <div role="group" aria-label="Öğrenim düzeyi ve puan türü" className="grid grid-cols-3 gap-1 self-end rounded-lg bg-marka-2 p-1 ring-1 ring-marka-cizgi">
                {SEVIYELER.map((s) => (
                  <button key={s} aria-pressed={seviye === s} onClick={() => seviyeSec(s)}
                    className={`gecis flex min-h-12 flex-col items-center justify-center rounded-md px-1 text-sm leading-tight font-semibold sm:text-base ${seviye === s ? "bg-kart text-lacivert dark:bg-marka-cizgi dark:ring-1 dark:ring-bronz-marka dark:ring-inset" : "text-marka-metin hover:bg-marka-cizgi"}`}>
                    {SEVIYE[s].ad} <span className={`font-mono text-xs font-medium ${seviye === s ? "text-bronz" : "text-marka-soluk"}`}>KPSS{SEVIYE[s].puan}</span></button>))}
              </div>
              <label className="block text-sm font-semibold text-marka-soluk">KPSS{sv.puan} puanınız
                <input className="mt-1 block h-14 w-full rounded-md border-2 border-transparent bg-kart px-3 font-mono text-3xl font-semibold text-metin tabular-nums placeholder:font-sans placeholder:text-xl placeholder:font-normal placeholder:text-soluk focus:border-bronz-marka"
                  inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="ör. 84,65" value={d.puan} aria-describedby="puan-not"
                  onChange={(e) => puanDegis(e.target.value.replace(/[^\d.,]/g, "").slice(0, 9))} /></label>
            </div>
            <p id="puan-not" className={`mt-2 text-xs ${d.puan && aday === null ? "font-semibold text-bronz-marka" : "hidden text-marka-soluk sm:block"}`}>
              {d.puan && aday === null ? "Puanı 50 ile 100 arasında yazın (ör. 84,65)." : <>Puanınız yalnızca bu cihazda saklanır<span className="hidden sm:inline"> ve {sv.ad.toLocaleLowerCase("tr")} (KPSS{sv.puan}) kadrolarıyla karşılaştırılır</span>. Bağımsız bir bilgi aracıdır<span className="hidden sm:inline">; ÖSYM&apos;nin resmî sitesi değildir</span>.</>}</p>
            <nav aria-label="Araçlar" className="mt-2 hidden flex-wrap gap-x-2 text-sm sm:flex">
              <button className="dg -ml-2 hidden px-2 text-marka-metin sm:inline-flex underline decoration-bronz-marka underline-offset-4 hover:text-bronz-marka" onClick={() => setSorgu(true)}><FileSearch size={17} aria-hidden />Nitelik kodu sorgula</button>
              <Link href="/kadro-robotu/" className="dg hidden px-2 text-marka-metin underline decoration-bronz-marka underline-offset-4 hover:text-bronz-marka sm:inline-flex"><Bot size={17} aria-hidden />Bölümüme uygun kadrolar</Link>
              <Link href="/puan-hesapla/" className="dg hidden px-2 text-marka-metin underline decoration-bronz-marka underline-offset-4 hover:text-bronz-marka sm:inline-flex"><Calculator size={17} aria-hidden />Net hesapla</Link>
              <Link href="/kpss-nasil-isler/" className="dg hidden px-2 text-marka-metin underline decoration-bronz-marka underline-offset-4 hover:text-bronz-marka sm:inline-flex"><BookOpen size={17} aria-hidden />KPSS nasıl işler?</Link>
            </nav>
          </div>
          <div data-ozet className="yazdirma min-h-[168px] self-end rounded-lg bg-marka-2 p-3.5 ring-1 ring-marka-cizgi sm:min-h-[156px] md:min-h-[180px] md:p-5 lg:min-h-[232px]" aria-live="polite" aria-atomic="true">
            {veri ? aday !== null ? <Fragment key="puanli">
              <p className="flex flex-wrap items-baseline gap-x-3"><b data-ustunde className="font-mono text-4xl leading-none font-semibold text-bronz-marka sm:text-5xl md:text-6xl"><Sayac n={ustunde} /></b>
                <span className="text-sm leading-snug sm:text-base md:text-lg">kadro kodunda {d.donem === ACIK ? "geçen dönem tabanının" : `${donemAdi(SONUC)} en düşük puanının`} <b>üstündesiniz</b></span></p>
              <Dagilim t={dagilim} />
              {/* Kod seçilmeden sayı, bölümünüzün aranmadığı kadroları da sayar; ilk kez gelen aday bunu bilmiyor */}
              {!d.kod.length && !d.yalniz && <button className="-mb-2 mt-1 inline-flex min-h-11 items-center text-left text-sm text-marka-metin underline decoration-bronz-marka underline-offset-4 md:text-base" onClick={() => setSorgu(true)}>Bölüm şartına göre süzün (nitelik kodu)</button>}
              <p className="mt-2 hidden text-sm text-marka-soluk sm:block">Filtrelerinize uyan <b className="font-mono text-marka-metin"><Sayac n={havuz.length} /></b> satır · <b className="font-mono text-marka-metin"><Sayac n={toplamKadro} /></b> kadro</p>
            </Fragment> : <Fragment key="puansiz">
              <p className="flex flex-wrap items-baseline gap-x-3"><b className="font-mono text-4xl leading-none font-semibold text-bronz-marka sm:text-5xl md:text-6xl"><Sayac n={havuz.length} /></b>
                <span className="text-base md:text-lg">kadro kodu · <b className="font-mono"><Sayac n={toplamKadro} /></b> kadro</span></p>
              <p className="mt-2 text-sm text-marka-soluk">Puanınızı yazınca bunların kaçında tabanın üstünde olduğunuz burada görünür.</p>
            </Fragment> : <>
              <p className="js-gerek flex flex-wrap items-baseline gap-x-3"><b className="font-mono text-4xl leading-none font-semibold text-bronz-marka sm:text-5xl md:text-6xl" aria-hidden>…</b>
                <span className="text-base md:text-lg">{hata ? "Veri yüklenemedi." : "Kadrolar yükleniyor"}</span></p>
              <JsGerekir arac="Kadro arama" />
              <p className="js-gerek mt-2 text-sm text-marka-soluk">Puanınızı yazınca bunların kaçında tabanın üstünde olduğunuz burada görünür.</p>
            </>}
          </div>
        </div>
      </section>

      <div ref={cubukRef} className="yazdirma sticky top-0 z-20 border-b border-cizgi bg-kart shadow-[0_1px_3px_rgb(16_36_56/.08)]">
        <div className="mx-auto max-w-7xl px-4 py-2">
          <label className="relative block"><span className="sr-only">Kurum, unvan, il veya kod ara</span>
            <Search size={20} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
            <input ref={aramaRef} className="alan min-h-12 bg-zemin pr-12 pl-10 text-base" type="search" enterKeyHint="search" placeholder="Kurum, unvan, il ya da kod" value={d.q}
              onChange={(e) => guncelle({ q: e.target.value })}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) { e.currentTarget.blur(); sonucaGit(); } }} />
            <kbd className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 rounded border border-cizgi-koyu bg-kart px-1.5 font-mono text-xs text-soluk md:block" aria-hidden>/</kbd>
          </label>
          {/* "Puanıma uygun" hızlı süzgeç düğmesinde görünür; burada yinelenmez, böylece kayıtlı puanla açılışta bant kaymaz */}
          {cipler.some((c) => c.id !== "uygun") && <div className="relative mt-2 flex items-center gap-1.5 overflow-x-auto pb-0.5" aria-label="Etkin filtreler" role="group">
            {cipler.filter((c) => c.id !== "uygun").map((c) => <button key={c.ad} className="cip cip-giris shrink-0 whitespace-nowrap border-lacivert bg-lacivert-acik" onClick={c.kaldir} aria-label={`${c.ad} filtresini kaldır`}>{c.ad}<X size={14} aria-hidden /></button>)}
            {tumunuTemizle}
          </div>}
        </div>
      </div>

      <div className={`mx-auto max-w-7xl px-4 py-4 md:grid md:grid-cols-[17rem_minmax(0,1fr)] md:gap-6 md:py-6 ${yerAcik("yan") ? "reklamli" : ""}`}>
        <aside className="yazdirma hidden md:block" aria-label="Filtreler">
          <div className="yuzey sticky top-[calc(var(--cubuk,4rem)+1rem)] max-h-[calc(100dvh-var(--cubuk,4rem)-2rem)] overflow-y-auto p-4">
            <div className="mb-4 flex items-center justify-between border-b border-cizgi pb-2"><h2 className="flex items-center gap-2 text-base font-semibold text-lacivert"><SlidersHorizontal size={17} aria-hidden />Filtreler</h2><button className="dg -mr-2 px-2 text-sm text-bronz underline-offset-4 hover:underline" onClick={temizle}>Temizle</button></div>
            {genis && formu}
          </div>
        </aside>
        <section aria-label="Sonuçlar" className="min-w-0">
          <h2 className="sr-only">Sonuçlar</h2>
          <div className="mb-2 flex items-end justify-between gap-2 border-b border-cizgi-koyu sm:mb-3">
            <div role="group" aria-label="Dönem" className="flex">
              {([[ACIK, "Açık kadrolar", "Açık"], [SONUC, "Yerleştirme sonuçları", "Sonuç"]] as const).map(([dn, ad, kisa]) => (
                <button key={dn} aria-pressed={d.donem === dn} onClick={() => guncelle({ donem: dn })}
                  className={`gecis -mb-px min-h-11 border-b-[3px] px-2.5 text-sm font-semibold sm:px-3 sm:text-base ${d.donem === dn ? "border-lacivert text-lacivert" : "border-transparent text-soluk hover:text-lacivert"}`}>
                  <span className="sm:hidden">{kisa}</span><span className="hidden sm:inline">{ad}</span> <span className="font-mono text-xs">{dn.replace("-", "/")}</span></button>))}
            </div>
            <div role="group" aria-label="Görünüm" className="mb-1.5 flex gap-0.5 rounded-md border border-cizgi bg-kart p-0.5">
              {([["kart", "Kart", LayoutGrid], ["tablo", "Tablo", Rows3]] as const).map(([g, ad, Ikon]) => (
                <button key={g} aria-pressed={d.gorunum === g} onClick={() => guncelle({ gorunum: g })} aria-label={`${ad} görünümü`}
                  className={`gecis flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded px-2.5 text-sm font-semibold ${d.gorunum === g ? "bg-ana text-ana-metin" : "text-soluk hover:text-lacivert"}`}>
                  <Ikon size={17} aria-hidden /><span className="hidden sm:inline" aria-hidden>{ad}</span></button>))}
            </div>
          </div>
          {/* Telefonda yatay kaydırma yerine alt satıra geçer: son çip kenarda “Y…” diye kesik görünüyordu */}
          <div role="group" aria-label="Tek dokunuş süzgeçler" className="mb-2 flex flex-wrap gap-x-2 gap-y-1 sm:mb-3 sm:gap-y-2">
            <button className="cip gecis disabled:opacity-60" aria-pressed={aday !== null && d.uygun} disabled={aday === null} title={aday === null ? "Önce puanınızı yazın" : "Geçen dönem en düşük puanı puanınıza eşit ya da altında olan kadrolar; nitelik şartlarına bakmaz"} onClick={() => guncelle({ uygun: !d.uygun })}>Puanıma uygun</button>
            <button className="cip gecis md:hidden" onClick={() => setSorgu(true)}><FileSearch size={16} aria-hidden />Nitelik kodu sorgula</button>
            <button className="cip gecis" aria-pressed={d.yalniz} onClick={() => guncelle({ yalniz: !d.yalniz })}>Yalnızca {sv.genel}<span className="hidden text-xs sm:inline"> (her {sv.ad.toLocaleLowerCase("tr")} mezunu)</span></button>
            <button className="cip gecis" aria-pressed={d.yds} onClick={() => guncelle({ yds: !d.yds })} disabled={!sozluk}>YDS şartlıları gizle</button>
          </div>
          {yersiz.length > 0 && <p role="status" className="mb-3 border-l-2 border-kehribar bg-kehribar-zemin p-3 text-sm">
            Seçili <span className="font-mono">{yersiz.join(", ")}</span> {yersiz.length > 1 ? "kodları" : "kodu"} {sv.ad.toLocaleLowerCase("tr")} kadrolarında geçmiyor; sonuçları daraltabilir.{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ kod: d.kod.filter((k) => !yersiz.includes(k)) })}>Bu {yersiz.length > 1 ? "kodları" : "kodu"} kaldır</button></p>}
          <div className="mb-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            <p className="text-base"><b data-sonuc className="font-mono text-lg">{veri ? sayi(sonuc.length) : "…"}</b> sonuç{/* Geniş ekranda açıklamanın yeri hep ayrılır: kayıtlı puanla açılışta sıralama düğmeleri kaymaz */}
              <span className={d.uygun && aday !== null ? "text-soluk" : "hidden sm:invisible sm:inline"} aria-hidden={!(d.uygun && aday !== null)}>{/* Üstteki sayaçla aynı sayılar: liste = tabanın üstünde olunanlar + karşılaştırılacak puanı olmayanlar */}
                {(() => { const acik = d.uygun && aday !== null; // kapalıyken aynı biçimde görünmez yer tutucu: puan yazılınca satır kaymaz
                  return <>: <b className="font-mono font-semibold text-zumrut-koyu">{acik ? sayi(dagilim.ust) : "000"}</b> kadro kodunda tabanın üstündesiniz{(!acik || dagilim.yok > 0) && <>, <b className="font-mono font-semibold">{acik ? sayi(dagilim.yok) : "000"}</b> kadro kodunun geçen dönem puanı yok</>}</>; })()}</span>
              {d.uygun && aday !== null && dagilim.alt > 0 && <>{" "}<button className="-my-2 inline-flex min-h-11 items-center text-sm text-lacivert underline underline-offset-4" onClick={() => guncelle({ uygun: false })}>Tabanı puanınızdan yüksek {sayi(dagilim.alt)} kadro kodu gizlendi; tümünü gösterin</button></>}</p>
            {/* Telefonda kısa “982 sonuç” ile aynı satırda (çipler iki satıra indi, ilk kart yukarıda kalsın); uzun puan özetinde alt satıra geçer */}
            <div className="flex min-w-[min(14rem,100%)] flex-1 gap-1.5 sm:w-auto sm:flex-none">
              <select aria-label="Sıralama ölçütü" className="min-h-11 min-w-0 flex-1 rounded-md border bg-kart px-2 text-base sm:flex-none" value={d.sira}
                onChange={(e) => { const s = e.target.value as SiraAnahtari; guncelle({ sira: s, yon: varsayilanYon(s) }); }}>
                {SIRALAR.map(([x, ad]) => <option key={x} value={x}>{ad}</option>)}
              </select>
              <button className="dg-sade min-w-0 px-3 text-left leading-tight" onClick={() => guncelle({ yon: d.yon === "artan" ? "azalan" : "artan" })} aria-label={`Sıralama yönü: ${yonEtiketi}. Değiştir`}>
                {d.yon === "artan" ? <ArrowUp size={16} aria-hidden /> : <ArrowDown size={16} aria-hidden />}<span className="text-xs sm:text-sm">{yonEtiketi}</span></button>
            </div>
          </div>
          {memurAranan && <p role="note" className="mb-3 mt-1 border-l-2 border-kehribar bg-kehribar-zemin p-3 text-sm">
            Aramadaki “memur” sözcüğü yalnızca <b>unvanda</b> aranır{(() => { const s = sonuc.filter((x) => x.istihdam !== "MEMUR").length; return s > 0 ? <>; bu {sayi(sonuc.length)} sonucun <b className="font-mono">{sayi(s)}</b> tanesi memur statüsünde değildir (sözleşmeli)</> : null; })()}. Kadronun statüsü “istihdam şekli”dir.{" "}
            <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => { guncelle({ q: d.q.split(/\s+/).filter((w) => sade(w) !== "memur").join(" "), ist: ["MEMUR"] }); sonucaGit(); }}>İstihdam şekli Memur olan kadroları gösterin</button></p>}
          {hata && !veri && <div role="alert" className="yuzey p-5"><p className="mb-3">Kadro verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p>
            <button className="dg-ana" onClick={() => { setHata(false); setDeneme((n) => n + 1); }}>Yeniden deneyin</button></div>}
          {!veri && !hata && <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2" aria-hidden>{Array.from({ length: 6 }, (_, i) => <li key={i} className="yuzey h-52 motion-safe:animate-pulse" />)}</ul>}
          {veri && sonuc.length > 0 && (d.gorunum === "tablo"
            ? <KadroTablosu satirlar={sonuc.slice(0, adet)} aday={aday} donem={d.donem} sira={d.sira} yon={d.yon} sirala={sirala} listeKodlari={listeKodlari} listeDolu={listeDolu} ac={ayrintiAc} />
            : <ul className="sonuc-izgara grid gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
                {sonuc.slice(0, adet).map((k, i) => <Fragment key={k.donem + k.kod}>
                  <KadroKarti k={k} aday={aday} listede={listeKodlari.has(k.kod)} listeDolu={listeDolu} ac={() => ayrintiAc(k)} soz={sozluk?.[k.donem]} />
                  {listeReklamSonrasi(i) && i < Math.min(adet, sonuc.length) - 1 && <AdSlot yer="liste" li />}
                </Fragment>)}
              </ul>)}
          {veri && !sonuc.length && <div data-bos className="yuzey flex flex-col items-start gap-4 p-5 sm:flex-row">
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
          <div ref={devamRef} aria-hidden />
          {sonuc.length > adet && <button className="dg-sade mt-3 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla göster ({sayi(sonuc.length - adet)} kaldı)</button>}
          {veri && d.donem === ACIK && <p className="mt-3 text-sm text-soluk">{donemAdi(ACIK)} puanları tercih süresi bittikten sonra açıklanır. Gösterilen puanlar {donemAdi(SONUC)} sonuçlarıdır ve garanti değildir.</p>}
          {veri && sonuc.length > 0 && <AdSlot yer="sonuc" />}
        </section>
        {yerAcik("yan") && <div className="reklam-sutun yazdirma hidden xl:block"><div className="sticky top-[calc(var(--cubuk,4rem)+1rem)]"><AdSlot yer="yan" /></div></div>}
      </div>

      {cekmece && <Pencere baslik="Filtreler" kapat={() => setCekmece(false)} alt={<>
        <button className="dg-sade" onClick={temizle}>Temizle</button>
        <button className="dg-ana flex-1" onClick={() => { setCekmece(false); sonucaGit(); }}><SlidersHorizontal size={18} aria-hidden />{sayi(sonuc.length)} sonucu göster</button></>}>
        {formu}</Pencere>}
      {sorgu && <Pencere baslik="Nitelik kodu sorgulama" kapat={() => setSorgu(false)} alt={
        <button className="dg-ana flex-1" onClick={() => { setSorgu(false); if (d.kod.length) sonucaGit(); }}>{d.kod.length ? `${d.kod.length} kodla ${sayi(sonuc.length)} sonucu göster` : "Kapat"}</button>}>
        <Suspense fallback={<PencereYukleniyor />}><NitelikSorgu seviye={seviye} /></Suspense></Pencere>}
      {acikKadro && tum && <Pencere genis baslik="Kadro ayrıntısı" kapat={ayrintiKapat}>
        <button className="dg -mt-2 mb-2 px-0 text-sm text-bronz underline underline-offset-4" onClick={ayrintiKapat}>← Listeye dön</button>
        <Suspense fallback={<PencereYukleniyor />}><KadroDetay k={acikKadro} aday={aday} tum={tum} ac={(k) => setD((o) => ({ ...o, ayrinti: k.kod }))} /></Suspense></Pencere>}
    </KodSecimi>
  );
}
