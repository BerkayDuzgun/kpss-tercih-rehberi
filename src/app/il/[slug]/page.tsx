import { BASLIK_YILI } from "@/lib/donem";
import { VeriKunyesi } from "@/components/VeriKunyesi";
import type { Metadata } from "next";
import { Baglar, GezinmeYolu, KadroBolumleri, KodBaglari, aramaAdresi } from "@/components/Acilis";
import { aciklama, ilgili, ilgiliKodlar, iller, ilinDuzeyleri, ozet } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => [...iller.keys()].map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = iller.get((await params).slug)!;
  return pageMeta(sigan(60, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları – Kadro Yolu`, `${g.ad} KPSS kadroları ${BASLIK_YILI} ve taban puanları`, `${g.ad} KPSS kadroları ${BASLIK_YILI}`),
    aciklama(g, `${g.ad} KPSS kadroları`), `/il/${g.slug}/`);
}
export default async function Sayfa({ params }: P) {
  const g = iller.get((await params).slug)!;
  const ham = g.acik[0]!.il;
  const diger = [...iller.values()].filter((x) => x.slug !== g.slug).sort((a, b) => b.acik.length - a.acik.length).slice(0, 12).map((x) => ({ href: `/il/${x.slug}/`, ad: x.ad, n: x.acik.length }));
  return (
    <article className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], ["/il/", "İller"], [`/il/${g.slug}/`, g.ad]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{g.ad} KPSS kadroları ve taban puanları</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-3 leading-relaxed">{ozet(g, `${g.ad} ilinde`).join(" ")}</p>
      <Baglar baslik={`${g.ad} ilinde düzeye göre`} baglar={ilinDuzeyleri(g.slug)} />
      <KadroBolumleri g={g} alan={null} sorgu={aramaAdresi("il", ham)} />
      <Baglar baslik={`${g.ad} ilinde kadro açan kurumlar`} baglar={ilgili(g, "kurum", 20)} />
      <Baglar baslik={`${g.ad} ilindeki unvanlar`} baglar={ilgili(g, "unvan", 20)} />
      <KodBaglari baslik="En çok aranan nitelik kodları" baglar={ilgiliKodlar(g, 10)} />
      <Baglar baslik="Diğer iller" baglar={diger} />
    </article>
  );
}
