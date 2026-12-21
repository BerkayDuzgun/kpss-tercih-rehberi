import { AdSlot } from "@/components/AdSlot";
import { NetHesap } from "@/components/NetHesap";
import { pageMeta } from "@/lib/site";
export const metadata = pageMeta("KPSS net ve puan hesaplama – Kadro Yolu",
  "Genel Yetenek ve Genel Kültür doğru-yanlış sayılarınızdan netinizi hesaplayın, denemelerinizi kaydedip gelişiminizi izleyin. Puan, ÖSYM'nin resmî katsayılarıyla hesaplanır.", "/puan-hesapla/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-6 print:max-w-none print:p-0">
      <h1 className="text-3xl font-bold text-lacivert md:text-4xl">KPSS net ve puan hesaplama</h1>
      <p className="mt-2 text-soluk">Genel Yetenek ve Genel Kültür testlerindeki doğru ve yanlış sayılarınızı yazın; netiniz anında hesaplanır. Girdiğiniz değerler adres çubuğuna yazılır, bağlantıyı paylaşarak aynı hesabı açabilirsiniz.</p>
      <NetHesap />
      <AdSlot yer="sonuc" />
    </div>
  );
}
