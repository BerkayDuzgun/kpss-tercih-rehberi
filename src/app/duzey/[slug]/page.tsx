import { BASLIK_YILI } from "@/lib/donem";
import type { Metadata } from "next";
import { duzeyAdresi } from "@/components/Acilis";
import { OzelListe } from "@/components/OzelListe";
import { aciklama, duzeyler, duzeyinIlleri, istihdamlar } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { SEVIYE } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => [...duzeyler.keys()].map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
const basliklar = (ad: string, s: keyof typeof SEVIYE) => s === "ortaogretim" ? "Lise mezunu (ortaöğretim) KPSS kadroları ve taban puanları" : `${ad} KPSS kadroları ve taban puanları`;
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = duzeyler.get((await params).slug)!;
  return pageMeta(sigan(60, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları – Kadro Yolu`, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları`), aciklama(g, `${g.ad} KPSS kadroları`), `/duzey/${g.slug}/`);
}
export default async function Sayfa({ params }: P) {
  const g = duzeyler.get((await params).slug)!, s = g.seviye!;
  const diger = [...duzeyler.values()].filter((x) => x.slug !== g.slug).map((x) => ({ href: `/duzey/${x.slug}/`, ad: `${x.ad} kadroları`, n: x.acik.length }));
  return <OzelListe g={g} yol={[["/", "Kadro ara"], [`/duzey/${g.slug}/`, `${g.ad} kadroları`]]} baslik={basliklar(g.ad, s)}
    tanim={`ÖSYM tercih kılavuzunun ${SEVIYE[s].tablo} tablosundaki kadrolar; bu kadrolara KPSS${SEVIYE[s].puan} puanıyla ${s === "ortaogretim" ? "ortaöğretim (lise) mezunları" : `${SEVIYE[s].ad.toLocaleLowerCase("tr-TR")} mezunları`} tercih yapar.`}
    sorgu={duzeyAdresi} baglar={[
      { baslik: `İllere göre ${g.ad.toLocaleLowerCase("tr-TR")} kadroları`, baglar: duzeyinIlleri(s) },
      { baslik: "Diğer düzeyler", baglar: diger },
      { baslik: "İstihdam şekline göre (tüm düzeyler)", baglar: [...istihdamlar.values()].map((x) => ({ href: `/istihdam/${x.slug}/`, ad: x.ad })) },
    ]} ulke />;
}
