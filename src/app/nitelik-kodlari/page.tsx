import { VeriKunyesi } from "@/components/VeriKunyesi";
import Link from "next/link";
import { kodlar } from "@/lib/acilis";
import { NitelikSayfasi } from "@/components/NitelikSayfasi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS nitelik kodu sorgulama – Kadro Yolu",
  "4531, 6506 gibi KPSS nitelik kodlarının resmî açıklamalarını numara veya bölüm adıyla bulun; kodu tek dokunuşla kadro aramasına ekleyin.", "/nitelik-kodlari/");
const GRUPLAR = [["Lisans programları (4 ile başlayanlar)", "4"], ["Ön lisans programları (3 ile başlayanlar)", "3"], ["Ortaöğretim alan ve dalları (2 ile başlayanlar)", "2"], ["Belge, sertifika ve özel şartlar", "156789"]] as const;

export default function Sayfa() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-3xl font-bold text-lacivert md:text-4xl">Nitelik kodu sorgulama</h1>
      <VeriKunyesi className="mt-1.5" />
      <p className="mt-2 text-soluk">Kılavuz tablolarındaki dört haneli kodlar, kadronun hangi bölüm mezununu ve hangi belgeyi istediğini gösterir. Mezun olduğunuz bölümü veya sahip olduğunuz belgeyi yazın, uyan kodları filtrenize ekleyin.</p>
      <NitelikSayfasi />
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-lacivert">Kod kod açıklamalar ve taban puanları</h2>
        <p className="mt-1 text-sm text-soluk">Son üç dönemde kadrolarda geçen {kodlar.size} kodun resmî açıklaması, kadroları ve önceki dönem puanları.</p>
        {GRUPLAR.map(([ad, bas]) => (
          <details key={ad} className="yuzey mt-3"><summary className="flex min-h-12 items-center px-4 font-semibold">{ad}</summary>
            <ul className="flex flex-wrap gap-2 border-t border-cizgi p-4">{[...kodlar.keys()].filter((k) => bas.includes(k[0]!)).map((k) => <li key={k}><Link prefetch={false} className="kod" href={`/nitelik/${k}/`}>{k}</Link></li>)}</ul></details>))}
      </section>
    </div>
  );
}
