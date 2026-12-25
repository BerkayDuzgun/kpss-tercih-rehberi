"use client";
import { ArrowDown, Printer, Search, X } from "@/components/Ikon";
import { YenidenDene } from "./YenidenDene";
import { AdSlot } from "./AdSlot";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { TERCIH_SINIRI, depodanOku, puanYaz, useListe, yaz } from "@/lib/store";
import { liste, useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { ACIK, SEVIYE, SEVIYELER, SONUC, donemAdi, kadrolar, okunur, puanDurumu, puanOku, sade, sayi, taban, type Kadro, type Seviye } from "@/lib/veri";
import { belgeSayimi, programIndeksi, puanaGoreSirala, robot, type Profil, type ProgramKaydi, type RobotSatiri, type Sart } from "@/lib/robot";
import { KadroDetay } from "./KadroAyrinti";
import { KadroKarti } from "./KadroSatiri";
import { useSozluk } from "./Kodlar";
import { Pencere } from "./Pencere";

type Cinsiyet = "erkek" | "kadin" | null;
type Sekme = "uygun" | "sartli";
/** Ekranın tamamı adres çubuğunda: /kadro-robotu/?d=lisans&p=isletme,iktisat&cins=kadin&b=6506&il=ANKARA&puan=82,5&ayrinti=302012999 */
interface Durum { d: Seviye; p: string[]; genel: boolean; cins: Cinsiyet; b: string[]; il: string[]; puan: string; sekme: Sekme; ayrinti: string | null }
const VARSAYILAN: Durum = { d: "lisans", p: [], genel: true, cins: null, b: [], il: [], puan: "", sekme: "uygun", ayrinti: null };
const seviyeMi = (x: unknown): x is Seviye => (SEVIYELER as readonly unknown[]).includes(x);
const kayitliPuan = (s: Seviye) => {
  const p = depodanOku<Partial<Record<Seviye, number>>>("puan", {})[s];
  return p == null ? "" : String(p).replace(".", ",");
};
const KODLAYICI: UrlKodlayici<Durum> = {
  yaz: (d) => ({
    d: d.d, p: d.p, genel: d.genel ? undefined : "0", cins: d.cins ?? undefined, b: d.b, il: d.il,
    puan: puanOku(d.puan) === null ? undefined : String(puanOku(d.puan)), sekme: d.sekme === "sartli" ? "sartli" : undefined,
    ayrinti: d.ayrinti ?? undefined,
  }),
  oku: (p, v) => {
    const s = p.get("d"), d = seviyeMi(s) ? s : depodanOku<Seviye>("seviye", v.d);
    const c = p.get("cins"), pu = p.get("puan"), ay = p.get("ayrinti");
    return {
      d, p: liste(p, "p").map(sade), genel: p.get("genel") !== "0", cins: c === "erkek" || c === "kadin" ? c : null,
      b: liste(p, "b").filter((k) => /^\d{4}$/.test(k)), il: liste(p, "il"),
      puan: pu !== null && puanOku(pu) !== null ? pu.replace(".", ",") : kayitliPuan(d), sekme: p.get("sekme") === "sartli" ? "sartli" : "uygun",
      ayrinti: ay && /^\d{6,12}$/.test(ay) ? ay : null,
    };
  },
};
const SAYFA = 24;
const BELGE_SAYFA = 8;
const tr = new Intl.Collator("tr").compare; // localeCompare her çağrıda ayar kurar; binlerce karşılaştırmada çok yavaş
const cevir = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
const eslesir = (metin: string, q: string) => sade(q).split(" ").filter(Boolean).every((w) => metin.includes(w));
const TUR_ADI: Record<Sart["tur"], string> = { cinsiyet: "Cinsiyet", bilgi: "Bilgi", yds: "Yabancı dil", belge: "Belge", ozel: "Özel şart", diger: "Şart" };

/** Program arama kutusu: Türkçe harfsiz yazıma dayanıklı, klavyeyle gezilebilir liste */
function ProgramSecici({ secenekler, secili, sec, duzey }: { secenekler: (ProgramKaydi & { n: number; ara: string })[]; secili: string[]; sec: (a: string) => void; duzey: string }) {
  const [q, setQ] = useState("");
  const [acik, setAcik] = useState(false);
  const [aktif, setAktif] = useState(0);
  const kimlik = useId();
  const sonuc = useMemo(() => {
    const l = secenekler.filter((x) => !secili.includes(x.anahtar) && (!q.trim() || eslesir(x.ara, q)));
    // Adı aynen yazılan program önce gelsin: “işletme” yazana ilk öneri “İşletme Bilgi Yönetimi” oluyordu
    const s = sade(q).trim(), derece = (x: { ara: string }) => (x.ara === s ? 0 : x.ara.startsWith(s) ? 1 : 2);
    // Açık kadrosu olmayan programlar sona: “bilgisayar prog” yazana ilk öneri “Bilgisayar · 0 kadro” oluyordu
    if (s) l.sort((a, b) => Number(a.n === 0) - Number(b.n === 0) || derece(a) - derece(b));
    return l.slice(0, 40);
  }, [secenekler, secili, q]);
  // Seçimden sonra liste kapanır (açık kalınca alttaki “uygun kadroları görün” düğmesini örtüyordu); telefonda klavye de iner
  const al = (x: ProgramKaydi) => {
    sec(x.anahtar); setQ(""); setAktif(0); setAcik(false);
    if (matchMedia("(max-width: 47.99rem)").matches && document.activeElement instanceof HTMLElement) document.activeElement.blur();
  };
  return (
    <div className="relative scroll-mt-2" data-program>
      <label htmlFor={`${kimlik}-g`} className="block text-sm font-semibold">Mezun olduğunuz {duzey === "ortaogretim" ? "alan veya dal" : "program"}</label>
      <div className="relative mt-1">
        <Search size={18} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
        <input id={`${kimlik}-g`} className="alan pl-9" role="combobox" enterKeyHint="search" aria-expanded={acik && sonuc.length > 0} aria-controls={`${kimlik}-l`} aria-autocomplete="list"
          aria-activedescendant={acik && sonuc[aktif] ? `${kimlik}-${aktif}` : undefined} autoComplete="off" value={q}
          placeholder={duzey === "ortaogretim" ? "ör. muhasebe, bilişim" : "ör. işletme, hemşirelik"}
          onChange={(e) => { setQ(e.target.value); setAcik(true); setAktif(0); }} onFocus={(e) => {
            setAcik(true);
            // Telefonda kutu ekranın altında kalıyor, öneri listesi klavyenin arkasında görünmüyordu: kutuyu yukarı al
            if (matchMedia("(max-width: 47.99rem)").matches) { const el = e.currentTarget.closest("[data-program]"); setTimeout(() => el?.scrollIntoView({ block: "start", behavior: "auto" }), 50); }
          }}
          onBlur={() => setTimeout(() => setAcik(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") { e.preventDefault(); setAcik(true); setAktif((i) => Math.min(i + 1, sonuc.length - 1)); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setAktif((i) => Math.max(i - 1, 0)); }
            else if (e.key === "Enter" && acik && sonuc[aktif]) { e.preventDefault(); al(sonuc[aktif]); }
            else if (e.key === "Escape") setAcik(false);
          }} />
      </div>
      {acik && sonuc.length > 0 && (
        <ul id={`${kimlik}-l`} role="listbox" aria-label="Programlar" className="absolute z-30 mt-1 max-h-80 w-full overflow-y-auto rounded-md border border-cizgi-koyu bg-kart">
          {sonuc.map((x, i) => (
            <li key={x.anahtar} id={`${kimlik}-${i}`} role="option" aria-selected={i === aktif}
              className={`flex min-h-11 cursor-pointer items-center justify-between gap-2 border-b border-cizgi px-3 py-1.5 text-sm last:border-b-0 ${i === aktif ? "bg-kart-2" : ""}`}
              onMouseDown={(e) => { e.preventDefault(); al(x); }} onMouseEnter={() => setAktif(i)}>
              <span className="min-w-0">{x.ad}</span>
              <span className="shrink-0 font-mono text-xs text-soluk">{sayi(x.n)} kadro kodu</span>
            </li>))}
        </ul>)}
      {acik && q.trim() && sonuc.length === 0 && <p className="mt-1 text-sm text-soluk" role="status">Bu adla eşleşen program bulunamadı. Adın bir bölümünü yazmayı deneyin.</p>}
    </div>
  );
}

function SatirEki({ s, sekme }: { s: RobotSatiri<Kadro>; sekme: Sekme }) {
  const { u } = s;
  return (
    <div className="rounded-b-lg border border-t-0 border-cizgi bg-kart-2 px-3 py-2 text-sm">
      {u.eslesen.length > 0 && <p><span className="etiket mr-1.5">Eşleşen kod</span><span className="font-mono font-semibold">{u.eslesen.join(", ")}</span></p>}
      {u.ogrenimBelirsiz && <p className="text-kehribar">Öğrenim şartı kodla belirtilmemiş; kılavuzdaki özel şartlara bakın.</p>}
      {sekme === "sartli" && u.onaysiz.length > 0 && <>
        <p className="etiket mt-1.5">Doğrulamanız gerekenler</p>
        <ul className="mt-1 space-y-1">
          {u.onaysiz.map((x) => <li key={x.kod} className="leading-snug"><span className="font-mono font-semibold">{x.kod}</span> <span className="text-soluk">{TUR_ADI[x.tur]}:</span> {x.metin || "açıklama bulunamadı"}</li>)}
        </ul></>}
      {u.bilgi.length > 0 && <p className="mt-1 text-soluk"><span className="etiket mr-1.5">Bilgi, şart değil</span>{u.bilgi.map((x) => `${x.kod}: ${x.metin}`).join(" ")}</p>}
    </div>
  );
}

export function KadroRobotu() {
  const [d, setD] = useUrlDurum(VARSAYILAN, KODLAYICI);
  const guncelle = (x: Partial<Durum>) => setD((o) => ({ ...o, ...x }));
  const { sozluk, hata: sozlukHata } = useSozluk();
  const [tum, setTum] = useState<Kadro[] | null>(null);
  const [hata, setHata] = useState(false);
  const [adet, setAdet] = useState(SAYFA);
  const [belgeAra, setBelgeAra] = useState("");
  const [belgeHepsi, setBelgeHepsi] = useState(false);
  const itildi = useRef(false); // ayrıntı bu sayfada geçmişe eklendiyse kapatırken geri gidilir
  const listeKayit = useListe();
  const sv = SEVIYE[d.d];
  const aday = puanOku(d.puan);

  useEffect(() => {
    let canli = true;
    setTum(null); setHata(false);
    kadrolar(d.d).then((v) => canli && setTum(v), () => canli && setHata(true));
    return () => { canli = false; };
  }, [d.d]);
  useEffect(() => setAdet(SAYFA), [d.d, d.p, d.genel, d.cins, d.b, d.il, d.sekme]);
  useEffect(() => {
    const geri = () => { itildi.current = false; };
    window.addEventListener("popstate", geri);
    return () => window.removeEventListener("popstate", geri);
  }, []);

  const acikVeri = useMemo(() => tum?.filter((k) => k.donem === ACIK) ?? null, [tum]);

  const secenekler = useMemo(() => {
    if (!sozluk || !acikVeri) return [];
    const ix = programIndeksi(sozluk, ACIK, d.d);
    // Ters dizin (kod → kadro sıraları): çok kodlu her program için tüm kadroları yeniden taramak açılışta en uzun görevdi
    const kodaGore = new Map<string, number[]>();
    acikVeri.forEach((k, i) => { for (const n of new Set(k.nitelik)) { const l = kodaGore.get(n); if (l) l.push(i); else kodaGore.set(n, [i]); } });
    return [...ix.values()].map((x) => {
      let n: number;
      if (x.kodlar.length === 1) n = kodaGore.get(x.kodlar[0]!)?.length ?? 0;
      else { const s = new Set<number>(); for (const c of x.kodlar) for (const i of kodaGore.get(c) ?? []) s.add(i); n = s.size; }
      return { ...x, n, ara: x.anahtar };
    }).sort((a, b) => b.n - a.n || tr(a.ad, b.ad));
  }, [sozluk, acikVeri, d.d]);
  const adlar = useMemo(() => new Map(secenekler.map((x) => [x.anahtar, x.ad])), [secenekler]);

  const profil: Profil = useMemo(() => ({ seviye: d.d, programlar: d.p, genelKabul: d.genel, cinsiyet: d.cins, belgeler: d.b, il: d.il }), [d.d, d.p, d.genel, d.cins, d.b, d.il]);
  const secimVar = d.p.length > 0 || d.genel;
  const sonuc = useMemo(() => {
    if (!sozluk || !acikVeri || !secimVar) return null;
    const r = robot(acikVeri, profil, sozluk);
    const sirala = (l: RobotSatiri<Kadro>[]) => puanaGoreSirala(l, (x) => taban(x.k), aday);
    return { uygun: sirala(r.uygun), sartli: sirala(r.sartli) };
  }, [sozluk, acikVeri, profil, secimVar, aday]);
  /** İl seçeneklerindeki sayı: program seçiliyse o ilde başvurabileceğiniz (doğrudan + şartlı) kadro satırı; seçince çıkan sonuçla aynı */
  const iller = useMemo(() => {
    const m = new Map<string, number>();
    const kaynak = sozluk && acikVeri && secimVar ? (() => { const r = robot(acikVeri, { ...profil, il: [] }, sozluk); return [...r.uygun, ...r.sartli].map((x) => x.k); })() : acikVeri ?? [];
    for (const k of kaynak) m.set(k.il, (m.get(k.il) ?? 0) + 1);
    return [...m.keys()].sort(tr).map((il) => ({ il, n: m.get(il) ?? 0 }));
  }, [acikVeri, sozluk, secimVar, profil]);
  const belgeler = useMemo(() => (sozluk && acikVeri && secimVar ? belgeSayimi(acikVeri, profil, sozluk) : []), [sozluk, acikVeri, profil, secimVar]);

  const seviyeSec = (s: Seviye) => { yaz("seviye", s); guncelle({ d: s, p: [], b: [], puan: kayitliPuan(s) }); };
  const puanDegis = (v: string) => { guncelle({ puan: v }); puanYaz(d.d, puanOku(v)); };
  const liste_ = sonuc ? sonuc[d.sekme] : [];
  const ustunde = sonuc ? sonuc.uygun.filter((x) => puanDurumu(x.k, aday)?.durum === "ustunde").length : 0;
  const kadroToplam = sonuc ? sonuc.uygun.reduce((t, x) => t + x.k.adet, 0) : 0;
  const listeKodlari = useMemo(() => new Set(listeKayit.map((x) => x.kod)), [listeKayit]);
  const listeDolu = listeKayit.length >= TERCIH_SINIRI;
  const gorunenBelge = belgeler.filter((x) => !belgeAra.trim() || eslesir(sade(`${x.kod} ${x.metin}`), belgeAra));
  const belgeGoster = belgeHepsi || belgeAra.trim() ? gorunenBelge : gorunenBelge.slice(0, BELGE_SAYFA);
  const acikKadro = d.ayrinti && tum ? tum.find((k) => k.kod === d.ayrinti && k.donem === ACIK) ?? tum.find((k) => k.kod === d.ayrinti) ?? null : null;
  const ayrintiAc = (k: Kadro) => {
    if (!d.ayrinti || !acikKadro) {
      // Geri tuşu ayrıntıyı kapatsın: güncel durumu adrese yaz, ayrıntılı adresi yeni kayıt olarak ekle
      const q = new URLSearchParams();
      for (const [a, v] of Object.entries(KODLAYICI.yaz({ ...d, ayrinti: null }))) { const x = Array.isArray(v) ? v.join(",") : v; if (x) q.set(a, x); }
      const yol = location.pathname, once = q.toString().replaceAll("%2C", ",");
      history.replaceState(history.state, "", once ? `${yol}?${once}` : yol);
      q.set("ayrinti", k.kod);
      history.pushState(history.state, "", `${yol}?${q.toString().replaceAll("%2C", ",")}`);
      itildi.current = true;
    }
    guncelle({ ayrinti: k.kod });
  };
  const ayrintiKapat = () => {
    if (itildi.current) { itildi.current = false; history.back(); } else guncelle({ ayrinti: null });
  };
  const cinsAdi = d.cins === "erkek" ? "Erkek" : d.cins === "kadin" ? "Kadın" : "Belirtilmedi";

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 py-4 md:grid md:grid-cols-[20rem_minmax(0,1fr)] md:gap-6 md:py-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <section aria-labelledby="robot-girdi" className="yazdirma min-w-0">

          <div className="yuzey space-y-5 p-4">
            <h2 id="robot-girdi" className="border-b border-cizgi pb-2 text-base font-semibold text-lacivert">Bilgileriniz</h2>
            <div>
              <p className="mb-1 text-sm font-semibold">Öğrenim düzeyi</p>
              <div role="group" aria-label="Öğrenim düzeyi ve puan türü" className="grid grid-cols-3 gap-1 rounded-lg bg-kart p-1 ring-1 ring-cizgi">
                {SEVIYELER.map((s) => (
                  <button key={s} aria-pressed={d.d === s} onClick={() => seviyeSec(s)}
                    className={`gecis flex min-h-12 flex-col items-center justify-center rounded-md px-1 text-sm leading-tight font-semibold ${d.d === s ? "bg-ana text-ana-metin" : "text-soluk hover:bg-kart-2 hover:text-lacivert"}`}>
                    {SEVIYE[s].ad} <span className="font-mono text-xs font-medium">KPSS{SEVIYE[s].puan}</span></button>))}
              </div>
            </div>

            <div>
              <ProgramSecici secenekler={secenekler} secili={d.p} sec={(a) => guncelle({ p: cevir(d.p, a) })} duzey={d.d} />
              {!sozluk && !sozlukHata && <p className="js-gerek mt-1 text-sm text-soluk">Program listesi yükleniyor…</p>}
              {sozlukHata && <div role="alert" className="mt-1 text-sm text-kehribar"><p>Nitelik kodu listesi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p><YenidenDene /></div>}
              {d.p.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Seçili programlar">
                {d.p.map((a) => (
                  <button key={a} className="cip cip-giris" aria-pressed="true" onClick={() => guncelle({ p: d.p.filter((x) => x !== a) })} aria-label={`${adlar.get(a) ?? a} seçimini kaldır`}>
                    <span className="min-w-0">{adlar.get(a) ?? a}</span><X size={15} aria-hidden className="shrink-0" /></button>))}
              </div>}
              {/* Telefonda sonuçlar formun ~2.500 px altında: seçim yapılınca tek dokunuşla oraya gidilir */}
              {d.p.length > 0 && sonuc && <a href="#robot-sonuc" className="dg-ana mt-3 w-full md:hidden"
                onClick={(e) => { e.preventDefault(); document.getElementById("robot-sonuc-ozet")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }}>
                {sayi(sonuc.uygun.length)} uygun kadroyu görün<ArrowDown size={18} aria-hidden /></a>}
              {d.d === "ortaogretim" && <p className="mt-1.5 text-xs text-soluk">Dalınızı seçerseniz alanınızın tüm dallarına açık kadrolar da eklenir.</p>}
            </div>

            <label className="flex min-h-11 items-start gap-2.5 text-sm">
              <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--ana)]" checked={d.genel} onChange={(e) => guncelle({ genel: e.target.checked })} />
              <span>Her {sv.ad.toLocaleLowerCase("tr")} mezununa açık kadroları (<span className="font-mono">{sv.genel}</span>) da göster</span>
            </label>

            <fieldset>
              <legend className="text-sm font-semibold">Cinsiyet</legend>
              <div className="mt-1 flex flex-wrap gap-x-5">
                {([[null, "Belirtmek istemiyorum"], ["kadin", "Kadın"], ["erkek", "Erkek"]] as const).map(([v, ad]) => (
                  <label key={ad} className="flex min-h-11 items-center gap-2 text-sm">
                    <input type="radio" name="cinsiyet" className="size-5 shrink-0 accent-[var(--ana)]" checked={d.cins === v} onChange={() => guncelle({ cins: v })} />{ad}</label>))}
              </div>
              <p className="text-xs text-soluk">Yalnızca cinsiyet şartı olan kadroları ayırmak için kullanılır; hiçbir yere kaydedilmez.</p>
            </fieldset>

            <label className="block text-sm font-semibold">KPSS{sv.puan} puanınız
              <input className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="84,65" value={d.puan}
                aria-describedby="robot-puan-not" onChange={(e) => puanDegis(e.target.value.replace(/[^\d.,]/g, "").slice(0, 9))} />
              <span id="robot-puan-not" className={`mt-1 block text-xs font-normal ${d.puan && aday === null ? "text-kehribar" : "text-soluk"}`}>
                {d.puan && aday === null ? "Puanı 50 ile 100 arasında yazın (ör. 84,65)." : `Geçen dönemin (${donemAdi(SONUC)}) en düşük puanıyla karşılaştırılır; yalnızca bu cihazda saklanır.`}</span>
            </label>

            <div>
              <label className="block text-sm font-semibold">İl <span className="text-xs font-normal text-soluk">· <span className="font-mono">{sayi(iller.length)}</span> il</span>
                <select className="alan mt-1 font-normal" value="" onChange={(e) => e.target.value && guncelle({ il: cevir(d.il, e.target.value) })}>
                  <option value="">{d.il.length ? "Başka il ekleyin" : "Tüm iller"}</option>
                  {iller.filter((x) => !d.il.includes(x.il)).map((x) => <option key={x.il} value={x.il}>{okunur(x.il)} ({sayi(x.n)})</option>)}
                </select></label>
              {d.il.length > 0 && <div className="mt-2 flex flex-wrap gap-1.5">{d.il.map((x) => (
                <button key={x} className="cip cip-giris" aria-pressed="true" onClick={() => guncelle({ il: d.il.filter((y) => y !== x) })} aria-label={`${okunur(x)} ilini kaldır`}>{okunur(x)}<X size={15} aria-hidden /></button>))}</div>}
            </div>

            <fieldset>
              <legend className="text-sm font-semibold">Belgeleriniz ve şartlarınız</legend>
              <p className="mt-0.5 text-xs text-soluk">Uygun kadrolarınızda (her mezuna açık kadrolar dahil) geçen şartlar, en sık görülen önce. Karşıladıklarınızı işaretleyin; işaretlenmeyenler “şartlı” listede kalır. “Bakınız” diye başlayan şartların ayrıntısı tercih kılavuzunun “Başvurma Özel Şartları” bölümündedir; ÖSYM’nin kod listesinde yalnızca başlığı yer alır.</p>
              {!secimVar ? <p className="mt-2 text-sm text-soluk">Önce programınızı seçin.</p>
                : belgeler.length === 0 ? <p className={`mt-2 text-sm text-soluk ${sonuc ? "" : "js-gerek"}`}>{sonuc ? "Uygun kadrolarınızda ek şart yok." : "Yükleniyor…"}</p>
                : <>
                  {belgeler.length > BELGE_SAYFA && <label className="relative mt-2 block"><span className="sr-only">Şartlarda ara</span>
                    <Search size={16} aria-hidden className="absolute top-1/2 left-3 -translate-y-1/2 text-soluk" />
                    <input className="alan pl-9" type="search" enterKeyHint="search" placeholder="Şart ara (ör. sürücü, YDS)" value={belgeAra} onChange={(e) => setBelgeAra(e.target.value)} /></label>}
                  <ul className="mt-2 divide-y divide-cizgi border-y border-cizgi">
                    {belgeGoster.map((x) => (
                      <li key={x.kod}><label className="flex min-h-11 cursor-pointer items-start gap-2.5 py-2 text-sm">
                        <input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-[var(--ana)]" checked={d.b.includes(x.kod)} onChange={() => guncelle({ b: cevir(d.b, x.kod) })} />
                        <span className="min-w-0 flex-1 leading-snug"><span className="font-mono font-semibold">{x.kod}</span> <span className="etiket">{TUR_ADI[x.tur]}</span><br />{x.metin}</span>
                        <span className="shrink-0 font-mono text-xs text-soluk">{sayi(x.sayi)}<span className="sr-only"> kadroda</span></span></label></li>))}
                  </ul>
                  {!belgeAra.trim() && gorunenBelge.length > BELGE_SAYFA && <button className="dg-sade mt-2 w-full" onClick={() => setBelgeHepsi((v) => !v)}>
                    {belgeHepsi ? "Daha az göster" : `Tümünü göster (${sayi(gorunenBelge.length)})`}</button>}
                  {belgeAra.trim() && gorunenBelge.length === 0 && <p className="mt-2 text-sm text-soluk">Eşleşen şart yok.</p>}
                </>}
            </fieldset>
          </div>
        </section>

        <section aria-labelledby="robot-sonuc" className="mt-6 min-w-0 md:mt-0">
          <h2 id="robot-sonuc" className="sr-only">Sonuçlar</h2>
          <p className="mb-3 border-l-2 border-kehribar bg-kehribar-zemin px-3 py-2 text-sm">Sonuçlar nitelik kodu metinlerinden otomatik türetilir; başvurmadan önce kılavuzdaki kesin şartları okuyun.</p>

          <div className="mb-3 hidden text-sm print:block">
            <p><b>Düzey:</b> {sv.ad} (KPSS{sv.puan}) · <b>Puan:</b> {aday === null ? "—" : d.puan} · <b>Cinsiyet:</b> {cinsAdi}</p>
            <p><b>Program:</b> {d.p.map((a) => adlar.get(a) ?? a).join("; ") || "—"}{d.genel ? ` · ${sv.genel} dahil` : ""}</p>
            <p><b>İl:</b> {d.il.join(", ") || "Tümü"} · <b>Onaylanan şartlar:</b> {d.b.join(", ") || "—"}</p>
          </div>

          <div id="robot-sonuc-ozet" className="yuzey mb-4 scroll-mt-2 p-4 md:p-5" aria-live="polite" aria-atomic="true">
            {hata ? <div className="text-sm"><p>Kadro verisi yüklenemedi. Bağlantınızı kontrol edip yeniden deneyin.</p><YenidenDene /></div>
              : !sonuc ? <p className={`text-sm text-soluk ${secimVar ? "js-gerek" : ""}`}>{secimVar ? "Kadrolar yükleniyor…" : "Mezun olduğunuz programı seçin; başvurabileceğiniz kadrolar burada listelenir."}</p>
              : <>
                <p className="text-sm text-soluk">{donemAdi(ACIK)} kadroları</p>
                <p className="mt-1 flex flex-wrap items-baseline gap-x-3"><b className="font-mono text-4xl leading-none font-semibold text-lacivert sm:text-5xl">{sayi(sonuc.uygun.length)}</b>
                  <span className="text-base leading-snug md:text-lg">kadro satırına doğrudan başvurabilirsiniz <span className="text-soluk">(<span className="font-mono">{sayi(kadroToplam)}</span> kadro)</span></span></p>
                <p className="mt-2 text-sm"><b className="font-mono">{sayi(sonuc.sartli.length)}</b> satır şartlı.
                  {aday !== null ? <> Puanınız <b className="font-mono">{sayi(ustunde)}</b> satırda geçen dönem tabanının üstünde.</> : <span className="text-soluk"> Puanınızı yazınca geçen dönem tabanıyla karşılaştırılır.</span>}</p>
              </>}
          </div>

          {sonuc && <div className="mb-3 flex flex-wrap items-end justify-between gap-2 border-b border-cizgi-koyu">
            <div role="group" aria-label="Sonuç listesi" className="flex">
              {([["uygun", "Başvurabilecekleriniz", sonuc.uygun.length], ["sartli", "Şartlı", sonuc.sartli.length]] as const).map(([s, ad, n]) => (
                <button key={s} aria-pressed={d.sekme === s} onClick={() => guncelle({ sekme: s })}
                  className={`gecis -mb-px min-h-11 border-b-[3px] px-2.5 text-sm font-semibold sm:px-3 sm:text-base ${d.sekme === s ? "border-lacivert text-lacivert" : "border-transparent text-soluk hover:text-lacivert"}`}>
                  {ad} <span className="font-mono text-xs">{sayi(n)}</span></button>))}
            </div>
            <button className="yazdirma dg mb-1 px-2 text-sm text-lacivert" onClick={() => window.print()}><Printer size={17} aria-hidden />Yazdır</button>
          </div>}

          {sonuc && <div>
            {d.sekme === "sartli" && sonuc.sartli.length > 0 && <p className="mb-3 text-sm text-soluk">Bu kadrolarda öğreniminiz uyuyor, ancak aşağıda listelenen şartları karşıladığınızı doğrulamanız gerekir. Karşıladıklarınızı “Belgeleriniz ve şartlarınız” bölümünde işaretleyin.</p>}
            {aday !== null && liste_.length > 0 && <p className="mb-2 text-xs text-soluk">{liste_.some((x) => puanDurumu(x.k, aday)?.durum === "ustunde") ? "Sıra: önce puanınızın geçen dönem tabanını aştığı kadrolar (tabanı puanınıza en yakın önce), sonra tabanı puanınızdan yüksek olanlar, en sonda geçen dönem karşılığı olmayanlar." : "Puanınız bu kadroların hiçbirinde geçen dönem tabanını aşmıyor. Sıra: tabanı puanınıza en yakın olan önce, en sonda geçen dönem karşılığı olmayanlar."}</p>}
            {liste_.length === 0
              ? <p className="yuzey p-4 text-sm">{d.sekme === "uygun" ? "Seçimlerinize göre doğrudan başvurabileceğiniz kadro yok." : "Şartlı kadro yok."}
                {d.sekme === "uygun" && sonuc.sartli.length > 0 && <> <button className="-my-3 min-h-11 font-semibold text-lacivert underline underline-offset-4" onClick={() => guncelle({ sekme: "sartli" })}>Şartlı {sayi(sonuc.sartli.length)} kadroya bakın</button></>}</p>
              : <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-1 xl:grid-cols-2">
                {liste_.slice(0, adet).map((x) => (
                  <li key={x.k.kod} className="flex min-w-0 flex-col">
                    <ul className="flex min-w-0 flex-1 flex-col [&>li]:flex-1 [&>li]:rounded-b-none">
                      <KadroKarti k={x.k} aday={aday} listede={listeKodlari.has(x.k.kod)} listeDolu={listeDolu} ac={() => ayrintiAc(x.k)} soz={sozluk?.[x.k.donem]} />
                    </ul>
                    <SatirEki s={x} sekme={d.sekme} />
                  </li>))}
              </ul>}
            {liste_.length > adet && <button className="yazdirma dg-sade mt-3 w-full" onClick={() => setAdet((n) => n + SAYFA)}>Daha fazla göster ({sayi(liste_.length - adet)} kaldı)</button>}
            <p className="mt-3 text-sm text-soluk">{donemAdi(ACIK)} puanları tercih süresi bittikten sonra açıklanır. Karşılaştırma, aynı kurum, unvan, il ve bölüm kodlarındaki {donemAdi(SONUC)} en düşük puanıyladır (≈ işaretliler yalnızca kurum, unvan ve ile göre eşleşir) ve garanti değildir.</p>
            {liste_.length > 0 && <AdSlot yer="sonuc" />}
          </div>}
        </section>
      </div>
      {acikKadro && tum && <Pencere genis baslik="Kadro ayrıntısı" kapat={ayrintiKapat}>
        <KadroDetay k={acikKadro} aday={aday} tum={tum} ac={(k) => guncelle({ ayrinti: k.kod })} /></Pencere>}
    </>
  );
}
