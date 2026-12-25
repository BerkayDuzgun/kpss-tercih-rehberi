import { ACIK_AD, BASLIK_YILI } from "@/lib/donem";
import { VeriKunyesi } from "@/components/VeriKunyesi";
import type { Metadata } from "next";
import { Baglar, GezinmeYolu, KadroBolumleri, KodBaglari, aramaAdresi } from "@/components/Acilis";
import { aciklama, ince, ayniIlKurumlar, benzerKurumlar, ilgili, ilgiliKodlar, kurumlar, ozet } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => [...kurumlar.keys()].map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = kurumlar.get((await params).slug)!;
  return { ...pageMeta(sigan(60, `${g.ad} KPSS taban puanları ${BASLIK_YILI} – Kadro Yolu`, `${g.ad} KPSS taban puanları ${BASLIK_YILI}`, `${g.ad} KPSS taban puanları`, `${g.ad} KPSS`, g.ad),
    aciklama(g, g.ad), `/kurum/${g.slug}/`), ...(ince(g) ? { robots: { index: false, follow: true } } : {}) };
}
export default async function Sayfa({ params }: P) {
  const g = kurumlar.get((await params).slug)!;
  const il = ayniIlKurumlar(g, 6);
  const ham = (g.acik[0] ?? g.sonuc[0] ?? g.onceki[0])!.kurum;
  return (
    <article className="mx-auto max-w-5xl px-4 py-4">
      <GezinmeYolu yol={[["/", "Kadro ara"], ["/kurum/", "Kurumlar"], [`/kurum/${g.slug}/`, g.ad]]} />
      <h1 className="mt-2 text-2xl font-bold text-lacivert md:text-3xl">{g.ad} KPSS kadroları ve taban puanları</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-3 leading-relaxed">{ozet(g, "bu kurumda").join(" ")}</p>
      <KadroBolumleri g={g} alan="kurum" sorgu={aramaAdresi("kurum", ham)} />
      <Baglar baslik="Bu kurumdaki unvanlar" baglar={ilgili(g, "unvan", 20)} />
      <Baglar baslik="Bu kurumun kadro açtığı iller" baglar={ilgili(g, "il", 12)} />
      <KodBaglari baslik="En çok aranan nitelik kodları" baglar={ilgiliKodlar(g, 10)} />
      <Baglar baslik="Benzer unvanlarda kadro açan kurumlar" baglar={benzerKurumlar(g, 8)} />
      {il && <Baglar baslik={`Kadroları en çok ${il.il} ilinde olan diğer kurumlar`} aciklama={`Ada göre sıralı listede bu kuruma en yakın olanlar. Yanındaki sayı, ${ACIK_AD} döneminde açık kadro kodu sayısıdır.`} baglar={il.baglar} />}
    </article>
  );
}
