import { BASLIK_YILI, GECMIS_K, SONUC_K } from "@/lib/donem";
import type { Metadata } from "next";
import Link from "next/link";
import { aramaAdresi } from "@/components/Acilis";
import { OzelListe } from "@/components/OzelListe";
import { aciklama, duzeyler, istihdamlar } from "@/lib/acilis";
import { sigan } from "@/lib/bicim";
import { pageMeta } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => [...istihdamlar.keys()].map((slug) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
/** “Memur” aynı zamanda bir unvan (/unvan/memur/): başlık istihdam şekli olduğunu söyler */
const ad = (x: string) => (x === "Memur" ? "Memur statüsündeki" : x);
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const g = istihdamlar.get((await params).slug)!;
  return pageMeta(sigan(60, `${ad(g.ad)} KPSS kadroları ${BASLIK_YILI} – Kadro Yolu`, `${ad(g.ad)} KPSS kadroları ${BASLIK_YILI}`), aciklama(g, `${ad(g.ad)} KPSS kadroları`), `/istihdam/${g.slug}/`);
}
export default async function Sayfa({ params }: P) {
  const g = istihdamlar.get((await params).slug)!, ham = g.acik[0]!.istihdam;
  const diger = [...istihdamlar.values()].filter((x) => x.slug !== g.slug).map((x) => ({ href: `/istihdam/${x.slug}/`, ad: x.ad, n: x.acik.length }));
  return <OzelListe g={g} yol={[["/", "Kadro ara"], [`/istihdam/${g.slug}/`, `${g.ad} (istihdam şekli)`]]} baslik={`${ad(g.ad)} KPSS kadroları ve taban puanları`}
    tanim={<>ÖSYM kadro tablolarının “istihdam şekli” sütununda “{ham}” yazan kadrolar. İstihdam şekli kadronun statüsüdür, unvanı değildir; kılavuzun bu şekil için ayrıca yazdığı hükümler <Link href="/rehber/memur-sozlesmeli-personel-farki/" prefetch={false} className="font-medium text-lacivert underline underline-offset-4">istihdam şekilleri yazısındadır</Link>. {GECMIS_K} puan listesinde bu sütun bulunmadığından önceki dönem olarak yalnızca {SONUC_K} sonuçları gösterilir.</>}
    sorgu={aramaAdresi("ist", ham)} baglar={[
      { baslik: "Diğer istihdam şekilleri", baglar: diger },
      { baslik: "Düzeye göre (tüm istihdam şekilleri)", baglar: [...duzeyler.values()].map((x) => ({ href: `/duzey/${x.slug}/`, ad: `${x.ad} kadroları` })) },
    ]} ulke />;
}
