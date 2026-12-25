"use client";
import { KILAVUZ_DONEM_AD, SINAV_YILI } from "@/lib/donem";
// KPSS net → standart değer hesaplayıcı. Net canlı hesaplanır; z, ağırlıklı değer ve "1 net" karşılaştırması
// public/data/hesap.json'daki ÖSYM ortalama/standart sapmalarıyla yapılır. 100'lük puan tahmini PUAN_TAHMINI ile kapalıdır. Tüm girişler adres çubuğundadır: /puan-hesapla/?d=lisans&gy=40-8&gk=35-10
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Printer, Save, Trash2 } from "@/components/Ikon";
import {
  DENEME_ANAHTARI, DENEME_SINIRI, EN_AZ_NET, KILAVUZ_SORU, HESAP_VAR, PUAN_TAHMINI, PUAN_TAHMINI_YOK, SEVIYE_ADI, SEVIYE_PUAN, TESTLER, TEST_ADI,
  YANLIS_BOLENI, agirlikliZ, birNetDegeri, birNetKarsilastir, bos, denemeEkle, denemeleriCoz, denemeSil, dyOku, hesapVerisiMi, net,
  olcekVar, puanHesapla, seviyeMi, toplamNet, trendNoktalari, zDegerleri,
  type Deneme, type HesapSeviye, type HesapVerisi, type PuanTuruKatsayi, type TestKodu,
} from "@/lib/hesap";
import { useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { depodanOku, puanYaz, usePuanlar } from "@/lib/store";
import { puanOku } from "@/lib/bicim";
import { ilkBoyama, veriAdresi } from "@/lib/veri";

const SEVIYELER: HesapSeviye[] = ["lisans", "onlisans", "ortaogretim"];
interface Girdi { d: string; y: string }
interface Durum { d: HesapSeviye; gy: Girdi; gk: Girdi }
const BOS_GIRDI: Girdi = { d: "", y: "" };
const VARSAYILAN: Durum = { d: "lisans", gy: BOS_GIRDI, gk: BOS_GIRDI };

const girdiYaz = (g: Girdi) => (g.d || g.y ? `${g.d || 0}-${g.y || 0}` : undefined);
const girdiOku = (s: string | null): Girdi => { const x = dyOku(s); return x ? { d: String(x.d), y: String(x.y) } : BOS_GIRDI; };
const KODLAYICI: UrlKodlayici<Durum> = {
  yaz: (d) => ({ d: d.d, gy: girdiYaz(d.gy), gk: girdiYaz(d.gk) }),
  oku: (p, v) => {
    const s = p.get("d"), kayitli = depodanOku<string>("seviye", v.d);
    return { d: seviyeMi(s) ? s : seviyeMi(kayitli) ? kayitli : v.d, gy: girdiOku(p.get("gy")), gk: girdiOku(p.get("gk")) };
  },
};
const tam = (s: string) => (s === "" ? 0 : Number(s));
/**
 * Soru sayısı bilinmeyen düzeylerde (ön lisans, ortaöğretim) test başına üst sınır.
 * Lisans için 60 soru 2026-KPSS Lisans Kılavuzu madde 3.1'de (s. 16) yazılıdır (KILAVUZ_SORU);
 * ön lisans/ortaöğretim kılavuzu arşivimizde olmadığından orada bu değer bir varsayımdır.
 */
const VARSAYILAN_SORU = 60;
const sinirIcinde = (g: Girdi, soru: number | null) => tam(g.d) + tam(g.y) <= (soru ?? VARSAYILAN_SORU);

/* --- Deneme deposu: kpss:denemeler (store.ts ile aynı desen, ayrı anahtar) --- */
const dinleyen = new Set<() => void>();
let onbellek: { ham: string | null; l: Deneme[] } = { ham: null, l: [] };
const BOS_LISTE: Deneme[] = [];
function denemeOku(): Deneme[] {
  let ham: string | null;
  try { ham = localStorage.getItem(DENEME_ANAHTARI); } catch { return onbellek.l; }
  if (ham === onbellek.ham) return onbellek.l;
  onbellek = { ham, l: denemeleriCoz(ham) };
  return onbellek.l;
}
function denemeYaz(l: Deneme[]) {
  const ham = JSON.stringify(l);
  try { localStorage.setItem(DENEME_ANAHTARI, ham); } catch { /* gizli mod: yalnızca bellekte */ }
  onbellek = { ham, l };
  dinleyen.forEach((f) => f());
}
function abone(f: () => void) {
  dinleyen.add(f);
  window.addEventListener("storage", f);
  return () => { dinleyen.delete(f); window.removeEventListener("storage", f); };
}
const useDenemeler = () => useSyncExternalStore(abone, denemeOku, () => BOS_LISTE);

/* --- Biçim --- */
const netYaz = (n: number | null) => (n === null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const puanYazi = (n: number | null) => (n === null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 5 }));
const zYaz = (n: number | null) => (n === null ? "—" : n.toLocaleString("tr-TR", { minimumFractionDigits: 3, maximumFractionDigits: 3, signDisplay: "exceptZero" }));
const ondalik = (n: number, b = 5) => n.toLocaleString("tr-TR", { minimumFractionDigits: b, maximumFractionDigits: b });
const SAYISAL_KAYNAK = `ÖSYM, ${SINAV_YILI}-KPSS Lisans Sınavı Sonuçlarına İlişkin Sayısal Bilgiler, Tablo 2 (s. 2)`;
const kisaTarih = (s: string) => new Date(s).toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "2-digit" });

function Kaynak({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-xs leading-snug text-soluk"><span className="etiket mr-1">Kaynak</span>{children}</p>;
}

function TestGirdisi({ k, g, soru, bolen, degis }: { k: TestKodu; g: Girdi; soru: number | null; bolen: number; degis: (g: Girdi) => void }) {
  const id = useId();
  const n = net(tam(g.d), tam(g.y), soru, bolen);
  const b = bos(tam(g.d), tam(g.y), soru);
  const asim = !sinirIcinde(g, soru);
  const temizle = (s: string) => s.replace(/\D/g, "").slice(0, 3);
  return (
    <fieldset className="yuzey min-w-0 p-4">
      <legend className="sr-only">{TEST_ADI[k]}</legend>
      <p aria-hidden className="text-base font-semibold text-lacivert">{TEST_ADI[k]}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <label className="text-sm font-medium" htmlFor={`${id}-d`}>Doğru
          <input id={`${id}-d`} className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="numeric" enterKeyHint="next" pattern="[0-9]*" autoComplete="off"
            placeholder="0" value={g.d} aria-invalid={asim || undefined} aria-describedby={`${id}-net`} onChange={(e) => degis({ ...g, d: temizle(e.target.value) })} /></label>
        <label className="text-sm font-medium" htmlFor={`${id}-y`}>Yanlış
          <input id={`${id}-y`} className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="numeric" enterKeyHint="next" pattern="[0-9]*" autoComplete="off"
            placeholder="0" value={g.y} aria-invalid={asim || undefined} aria-describedby={`${id}-net`} onChange={(e) => degis({ ...g, y: temizle(e.target.value) })} /></label>
      </div>
      <div id={`${id}-net`} className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-cizgi pt-3" aria-live="polite">
        <p><span className="etiket">Net</span> <span className="font-mono text-2xl font-semibold tabular-nums text-lacivert">{netYaz(asim ? null : n)}</span></p>
        <p className="text-sm text-soluk"><span className="etiket">Boş</span> <span className="font-mono tabular-nums">{b === null ? "—" : b}</span></p>
      </div>
      {(n === null || asim) && <p role="alert" className="mt-2 border-l-[3px] border-altinda pl-2 text-sm text-altinda">Doğru ve yanlış toplamı soru sayısını ({soru ?? VARSAYILAN_SORU}) aşamaz.{soru === null && " Bu düzeyin kılavuzu arşivimizde olmadığından test başına 60 soru varsayılır."}</p>}
    </fieldset>
  );
}

function Trend({ degerler, ad, bicim }: { degerler: (number | null)[]; ad: string; bicim: (n: number) => string }) {
  const G = 320, Y = 84;
  const p = trendNoktalari(degerler, G, Y, 8);
  if (p.length < 2) return null;
  const dolu = p.map((x) => x.deger), enAz = Math.min(...dolu), enCok = Math.max(...dolu), son = p.at(-1)!;
  return (
    <figure className="mt-4">
      <figcaption className="flex flex-wrap justify-between gap-x-4 text-sm"><span className="font-semibold">{ad}</span>
        <span className="font-mono text-xs text-soluk tabular-nums">en düşük {bicim(enAz)} · en yüksek {bicim(enCok)} · son {bicim(son.deger)}</span></figcaption>
      <svg viewBox={`0 0 ${G} ${Y}`} className="yuzey mt-2 block h-24 w-full" preserveAspectRatio="none" role="img"
        aria-label={`${ad}: ${p.length} deneme, ilk ${bicim(p[0]!.deger)}, son ${bicim(son.deger)}`}>
        <line x1="0" x2={G} y1={Y / 2} y2={Y / 2} stroke="var(--cizgi)" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <polyline points={p.map((x) => `${x.x},${x.y}`).join(" ")} fill="none" stroke="var(--lacivert)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        {p.map((x) => <rect key={x.i} x={x.x - 2.5} y={x.y - 2.5} width="5" height="5" fill={x === son ? "var(--bronz)" : "var(--lacivert)"} />)}
      </svg>
    </figure>
  );
}

/** Formül satırı: dar ekranda yatay kaydırılabilir, klavyeyle odaklanabilir bölge */
function Formul({ ad, children }: { ad: string; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={ad} tabIndex={0} className="mt-2 max-w-full overflow-x-auto border border-cizgi bg-kart-2 px-3 py-2">
      <p className="font-mono text-xs whitespace-nowrap tabular-nums sm:text-sm">{children}</p>
    </div>
  );
}

/** Test başına z, ağırlıklı standart değer ve "1 net" karşılaştırması (yalnızca katsayı varsa) */
function StandartDeger({ k, netler, enAz }: { k: PuanTuruKatsayi; netler: Record<TestKodu, number | null>; enAz: number }) {
  const z = zDegerleri(netler, k, enAz);
  const toplam = agirlikliZ(netler, k, enAz);
  const deger = birNetDegeri(k);
  const kars = birNetKarsilastir(k);
  const olcek = PUAN_TAHMINI && olcekVar(k) ? k.olcek as { carpan: number; sabit: number } : null;
  const eksik = TESTLER.filter((t) => netler[t] !== null && netler[t]! < enAz);
  return (
    <>
      <section aria-labelledby="z-baslik" className="yuzey p-4 md:p-5">
        <h2 id="z-baslik" className="text-lg font-semibold text-lacivert">Standart değeriniz (z)</h2>
        <p className="mt-1 text-sm leading-relaxed text-soluk">z, netinizin o testteki {SINAV_YILI} ortalamasından kaç standart sapma uzakta olduğunu gösterir: 0 ortalamada, +1 ortalamanın bir standart sapma üstünde, −1 bir standart sapma altında demektir. ÖSYM&apos;nin standart puanı bu değerden hesaplanır; ancak kullandığı ölçek kaynaklarda yazmadığından burada z gösterilir.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2" aria-live="polite">
          {TESTLER.map((t) => {
            const x = k.testler[t];
            return (
              <div key={t} className="min-w-0 border border-cizgi p-3">
                <p className="text-sm font-semibold">{TEST_ADI[t]}</p>
                <p className="mt-1"><span className="etiket">z</span> <span className="font-mono text-2xl font-semibold tabular-nums text-lacivert">{zYaz(z[t])}</span></p>
                <Formul ad={`${TEST_ADI[t]} z hesabı`}>({netYaz(netler[t])} − {ondalik(x.ort!)}) / {ondalik(x.ss!)} = {zYaz(z[t])}</Formul>
                {netler[t] !== null && netler[t]! < enAz && <p className="mt-1 text-sm text-altinda">En az {enAz} net gerekir; bu testin standart puanı hesaplanmaz.</p>}
              </div>);
          })}
        </div>
        <div className="mt-3 border-t border-cizgi pt-3" aria-live="polite">
          <p><span className="etiket">Ağırlıklı standart değer (Σ w·z)</span>{" "}
            <span className="font-mono text-2xl font-semibold tabular-nums text-lacivert">{zYaz(toplam)}</span></p>
          <Formul ad="Ağırlıklı standart değer hesabı">
            Σ w·z = {TESTLER.map((t, i) => <span key={t}>{i > 0 && " + "}{ondalik(k.testler[t].agirlik!, 2)} × ({zYaz(z[t])})</span>)} = {zYaz(toplam)}
          </Formul>
          <p className="mt-2 text-sm text-soluk">Bu değer, kılavuzdaki ağırlıklı standart puanın (ASP) z cinsinden karşılığıdır; resmî ASP değildir. İki testte de ortalamada olan adayın değeri 0 olur.</p>
          {eksik.length > 0 && <p className="mt-2 border-l-[3px] border-altinda pl-2 text-sm text-altinda">{eksik.map((t) => TEST_ADI[t]).join(" ve ")} testinde en az {enAz} netiniz olmadığı için KPSSP3 hesaplanmaz (kılavuz madde 3.10).</p>}
        </div>
        <Kaynak>z = (net − ortalama) / standart sapma; ortalama ve standart sapma: {SAYISAL_KAYNAK}, ham puan sütunları. Ağırlıklar: {SINAV_YILI} KPSS Kılavuzu (Lisans), Tablo-2, s. 36. En az {enAz} net kuralı: aynı kılavuz, madde 3.10, s. 22.</Kaynak>
      </section>

      {kars && deger.gy !== null && deger.gk !== null && (
        <section aria-labelledby="birnet-baslik" className="yuzey p-4 md:p-5">
          <h2 id="birnet-baslik" className="text-lg font-semibold text-lacivert">Hangi testin 1 neti daha değerli?</h2>
          <p className="mt-2 leading-relaxed">
            <strong>{TEST_ADI[kars.buyuk]}</strong> testinde 1 net, {TEST_ADI[kars.kucuk]} testindeki 1 netin yaklaşık{" "}
            <span className="font-mono font-semibold tabular-nums text-lacivert">{ondalik(kars.oran, 2)}</span> katı kadar etkilidir.
          </p>
          <p className="mt-1 text-sm text-soluk">İki testin ağırlığı eşit (0,50) olduğundan fark standart sapmalardan gelir: dağılımı daha dar olan testte her net sizi ortalamadan daha çok uzaklaştırır.</p>
          <Formul ad="Bir netin değeri hesabı">
            {TESTLER.map((t) => <span key={t} className="block">{TEST_ADI[t]}: w / ss = {ondalik(k.testler[t].agirlik!, 2)} / {ondalik(k.testler[t].ss!)} = {ondalik(deger[t]!)}</span>)}
            <span className="block">Oran: {ondalik(deger[kars.buyuk]!)} / {ondalik(deger[kars.kucuk]!)} = {ondalik(kars.oran, 4)}</span>
            {olcek && TESTLER.map((t) => <span key={`p-${t}`} className="block">{TEST_ADI[t]} 1 net ≈ {ondalik(olcek.carpan * deger[t]!, 3)} KPSSP3 puanı</span>)}
          </Formul>
          <Kaynak>Ağırlıklar: {SINAV_YILI} KPSS Kılavuzu (Lisans), Tablo-2, s. 36. Standart sapmalar: {SAYISAL_KAYNAK}. Oran ölçekten bağımsızdır; kılavuzdaki formüle göre KPSS puanı ASP&apos;ye göre doğrusaldır. Her testin standart puanının aynı ölçekle hesaplandığı varsayılırsa puana etkisi de aynı orandadır; kılavuz bu ölçeği yazmaz.</Kaynak>
        </section>
      )}
    </>
  );
}

/** 2026 test ortalamaları ve standart sapmaları */
export function TestIstatistik({ k }: { k: PuanTuruKatsayi }) {
  return (
    <div className="mt-3 max-w-full overflow-x-auto" role="region" aria-label={`${SINAV_YILI} test ortalamaları ve standart sapmaları`} tabIndex={0}>
      <table className="w-full border-collapse border border-cizgi text-sm">
        <caption className="py-1 text-left text-xs text-soluk">{SINAV_YILI}-KPSS Lisans, Genel Yetenek - Genel Kültür oturumu (en az 1 neti olan adaylar)</caption>
        <thead className="bg-kart-2 text-left">
          <tr className="border-b border-cizgi">
            <th scope="col" className="etiket px-2 py-1.5">Test</th>
            <th scope="col" className="etiket px-2 py-1.5 text-right">Aday</th>
            <th scope="col" className="etiket px-2 py-1.5 text-right">Net ort.</th>
            <th scope="col" className="etiket px-2 py-1.5 text-right">Std. sapma</th>
          </tr>
        </thead>
        <tbody>
          {TESTLER.map((t) => {
            const x = k.testler[t];
            return (
              <tr key={t} className="border-b border-cizgi last:border-b-0">
                <th scope="row" className="px-2 py-1.5 text-left font-normal">{TEST_ADI[t]}</th>
                <td className="px-2 py-1.5 text-right font-mono whitespace-nowrap tabular-nums">{x.aday == null ? "—" : x.aday.toLocaleString("tr-TR")}</td>
                <td className="px-2 py-1.5 text-right font-mono whitespace-nowrap tabular-nums">{x.ort === null ? "—" : ondalik(x.ort)}</td>
                <td className="px-2 py-1.5 text-right font-mono whitespace-nowrap tabular-nums">{x.ss === null ? "—" : ondalik(x.ss)}</td>
              </tr>);
          })}
        </tbody>
      </table>
    </div>
  );
}

export function NetHesap() {
  const [d, setD] = useUrlDurum<Durum>(VARSAYILAN, KODLAYICI);
  const [hv, setHv] = useState<HesapVerisi | null>(null);
  const [puanGir, setPuanGir] = useState<string | null>(null);
  const [mesaj, setMesaj] = useState("");
  const denemeler = useDenemeler();
  const kayitliPuanlar = usePuanlar();

  // Resmî katsayı dosyası yayımlanmadıkça (HESAP_VAR = false) hiç istek atılmaz: ağda 404 oluşmaz.
  useEffect(() => {
    if (!HESAP_VAR) return;
    let canli = true;
    ilkBoyama().then(() => fetch(veriAdresi("hesap"))).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((x: unknown) => { if (canli && hesapVerisiMi(x)) setHv(x); });
    return () => { canli = false; };
  }, []);

  const pt = SEVIYE_PUAN[d.d];
  const katsayi = hv?.puanTurleri[pt] ?? null;
  const bolen = hv?.yanlisBoleni ?? YANLIS_BOLENI;
  const enAz = hv?.enAzNet ?? EN_AZ_NET;
  const soru: Record<TestKodu, number | null> = { gy: katsayi?.testler.gy.soru ?? KILAVUZ_SORU[d.d].gy, gk: katsayi?.testler.gk.soru ?? KILAVUZ_SORU[d.d].gk };
  const lisans = d.d === "lisans";
  const netler: Record<TestKodu, number | null> = {
    gy: sinirIcinde(d.gy, soru.gy) ? net(tam(d.gy.d), tam(d.gy.y), soru.gy, bolen) : null,
    gk: sinirIcinde(d.gk, soru.gk) ? net(tam(d.gk.d), tam(d.gk.y), soru.gk, bolen) : null,
  };
  // Henüz doldurulmamış test 0 net sayılmaz: standart değer "—" kalır, "en az 1 net" uyarısı çıkmaz
  const girilen: Record<TestKodu, number | null> = { gy: d.gy.d || d.gy.y ? netler.gy : null, gk: d.gk.d || d.gk.y ? netler.gk : null };
  const toplam = netler.gy === null || netler.gk === null ? null : netler.gy + netler.gk;
  // Puan tahmini kapalıyken (PUAN_TAHMINI = false) hesap.json'da ölçek olsa bile puan gösterilmez
  const sonuc = PUAN_TAHMINI ? puanHesapla(netler, katsayi, enAz) : null;
  const kal = katsayi?.kalibrasyon ?? null;
  const kayitli = kayitliPuanlar[d.d];
  const puanMetni = puanGir ?? (kayitli !== undefined ? String(kayitli).replace(".", ",") : "");
  const bilinenPuan = puanOku(puanMetni) ?? sonuc?.puan ?? null;
  const puanParam = bilinenPuan === null ? "" : `&puan=${Number(bilinenPuan.toFixed(5))}`;
  const bosGiris = !d.gy.d && !d.gy.y && !d.gk.d && !d.gk.y;

  const guncelle = (x: Partial<Durum>) => { setD((o) => ({ ...o, ...x })); setMesaj(""); };
  const kaydet = () => {
    if (toplam === null || bosGiris) return;
    const yeni: Deneme = { tarih: new Date().toISOString(), seviye: d.d, gy: { d: tam(d.gy.d), y: tam(d.gy.y) }, gk: { d: tam(d.gk.d), y: tam(d.gk.y) } };
    const dolu = denemeler.length >= DENEME_SINIRI;
    denemeYaz(denemeEkle(denemeler, yeni));
    setMesaj(dolu ? `Deneme kaydedildi. ${DENEME_SINIRI} kayıt sınırı aşıldığı için en eski deneme silindi.` : "Deneme kaydedildi.");
  };
  const denemePuani = (x: Deneme) => {
    const k = hv?.puanTurleri[SEVIYE_PUAN[x.seviye]] ?? null;
    if (!k || !PUAN_TAHMINI) return null;
    const s = { gy: k.testler.gy.soru, gk: k.testler.gk.soru };
    return puanHesapla({ gy: net(x.gy.d, x.gy.y, s.gy, bolen), gk: net(x.gk.d, x.gk.y, s.gk, bolen) }, k, enAz)?.puan ?? null;
  };
  const puanlar = denemeler.map(denemePuani);

  return (
    <div className="mt-6 space-y-6">
      <section aria-labelledby="duzey-baslik">
        <h2 id="duzey-baslik" className="text-sm font-semibold">Öğrenim düzeyi ve puan türü</h2>
        <div role="group" aria-labelledby="duzey-baslik" className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-kart p-1 ring-1 ring-cizgi">
          {SEVIYELER.map((s) => (
            <button key={s} aria-pressed={d.d === s} onClick={() => { guncelle({ d: s }); setPuanGir(null); }}
              className={`gecis min-h-12 rounded-md px-1 text-sm font-semibold sm:text-base ${d.d === s ? "bg-ana text-ana-metin" : "text-soluk hover:bg-kart-2 hover:text-lacivert"}`}>
              {SEVIYE_ADI[s]} <span className="font-mono text-xs sm:text-sm">{SEVIYE_PUAN[s]}</span></button>))}
        </div>
        <Kaynak>{KILAVUZ_DONEM_AD} Tercih Kılavuzu, madde 1.4: lisans KPSSP3, ön lisans KPSSP93, ortaöğretim KPSSP94.</Kaynak>
      </section>

      <section aria-labelledby="net-baslik">
        <h2 id="net-baslik" className="text-lg font-semibold text-lacivert">Doğru ve yanlış sayılarınız</h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {TESTLER.map((k) => <TestGirdisi key={k} k={k} g={d[k]} soru={soru[k]} bolen={bolen} degis={(g) => guncelle({ [k]: g } as Partial<Durum>)} />)}
        </div>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 rounded-lg bg-marka p-4 text-marka-metin md:p-5">
          <p><span className="block text-sm text-marka-soluk">Toplam net</span>
            <span className="font-mono text-4xl leading-none font-semibold text-bronz-marka tabular-nums sm:text-5xl" aria-live="polite">{netYaz(toplam)}</span></p>
          <p className="text-sm text-marka-soluk">Genel Yetenek <span className="font-mono text-marka-metin tabular-nums">{netYaz(netler.gy)}</span> · Genel Kültür <span className="font-mono text-marka-metin tabular-nums">{netYaz(netler.gk)}</span></p>
        </div>
        {lisans ? (
          <Kaynak>Net = doğru − yanlış / {bolen}: “doğru cevap sayısından yanlış cevap sayısının dörtte biri çıkarılarak ham puanlar bulunacak” ({SINAV_YILI} KPSS Kılavuzu (Lisans), madde 3.10, s. 22). Genel Yetenek 60, Genel Kültür 60 soru (aynı kılavuz, madde 3.1, s. 16).</Kaynak>
        ) : (
          <Kaynak>Net = doğru − yanlış / {bolen}. Bu kural ve 60&apos;ar soru {SINAV_YILI} KPSS Kılavuzu&apos;nda (Lisans) lisans düzeyi için yazılıdır (madde 3.10, s. 22; madde 3.1, s. 16). Ortaöğretim/ön lisans kılavuzu ayrıca hazırlanır (madde 1.4, s. 1) ve arşivimizde olmadığından {SEVIYE_ADI[d.d].toLocaleLowerCase("tr-TR")} için doğrulama bekleniyor; boş soru sayısı “—” gösterilir.</Kaynak>
        )}
      </section>

      {katsayi ? <StandartDeger k={katsayi} netler={girilen} enAz={enAz} /> : hv && (
        <p className="border-l-[3px] border-cizgi-koyu bg-kart px-3 py-2 text-sm leading-relaxed">
          <strong>{SEVIYE_ADI[d.d]} (KPSS{pt}):</strong> bu oturumun test ortalamaları ve standart sapmaları arşivimizde yok. Standart değer yalnızca lisans (KPSSP3) için, ÖSYM&apos;nin {SINAV_YILI}-KPSS Lisans sayısal bilgilerinden hesaplanır.
        </p>
      )}

      <section aria-labelledby="puan-baslik" className="yuzey p-4 md:p-5">
        <h2 id="puan-baslik" className="text-lg font-semibold text-lacivert">KPSS{pt} puanı</h2>
        {sonuc ? (
          <>
            <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-lacivert sm:text-5xl">{puanYazi(sonuc.puan)}</p>
            <Kaynak>{hv?.kaynak}{katsayi?.oturum ? ` · ${katsayi.oturum}` : ""}{kal ? ` · Ölçek ${kal.ornek} gerçek sonuç belgesi örneğiyle bulundu${kal.denetlendi && kal.enBuyukArtik !== null ? `, en büyük sapma ${ondalik(kal.enBuyukArtik)}` : " (doğrulama için en az 3 örnek gerekir)"}.` : ""}</Kaynak>
          </>
        ) : (
          <p className="mt-2 border-l-[3px] border-bronz bg-bronz-zemin px-3 py-2 text-sm leading-relaxed">
            <strong>Puan tahmini yapılmıyor:</strong> {PUAN_TAHMINI_YOK}{katsayi ? ` Yukarıdaki standart değer, netlerinizin ${SINAV_YILI} ortalamalarına göre nerede olduğunu gösterir; puan veya sıralama değildir.` : ` ${SEVIYE_ADI[d.d]} düzeyinin test ortalamaları ve standart sapmaları da arşivimizde yok.`} Sonuç belgenizdeki puanı aşağıya yazabilirsiniz.
          </p>
        )}
        <div className="yazdirma mt-4 border-t border-cizgi pt-4">
          <h3 className="font-semibold">Puanınızı biliyorsanız</h3>
          <label className="mt-2 block max-w-[12rem] text-sm font-medium">KPSS{pt} puanınız
            <input className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="decimal" enterKeyHint="done" autoComplete="off" placeholder="84,65" value={puanMetni}
              aria-describedby="puan-ipucu" onChange={(e) => { const v = e.target.value.replace(/[^\d.,]/g, "").slice(0, 9); setPuanGir(v); const p = puanOku(v); if (p !== null) puanYaz(d.d, p); }} /></label>
          <p id="puan-ipucu" className="mt-1 text-xs text-soluk">ÖSYM sonuç belgenizdeki puanı 50–100 arasında yazın.</p>
          {puanMetni && puanOku(puanMetni) === null && <p className="mt-1 text-sm text-altinda">Puan 50 ile 100 arasında olmalıdır.</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Link className="dg-ana" href={`/?d=${d.d}${puanParam}`}>Puanıma uygun kadrolar</Link>
            <Link className="dg-sade" href={`/kadro-robotu/?d=${d.d}${puanParam}`}>Kadro robotunda dene</Link>
          </div>
        </div>
      </section>

      <details className="yuzey open:pb-4">
        <summary className="flex min-h-12 items-center px-4 font-semibold text-lacivert">Nasıl hesaplandı?</summary>
        <div className="space-y-3 px-4 text-sm leading-relaxed">
          <div>
            <h3 className="font-semibold">1. Net</h3>
            <p className="font-mono tabular-nums">Genel Yetenek: {tam(d.gy.d)} − {tam(d.gy.y)} / {bolen} = {netYaz(netler.gy)}</p>
            <p className="font-mono tabular-nums">Genel Kültür: {tam(d.gk.d)} − {tam(d.gk.y)} / {bolen} = {netYaz(netler.gk)}</p>
            <Kaynak>{lisans ? `${SINAV_YILI} KPSS Kılavuzu (Lisans), madde 3.10, s. 22.` : "Lisans kılavuzundaki kural (madde 3.10, s. 22); bu düzey için doğrulama bekleniyor."}</Kaynak>
          </div>
          <div>
            <h3 className="font-semibold">2. Standart değer (z)</h3>
            {katsayi ? (
              <>
                <p>Her testin neti, {SINAV_YILI} ortalaması ve standart sapmasıyla standartlaştırılır: z = (net − ortalama) / standart sapma. En az {enAz} neti olmayan teste standart puan hesaplanmaz. Ardından KPSSP3 ağırlıklarıyla (0,50 + 0,50) Σ w·z bulunur.</p>
                <TestIstatistik k={katsayi} />
                <Kaynak>{SAYISAL_KAYNAK}, ham puan ortalaması ve standart sapması. Ağırlıklar: {SINAV_YILI} KPSS Kılavuzu (Lisans), Tablo-2, s. 36.</Kaynak>
              </>
            ) : <p>Bu düzeyin test ortalamaları ve standart sapmaları arşivimizde yok.</p>}
          </div>
          <div>
            <h3 className="font-semibold">3. Puan</h3>
            {sonuc ? (
              <><ol className="list-decimal space-y-1 pl-5 font-mono text-xs tabular-nums">{sonuc.adimlar.map((a) => <li key={a}>{a}</li>)}</ol>
                <Kaynak>{hv?.kaynak}</Kaynak></>
            ) : (
              <p>ÖSYM standart puanları ağırlıklandırıp 100 üzerinden KPSS puanına dönüştürür. {PUAN_TAHMINI_YOK} Kılavuz standart puanın ölçeğini de yazmaz. Yöntemin ayrıntısı aşağıdaki <a className="underline underline-offset-2" href="#nasil-hesaplanir">“KPSS puanı nasıl hesaplanır?”</a> bölümündedir.</p>
            )}
          </div>
        </div>
      </details>

      <section aria-labelledby="deneme-baslik">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="deneme-baslik" className="text-lg font-semibold text-lacivert">Deneme takibi</h2>
          <div className="yazdirma flex flex-wrap gap-2">
            <button className="dg-ana" onClick={kaydet} disabled={toplam === null || bosGiris}><Save size={17} aria-hidden />Denemeyi kaydet</button>
            <button className="dg-sade" onClick={() => window.print()}><Printer size={17} aria-hidden />Yazdır</button>
          </div>
        </div>
        <p className="mt-1 text-sm text-soluk">Denemeler yalnızca bu tarayıcıda saklanır (en fazla {DENEME_SINIRI}).</p>
        <p className="mt-1 min-h-5 text-sm text-ustunde" role="status">{mesaj}</p>
        {denemeler.length === 0 ? (
          <p className="mt-3 rounded-lg border border-dashed border-cizgi-koyu px-4 py-6 text-center text-sm text-soluk">Henüz kayıtlı deneme yok. Doğru ve yanlış sayılarınızı girip “Denemeyi kaydet”e dokunun.</p>
        ) : (
          <>
            <Trend ad="Toplam net" degerler={denemeler.map((x) => toplamNet(x, { gy: null, gk: null }, bolen))} bicim={netYaz} />
            {puanlar.some((x) => x !== null) && <Trend ad="Puan" degerler={puanlar} bicim={puanYazi} />}
            <div className="yuzey mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <caption className="sr-only">Kayıtlı denemeler, eskiden yeniye</caption>
                <thead className="bg-kart-2 text-left">
                  <tr className="border-b border-cizgi">
                    <th scope="col" className="etiket px-1.5 py-2 whitespace-nowrap">Tarih</th>
                    <th scope="col" className="etiket px-1.5 py-2 whitespace-nowrap">Tür</th>
                    <th scope="col" className="etiket px-1.5 py-2 whitespace-nowrap text-right">GY</th>
                    <th scope="col" className="etiket px-1.5 py-2 whitespace-nowrap text-right">GK</th>
                    <th scope="col" className="etiket px-1.5 py-2 whitespace-nowrap text-right">Toplam</th>
                    <th scope="col" className="yazdirma px-1 py-2"><span className="sr-only">Sil</span></th>
                  </tr>
                </thead>
                <tbody>
                  {denemeler.map((x, i) => {
                    const gy = net(x.gy.d, x.gy.y, null, bolen), gk = net(x.gk.d, x.gk.y, null, bolen);
                    return (
                      <tr key={`${x.tarih}-${i}`} className="border-b border-cizgi bg-kart last:border-b-0">
                        <td className="px-1.5 py-1 whitespace-nowrap font-mono text-xs whitespace-nowrap tabular-nums">{kisaTarih(x.tarih)}</td>
                        <td className="px-1.5 py-1 whitespace-nowrap font-mono text-xs">{SEVIYE_PUAN[x.seviye]}</td>
                        <td className="px-1.5 py-1 whitespace-nowrap text-right font-mono tabular-nums" title={`${x.gy.d} doğru, ${x.gy.y} yanlış`}>{netYaz(gy)}</td>
                        <td className="px-1.5 py-1 whitespace-nowrap text-right font-mono tabular-nums" title={`${x.gk.d} doğru, ${x.gk.y} yanlış`}>{netYaz(gk)}</td>
                        <td className="px-1.5 py-1 whitespace-nowrap text-right font-mono font-semibold tabular-nums">{netYaz(toplamNet(x, { gy: null, gk: null }, bolen))}</td>
                        <td className="yazdirma px-1 py-0.5 text-right">
                          <button className="dg min-w-11 px-0 text-soluk hover:text-altinda" onClick={() => denemeYaz(denemeSil(denemeler, i))}
                            aria-label={`${kisaTarih(x.tarih)} tarihli denemeyi sil`}><Trash2 size={17} aria-hidden /></button>
                        </td>
                      </tr>);
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
