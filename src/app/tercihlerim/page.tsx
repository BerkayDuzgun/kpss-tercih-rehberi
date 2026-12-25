import { TercihListesi } from "@/components/TercihListesi";
import { VeriKunyesi, veriTarihiMetni } from "@/components/VeriKunyesi";
import { pageMeta } from "@/lib/site";
import { JsGerekir } from "@/components/JsGerekir";
export const metadata = pageMeta("Tercih taslağım – Kadro Yolu", "30 sıralık KPSS tercih taslağınızı sıralayın, kurum ve il dağılımını görün, yazdırın veya paylaşın.", "/tercihlerim/");
export default function Sayfa() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6 print:max-w-none print:p-0">
      <h1 className="text-3xl font-bold text-lacivert print:hidden md:text-4xl">Tercih taslağım</h1>
      <VeriKunyesi className="mt-1 print:hidden" />
      <JsGerekir arac="Tercih taslağı" className="my-4" />
      <TercihListesi veriTarihi={veriTarihiMetni()} />
    </div>);
}
