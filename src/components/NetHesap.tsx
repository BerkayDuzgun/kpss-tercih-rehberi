"use client";
// KPSS net → puan hesaplayıcı. Net canlı hesaplanır; puan, resmî katsayılar (public/data/hesap.json)
// yayımlanana kadar pasiftir. Tüm girişler adres çubuğundadır: /puan-hesapla/?d=lisans&gy=40-8&gk=35-10
import Link from "next/link";
import { useEffect, useId, useState, useSyncExternalStore } from "react";
import { Printer, Save, Trash2 } from "lucide-react";
import {
  DENEME_ANAHTARI, DENEME_SINIRI, HESAP_URL, HESAP_VAR, SEVIYE_ADI, SEVIYE_PUAN, TESTLER, TEST_ADI, YANLIS_BOLENI,
  bos, denemeEkle, denemeleriCoz, denemeSil, dyOku, hesapVerisiMi, net, puanHesapla, seviyeMi, toplamNet, trendNoktalari,
  type Deneme, type HesapSeviye, type HesapVerisi, type TestKodu,
} from "@/lib/hesap";
import { useUrlDurum, type UrlKodlayici } from "@/lib/urlDurum";
import { depodanOku, puanYaz, usePuanlar } from "@/lib/store";
import { puanOku } from "@/lib/bicim";
import { SITE } from "@/lib/site";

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
/** Resmî soru sayısı (hesap.json) gelene kadar test başına üst sınır: KPSS GY ve GK testleri 60'ar soruluk */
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
          <input id={`${id}-d`} className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="numeric" pattern="[0-9]*" autoComplete="off"
            placeholder="0" value={g.d} aria-invalid={asim || undefined} aria-describedby={`${id}-net`} onChange={(e) => degis({ ...g, d: temizle(e.target.value) })} /></label>
        <label className="text-sm font-medium" htmlFor={`${id}-y`}>Yanlış
          <input id={`${id}-y`} className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="numeric" pattern="[0-9]*" autoComplete="off"
            placeholder="0" value={g.y} aria-invalid={asim || undefined} aria-describedby={`${id}-net`} onChange={(e) => degis({ ...g, y: temizle(e.target.value) })} /></label>
      </div>
      <div id={`${id}-net`} className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 border-t border-cizgi pt-3" aria-live="polite">
        <p><span className="etiket">Net</span> <span className="font-mono text-2xl font-semibold tabular-nums text-lacivert">{netYaz(asim ? null : n)}</span></p>
        <p className="text-sm text-soluk"><span className="etiket">Boş</span> <span className="font-mono tabular-nums">{b === null ? "—" : b}</span></p>
      </div>
      {(n === null || asim) && <p role="alert" className="mt-2 border-l-[3px] border-altinda pl-2 text-sm text-altinda">Doğru ve yanlış toplamı soru sayısını ({soru ?? VARSAYILAN_SORU}) aşamaz.{soru === null && " Resmî soru sayısı yayımlanana kadar test başına 60 soru varsayılır."}</p>}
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
    fetch(`${SITE.base}${HESAP_URL}`).then((r) => (r.ok ? r.json() : null)).catch(() => null)
      .then((x: unknown) => { if (canli && hesapVerisiMi(x)) setHv(x); });
    return () => { canli = false; };
  }, []);

  const pt = SEVIYE_PUAN[d.d];
  const katsayi = hv?.puanTurleri[pt] ?? null;
  const bolen = hv?.yanlisBoleni ?? YANLIS_BOLENI;
  const soru: Record<TestKodu, number | null> = { gy: katsayi?.testler.gy.soru ?? null, gk: katsayi?.testler.gk.soru ?? null };
  const netler: Record<TestKodu, number | null> = {
    gy: sinirIcinde(d.gy, soru.gy) ? net(tam(d.gy.d), tam(d.gy.y), soru.gy, bolen) : null,
    gk: sinirIcinde(d.gk, soru.gk) ? net(tam(d.gk.d), tam(d.gk.y), soru.gk, bolen) : null,
  };
  const toplam = netler.gy === null || netler.gk === null ? null : netler.gy + netler.gk;
  const sonuc = puanHesapla(netler, katsayi);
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
    if (!k) return null;
    const s = { gy: k.testler.gy.soru, gk: k.testler.gk.soru };
    return puanHesapla({ gy: net(x.gy.d, x.gy.y, s.gy, bolen), gk: net(x.gk.d, x.gk.y, s.gk, bolen) }, k)?.puan ?? null;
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
              {SEVIYE_ADI[s]} <span className="font-mono text-xs opacity-80 sm:text-sm">{SEVIYE_PUAN[s]}</span></button>))}
        </div>
        <Kaynak>KPSS-2026/1 Tercih Kılavuzu, madde 1.4: lisans KPSSP3, ön lisans KPSSP93, ortaöğretim KPSSP94.</Kaynak>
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
        <Kaynak>Net = doğru − yanlış / {bolen} ({bolen} yanlış 1 doğruyu götürür). Kural ÖSYM&apos;nin KPSS başvuru kılavuzuna dayanır; o belge bu sitenin arşivinde henüz bulunmadığından madde numarası verilemiyor, doğrulama bekleniyor. Soru sayıları resmî değerlendirme verisiyle eklenecek; o zamana kadar boş soru sayısı “—” gösterilir.</Kaynak>
      </section>

      <section aria-labelledby="puan-baslik" className="yuzey p-4 md:p-5">
        <h2 id="puan-baslik" className="text-lg font-semibold text-lacivert">KPSS{pt} puanı</h2>
        {sonuc ? (
          <>
            <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-lacivert sm:text-5xl">{puanYazi(sonuc.puan)}</p>
            <Kaynak>{hv?.kaynak}{katsayi?.oturum ? ` · ${katsayi.oturum}` : ""}</Kaynak>
          </>
        ) : (
          <p className="mt-2 border-l-[3px] border-bronz bg-bronz-zemin px-3 py-2 text-sm leading-relaxed">
            <strong>Resmî katsayılar bekleniyor:</strong> ÖSYM&apos;nin KPSS değerlendirme açıklaması yayımlandığında puanınız burada hesaplanır.
          </p>
        )}
        <div className="yazdirma mt-4 border-t border-cizgi pt-4">
          <h3 className="font-semibold">Puanınızı biliyorsanız</h3>
          <label className="mt-2 block max-w-[12rem] text-sm font-medium">KPSS{pt} puanınız
            <input className="alan mt-1 h-14 font-mono text-2xl font-semibold tabular-nums" inputMode="decimal" autoComplete="off" placeholder="84,65" value={puanMetni}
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
            <Kaynak>ÖSYM KPSS başvuru kılavuzundaki yanlış cevap kuralı (belge arşivimizde değil, doğrulama bekleniyor).</Kaynak>
          </div>
          <div>
            <h3 className="font-semibold">2. Puan</h3>
            {sonuc ? (
              <><ol className="list-decimal space-y-1 pl-5 font-mono text-xs tabular-nums">{sonuc.adimlar.map((a) => <li key={a}>{a}</li>)}</ol>
                <Kaynak>{hv?.kaynak}</Kaynak></>
            ) : (
              <p>ÖSYM puanı ham netten doğrudan çıkarmaz. Her testin neti, o oturuma giren adayların ortalaması ve standart sapmasıyla standart puana çevrilir (50 + 10 × (net − ortalama) / standart sapma), standart puanlar puan türüne göre ağırlıklandırılıp 100&apos;lük ölçeğe dönüştürülür. Bu ortalama, standart sapma ve ağırlıklar her sınavdan sonra ÖSYM tarafından açıklanır; açıklanmadan puan hesaplamıyoruz.</p>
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
