import { ACIK_AD, ACIK_YAYIN, GECMIS_AD, GECMIS_K, GECMIS_YAYIN, SONUC_AD, SONUC_K, SONUC_YAYIN } from "@/lib/donem";
import Link from "next/link";
import type { ReactNode } from "react";
import { AdSlot } from "@/components/AdSlot";
import { donemOzetleri, type Bag, type Gecmis, type Grup } from "@/lib/acilis";
import { SITE } from "@/lib/site";
import { ACIK, GECMIS, SONUC, SEVIYE, SEVIYELER, donemAdi, okunur, puan, sayi, yer, type DonemPuani, type Kadro, type Seviye } from "@/lib/veri";

/** Sayfada en çok gösterilen satır (düzeylere paylaştırılır); kalanı aramada. Sayfa HTML'i 150 KB altında kalır */
// İlk ekran hafif kalsın (Lighthouse ≥93): tamamı “aramada göster” bağlantısıyla açılır
const SATIR = 24, SATIR_SONUC = 12;
const pay = (l: { seviye: Seviye }[], sinir: number) => Math.floor(sinir / Math.max(1, new Set(l.map((x) => x.seviye)).size));

export function JsonLd({ veri }: { veri: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri).replace(/</g, "\\u003c") }} />;
}

/** Görünen gezinme yolu ve aynı içerikli BreadcrumbList */
export function GezinmeYolu({ yol }: { yol: [string, string][] }) {
  return (
    <>
      <JsonLd veri={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: yol.map(([h, name], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE.url + h })) }} />
      <nav aria-label="Gezinme yolu" className="text-sm text-soluk">
        <ol className="flex list-none! flex-wrap items-center gap-x-2 pl-0!">
          {yol.map(([h, ad], i) => <li key={h} className="flex min-w-0 items-center gap-2">{i > 0 && <span aria-hidden>/</span>}
            {i === yol.length - 1 ? <span aria-current="page">{ad}</span> : <Link prefetch={false} href={h} className="inline-flex min-h-11 min-w-11 items-center justify-center hover:text-lacivert hover:underline">{ad}</Link>}</li>)}
        </ol>
      </nav>
    </>
  );
}

export function Baglar({ baslik, baglar, aciklama }: { baslik: string; baglar: Bag[]; aciklama?: ReactNode }) {
  if (!baglar.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-lacivert">{baslik}</h2>
      {aciklama && <p className="mt-1 text-sm text-soluk">{aciklama}</p>}
      {/* Düz HTML: bağlantı listesi RSC verisinde ikinci kez yer tutmasın (bkz. Satirlar) */}
      <ul className="ciplar" dangerouslySetInnerHTML={{ __html: baglar.map((b) => `<li><a class="cip gecis whitespace-normal hover:border-lacivert" href="${SITE.base}${b.href}">${kac(b.ad)}${b.n ? `<small>${sayi(b.n)}</small>` : ""}</a></li>`).join("") }} />
    </section>
  );
}

/** Kod + resmî metin listesi */
export function KodBaglari({ baslik, baglar }: { baslik: string; baglar: (Bag & { kod: string })[] }) {
  if (!baglar.length) return null;
  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-lacivert">{baslik}</h2>
      <ul className="yuzey mt-3 divide-y divide-cizgi">{baglar.map((b) => <li key={b.kod}>
        <Link href={b.href} prefetch={false} className="flex min-h-12 items-start gap-3 px-4 py-3 hover:bg-kart-2"><span className="font-mono font-semibold text-lacivert">{b.kod}</span>
          <span className="line-clamp-2 min-w-0 flex-1 text-sm">{b.ad}</span>{b.n ? <span className="shrink-0 text-xs text-soluk"><span className="font-mono">{sayi(b.n)}</span> ilan</span> : null}</Link></li>)}</ul>
    </section>
  );
}

/* Satırlar kısa sınıflı düz HTML olarak kurulur: React ağacı sayfaya ikinci kez (RSC verisi) yazıldığından
   yüzlerce satırda dosya üç katına çıkıyordu. Metin ÖSYM tablolarından gelir ve kaçışlanır. */
export const kac = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const KOD_SAYISI = 8;
const nitelikMetni = (n: string[] | null) => (n?.length ? ` · nitelik <i>${n.slice(0, KOD_SAYISI).join(", ")}</i>${n.length > KOD_SAYISI ? ` +${n.length - KOD_SAYISI} kod` : ""}` : "");
const kutu = (ad: string, deger: string) => `<div><dt>${ad}</dt><dd>${deger}</dd></div>`;
const baslik = (r: { kurum: string; unvan: string }, alan: "kurum" | "unvan" | null) => kac(okunur(alan === "kurum" ? r.unvan : r.kurum) + (alan === null ? ` – ${okunur(r.unvan)}` : ""));
function acikSatir(k: Kadro, alan: "kurum" | "unvan" | null): string {
  const p = (donem: string) => {
    const d: DonemPuani | undefined = k.seyir.find((x) => x.donem === donem);
    return !d ? "—" : d.min === null ? "<small>yerleşen yok</small>" : `${d.yaklasik ? "≈" : ""}${puan(d.min)}`;
  };
  return `<li><div><a href="${SITE.base}/?d=${k.seviye}&amp;ayrinti=${k.kod}">${baslik(k, alan)}</a><p>${kac(yer(k))} · kod <i>${k.kod}</i>${nitelikMetni(k.nitelik)}</p></div><dl>${kutu("Kadro", sayi(k.adet))}${kutu(`${SONUC_K} taban`, p(SONUC))}${kutu(`${GECMIS_K} taban`, p(GECMIS))}</dl></li>`;
}
function sonucSatir(r: Kadro | Gecmis, alan: "kurum" | "unvan" | null): string {
  return `<li><div><b>${baslik(r, alan)}</b><p>${kac(yer(r))} · kod <i>${r.kod}</i>${nitelikMetni(r.nitelik)}</p></div><dl>${kutu("Yerleşen", `${sayi(r.yer)}/${sayi("adet" in r ? r.adet : r.kont)}`)}${kutu("En düşük", puan(r.min))}${kutu("En yüksek", puan(r.max))}</dl></li>`;
}
const Satirlar = ({ html }: { html: string[] }) => <ul className="satirlar yuzey" dangerouslySetInnerHTML={{ __html: html.join("") }} />;

const sirala = <T extends { il: string; unvan: string; kod: string }>(l: T[]) => [...l].sort((a, b) => a.il.localeCompare(b.il, "tr") || a.unvan.localeCompare(b.unvan, "tr") || a.kod.localeCompare(b.kod));
/** Ülke geneli listeler (düzey, istihdam): il sırası ilk satırları tek ile (Adana) yığıyordu; kadro sayısı çok olan önce */
const adet = (r: Kadro | Gecmis) => ("adet" in r ? r.adet : r.kont);
const siralaAdet = <T extends Kadro | Gecmis>(l: T[]) => [...l].sort((a, b) => adet(b) - adet(a) || a.il.localeCompare(b.il, "tr") || a.unvan.localeCompare(b.unvan, "tr") || a.kod.localeCompare(b.kod));

/** Kurum, unvan ve nitelik kodu sayfalarının ortak veri bölümü. alan null ise satırda kurum ve unvan birlikte yazılır */
export function KadroBolumleri({ g, alan, sorgu, satir = SATIR, sira = "il" }: { g: Grup; alan: "kurum" | "unvan" | null; sorgu: (s: Seviye, donem: string) => string; satir?: number; sira?: "il" | "adet" }) {
  const dizi = <T extends Kadro | Gecmis>(l: T[]) => (sira === "adet" ? siralaAdet(l) : sirala(l));
  // Gösterilen ilk satırların hangi sırayla seçildiği: tek ilin listesinde il sırası anlamsız, unvan sırasıdır
  const sirasi = (l: { il: string }[]) => sira === "adet" ? "kadro sayısı en çok olan" : `${alan === null && l.every((k) => k.il === l[0]!.il) ? "unvan" : "il"} sırasıyla`;
  const ozetler = donemOzetleri(g);
  const gecmis: (Kadro | Gecmis)[] = g.sonuc.length ? g.sonuc : g.onceki;
  const gecmisDonem = gecmis[0]?.donem;
  const sinir = pay(g.acik, satir), sinirS = pay(gecmis, Math.round(satir * SATIR_SONUC / SATIR));
  const duzeyler = SEVIYELER.map((s) => [s, g.acik.filter((k) => k.seviye === s).length] as const).filter(([, n]) => n > 0);
  return (
    <>
      {/* Aramadan gelen aday puanını kıyaslamak için 24 satırı kaydırmasın: süzülmüş arama en üstte */}
      {duzeyler.length > 0 && <nav aria-label="Puanınızla karşılaştırın" className="mt-5 border-l-4 border-bronz bg-kart p-3">
        {/* Tek satır, kırılmaz: web fontu yüklenince satır sayısı değişip alttaki bölümü kaydırıyordu (CLS) */}
        <p className="truncate text-sm font-semibold">Puanınızla karşılaştırın:</p>
        <ul className="-mx-3 mt-2 flex gap-2 overflow-x-auto px-3 [scrollbar-width:none]">{duzeyler.map(([s, n]) => <li key={s} className="shrink-0">
          <Link href={sorgu(s, ACIK)} prefetch={false} className="cip gecis whitespace-nowrap hover:border-lacivert">{SEVIYE[s].ad} <span className="font-mono text-xs">KPSS{SEVIYE[s].puan} · {sayi(n)}</span></Link></li>)}</ul>
      </nav>}
      {g.acik.length > 0 && <section className="mt-8">
        <h2 className="text-xl font-semibold text-lacivert">Açık {ACIK_AD} kadroları</h2>
        <p className="mt-1 text-sm text-soluk">Taban, önceki dönemde aynı bölüm kodlarıyla açılan karşılık kadronun en düşük yerleştirme puanıdır. “≈” yalnızca kurum, unvan ve ilin eşleştiğini, “—” karşılık bulunmadığını gösterir. Puanlar garanti değildir.</p>
        {SEVIYELER.map((s) => {
          const l = dizi(g.acik.filter((k) => k.seviye === s));
          if (!l.length) return null;
          return (
            <div key={s} className="mt-4">
              <h3 className="font-semibold">{SEVIYE[s].ad} (KPSS{SEVIYE[s].puan}) <span className="text-sm font-normal text-soluk">{sayi(l.length)} kadro kodu</span></h3>
              <Satirlar html={l.slice(0, sinir).map((k) => acikSatir(k, alan))} />
              <p className="mt-2"><Link href={sorgu(s, ACIK)} prefetch={false} className="dg-sade">{l.length > sinir ? `${sayi(l.length)} kadro kodunun tümünü aramada göster` : "Aramada süzün ve karşılaştırın"}</Link>
                {l.length > sinir && <span className="ml-2 text-sm text-soluk">Burada {sirasi(l)} ilk {sinir} kadro kodu var.</span>}</p>
            </div>);
        })}
      </section>}
      <AdSlot yer="icerik" />
      {ozetler.length > 0 && <section className="mt-8">
        <h2 className="text-xl font-semibold text-lacivert">Önceki dönem taban puanları</h2>
        <div className="yuzey mt-3 overflow-x-auto" role="region" aria-label="Önceki dönem taban puanları" tabIndex={0}>
          <table className="w-full min-w-[34rem] text-sm">
            <thead className="bg-kart-2 text-left text-xs text-soluk"><tr>{["Dönem", "Düzey", "En düşük", "En yüksek", "Kadro", "Yerleşen"].map((x, i) => <th key={x} scope="col" className={`px-3 py-2 font-medium ${i > 1 ? "text-right" : ""}`}>{x}</th>)}</tr></thead>
            <tbody className="divide-y divide-cizgi">{ozetler.map((o) => <tr key={o.donem + o.seviye}><th scope="row" className="px-3 py-2 text-left font-mono font-semibold">{o.donem.replace("-", "/")}</th><td className="px-3 py-2">{SEVIYE[o.seviye].ad}</td>
              <td className="px-3 py-2 text-right font-mono font-semibold">{puan(o.min)}</td><td className="px-3 py-2 text-right font-mono">{puan(o.max)}</td><td className="px-3 py-2 text-right font-mono">{sayi(o.kontenjan)}</td><td className="px-3 py-2 text-right font-mono">{sayi(o.yerlesen)}</td></tr>)}</tbody>
          </table>
        </div>
        {SEVIYELER.map((s) => {
          const l = dizi(gecmis.filter((k) => k.seviye === s));
          if (!l.length || !gecmisDonem) return null;
          return (
            <div key={s} className="mt-4">
              <h3 className="font-semibold">{donemAdi(gecmisDonem)} sonuçları: {SEVIYE[s].ad} <span className="text-sm font-normal text-soluk">{sayi(l.length)} kadro kodu</span></h3>
              <Satirlar html={l.slice(0, sinirS).map((r) => sonucSatir(r, alan))} />
              {l.length > sinirS && <p className="mt-2 text-sm text-soluk">Burada {sira === "adet" ? "kontenjanı en çok olan" : sirasi(l)} ilk {sinirS} sonuç var.{g.sonuc.length > 0 && <> <Link href={sorgu(s, gecmisDonem)} prefetch={false} className="inline-flex min-h-11 items-center font-medium text-lacivert underline underline-offset-4">Tümünü aramada göster</Link></>}</p>}
            </div>);
        })}
      </section>}
      <p className="mt-8"><Link href="/tercih-rehberi/" prefetch={false} className="inline-flex min-h-11 items-center font-medium text-lacivert underline underline-offset-4">KPSS tercihi nasıl yapılır? Kılavuza dayalı rehber</Link></p>
      <p className="mt-2 text-xs text-soluk">Kaynak belgeler: ÖSYM {ACIK_AD} tercih kılavuzu kadro tabloları (yayım tarihi: {ACIK_YAYIN}); {SONUC_AD} (yayım tarihi: {SONUC_YAYIN}) ve {GECMIS_AD} (yayım tarihi: {GECMIS_YAYIN}) yerleştirme sonuçlarına ilişkin en küçük ve en büyük puanlar. Kadro Yolu ÖSYM&apos;nin resmî sitesi değildir; tercih yapmadan önce kılavuzu kontrol ediniz.</p>
    </>
  );
}

/** Yalnızca düzey (ve dönem) seçili arama */
export const duzeyAdresi = (s: Seviye, donem: string) => `/?d=${s}${donem === ACIK ? "" : "&donem=sonuc"}`;
/** Aramada tek değerli süzgeç; virgüllü adlar tekrarlı parametre biçiminde yazılır (bkz. lib/urlDurum) */
export const aramaAdresi = (alan: "kurum" | "unvan" | "kod" | "il" | "ist", deger: string) => (s: Seviye, donem: string) =>
  `/?d=${s}&${alan}=${encodeURIComponent(deger)}${deger.includes(",") ? `&${alan}=` : ""}${donem === ACIK ? "" : "&donem=sonuc"}${alan === "kod" ? "&genel=0" : ""}`;
