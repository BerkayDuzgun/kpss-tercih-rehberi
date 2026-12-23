import { BASLIK_YILI } from "@/lib/donem";
import type { Metadata } from "next";
import Link from "next/link";
import { aramaAdresi } from "@/components/Acilis";
import { OzelListe } from "@/components/OzelListe";
import { DUZEY, aciklama, duzeyinIlleri, ilDuzeyler, ilinDuzeyleri } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";
import { SEVIYE } from "@/lib/veri";

export const dynamicParams = false;
export const generateStaticParams = () => [...ilDuzeyler.keys()].map((k) => { const [slug, duzey] = k.split("/"); return { slug: slug!, duzey: duzey! }; });
type P = { params: Promise<{ slug: string; duzey: string }> };
const al = async (params: P["params"]) => { const p = await params; return ilDuzeyler.get(`${p.slug}/${p.duzey}`)!; };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = await al(params);
  return pageMeta(sigan(60, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları – Kadro Yolu`, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları`, `${g.ad} KPSS kadroları ${BASLIK_YILI}`),
    aciklama(g, `${g.ad} KPSS kadroları`), `/il/${g.il.slug}/${g.slug}/`);
}
export default async function Sayfa({ params }: P) {
  const g = await al(params), s = g.seviye!, ham = g.acik[0]!.il, duzeyAd = DUZEY[s].ad.toLocaleLowerCase("tr-TR");
  const kardes = ilinDuzeyleri(g.il.slug).filter((x) => x.href !== `/il/${g.il.slug}/${g.slug}/`);
  return <OzelListe g={g} yol={[["/", "Kadro ara"], ["/il/", "İller"], [`/il/${g.il.slug}/`, g.il.ad], [`/il/${g.il.slug}/${g.slug}/`, DUZEY[s].ad]]}
    baslik={`${g.il.ad} ${s === "ortaogretim" ? "lise mezunu (ortaöğretim)" : duzeyAd} KPSS kadroları ve taban puanları`}
    tanim={<>{g.il.ad} ilindeki {SEVIYE[s].tablo} ({SEVIYE[s].ad}, KPSS{SEVIYE[s].puan}) kadroları. İldeki bütün düzeyler için <Link href={`/il/${g.il.slug}/`} prefetch={false} className="font-medium text-lacivert underline underline-offset-4">{g.il.ad} KPSS kadroları</Link> sayfasına bakın.</>}
    sorgu={aramaAdresi("il", ham)} baglar={[
      { baslik: `${g.il.ad} ilinde diğer düzeyler`, baglar: [{ href: `/il/${g.il.slug}/`, ad: `${g.il.ad}: tüm düzeyler`, n: g.il.acik.length }, ...kardes] },
      { baslik: `Diğer illerde ${duzeyAd} kadroları`, baglar: [{ href: `/duzey/${DUZEY[s].slug}/`, ad: `Tüm iller: ${DUZEY[s].ad.toLocaleLowerCase("tr-TR")}` }, ...duzeyinIlleri(s).filter((x) => x.href !== `/il/${g.il.slug}/${g.slug}/`).slice(0, 12)] },
    ]} />;
}
