import { VeriKunyesi } from "@/components/VeriKunyesi";
import type { Metadata } from "next";
import { Baglar, GezinmeYolu, KadroBolumleri, KodBaglari, aramaAdresi } from "@/components/Acilis";
import { aciklama, ince, ilgili, ilgiliKodlar, ozet, unvanlar } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => [...unvanlar.keys()].map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = unvanlar.get((await params).slug)!;
  return { ...pageMeta(sigan(60, `${g.ad} kadroları ve KPSS taban puanları 2026 – Kadro Yolu`, `${g.ad} kadroları ve KPSS taban puanları 2026`, `${g.ad} KPSS kadroları ve taban puanları`, `${g.ad} KPSS taban puanları 2026`, `${g.ad} KPSS taban puanları`, `${g.ad} KPSS`),
    aciklama(g, `${g.ad} kadroları`), `/unvan/${g.slug}/`), ...(ince(g) ? { robots: { index: false, follow: true } } : {}) };
}
export default async function Sayfa({ params }: P) {
  const g = unvanlar.get((await params).slug)!;
  const ham = (g.acik[0] ?? g.sonuc[0] ?? g.onceki[0])!.unvan;
  return (
    <article className="mx-auto max-w-4xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], ["/unvan/", "Unvanlar"], [`/unvan/${g.slug}/`, g.ad]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{g.ad} KPSS kadroları ve taban puanları</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-3 leading-relaxed">{ozet(g, "bu unvanda").join(" ")}</p>
      <KadroBolumleri g={g} alan="unvan" sorgu={aramaAdresi("unvan", ham)} />
      <Baglar baslik="Bu unvanda kadro açan kurumlar" baglar={ilgili(g, "kurum", 20)} />
      <Baglar baslik="Bu unvanda kadro açılan iller" baglar={ilgili(g, "il", 12)} />
      <KodBaglari baslik="En çok aranan nitelik kodları" baglar={ilgiliKodlar(g, 10)} />
      <Baglar baslik="Diğer unvanlar" baglar={[...unvanlar.values()].filter((x) => x.slug !== g.slug && x.acik.length).sort((a, b) => b.acik.length - a.acik.length).slice(0, 10).map((x) => ({ href: `/unvan/${x.slug}/`, ad: x.ad }))} />
    </article>
  );
}
