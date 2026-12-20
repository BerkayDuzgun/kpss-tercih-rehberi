import { NitelikSayfasi } from "@/components/NitelikSayfasi";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS nitelik kodu sorgulama – KPSS Kadro & Tercih Rehberi",
  "4531, 6506 gibi KPSS nitelik kodlarının resmî açıklamalarını numara veya bölüm adıyla bulun; kodu tek dokunuşla kadro aramasına ekleyin.", "/nitelik-kodlari/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="text-2xl font-bold text-lacivert md:text-3xl">Nitelik kodu sorgulama</h1>
      <p className="mt-2 text-soluk">Kılavuz tablolarındaki dört haneli kodlar, kadronun hangi bölüm mezununu ve hangi belgeyi istediğini gösterir. Mezun olduğunuz bölümü veya sahip olduğunuz belgeyi yazın, uyan kodları filtrenize ekleyin.</p>
      <NitelikSayfasi />
    </div>
  );
}
