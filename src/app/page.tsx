import { VeriKunyesi } from "@/components/VeriKunyesi";
import { Baglar, JsonLd } from "@/components/Acilis";
import { Arama } from "@/components/Arama";
import { kurumlar, unvanlar, type Grup } from "@/lib/acilis";
import { SITE, pageMeta } from "@/lib/site";

const aciklama = "KPSS-2026/2 açık kadrolarını il, kurum, unvan ve nitelik koduna göre süzün; 2026/1 ve 2025/2 taban puanlarıyla karşılaştırın.";
export const metadata = pageMeta("KPSS kadro sorgulama ve taban puanları 2026 – Kadro Yolu", aciklama, "/");
const enCok = (m: Map<string, Grup>, tur: string, n: number) => [...m.values()].filter((x) => x.acik.length).sort((a, b) => b.acik.length - a.acik.length).slice(0, n)
  .map((x) => ({ href: `/${tur}/${x.slug}/`, ad: x.ad, n: x.acik.length }));

export default function Sayfa() {
  const kok = `${SITE.url}/`;
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Organization", "@id": `${kok}#kurulus`, name: SITE.name, url: kok, logo: `${SITE.url}/icon-512.png` },
    { "@type": "WebSite", "@id": `${kok}#site`, name: SITE.name, url: kok, inLanguage: "tr", description: aciklama, publisher: { "@id": `${kok}#kurulus` },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${kok}?q={search_term_string}` }, "query-input": "required name=search_term_string" } },
    // WebApplication kaldırıldı: Google bu tür için aggregateRating/review ister; sahte puan eklenmez, eksik öğe Search Console'da “geçersiz” görünür
  ] };
  return (
    <>
      <JsonLd veri={ld} />
      <Arama kunye={<VeriKunyesi koyu className="mt-1 sm:mt-1.5" />} />
      <div className="yazdirma mx-auto max-w-7xl px-4 pb-4">
        <Baglar baslik="Kuruma göre taban puanları" baglar={[...enCok(kurumlar, "kurum", 10), { href: "/kurum/", ad: `Tüm kurumlar (${kurumlar.size})` }]} />
        <Baglar baslik="Unvana göre taban puanları" baglar={[...enCok(unvanlar, "unvan", 10), { href: "/unvan/", ad: `Tüm unvanlar (${unvanlar.size})` }]} />
      </div>
    </>
  );
}
