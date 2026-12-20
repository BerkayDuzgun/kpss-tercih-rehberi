import { Arama } from "@/components/Arama";
import { SITE, pageMeta } from "@/lib/site";

const aciklama = "KPSS-2026/2 açık kadrolarını lisans (P3), ön lisans (P93) ve ortaöğretim (P94) düzeyinde il, kurum, unvan ve nitelik koduna göre süzün; KPSS-2026/1 en düşük ve en yüksek yerleştirme puanlarıyla karşılaştırın.";
export const metadata = pageMeta("KPSS Kadro & Tercih Rehberi – 2026/2 kadro ve nitelik kodu sorgulama", aciklama, "/");

export default function Sayfa() {
  const ld = { "@context": "https://schema.org", "@type": "WebApplication", name: SITE.name, url: `${SITE.url}/`, description: aciklama,
    applicationCategory: "ReferenceApplication", operatingSystem: "Web", inLanguage: "tr", offers: { "@type": "Offer", price: "0", priceCurrency: "TRY" } };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} /><Arama /></>;
}
